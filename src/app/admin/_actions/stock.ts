"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { applyMapping, fetchGoogleSheetCsv, medicineKey, parseFile, suggestMapping, type Mapping, type RawTable } from "@/lib/import";
import { errMsg } from "./helpers";

export type ParseResult = { ok: true; table: RawTable; mapping: Mapping; source: "CSV" | "EXCEL" | "SHEET"; fileName: string } | { ok: false; error: string };

export async function parseUpload(f: FormData): Promise<ParseResult> {
  await requireRole("PHARMACIST");
  try {
    const file = f.get("file");
    if (!file || typeof file === "string" || file.size === 0) throw new Error("Choose a file first.");
    if (file.size > 8 * 1024 * 1024) throw new Error("File is larger than 8 MB.");
    const table = await parseFile(file.name, await file.arrayBuffer());
    if (!table.rows.length) throw new Error("No data rows found in the file.");
    return { ok: true, table, mapping: suggestMapping(table.headers), source: /\.xlsx$/i.test(file.name) ? "EXCEL" : "CSV", fileName: file.name };
  } catch (e) {
    return { ok: false, error: errMsg(e) };
  }
}

export async function pullSheet(): Promise<ParseResult> {
  await requireRole("PHARMACIST");
  try {
    const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
    if (!s.googleSheetCsvUrl) throw new Error("No Google Sheet link saved. Add it in Pharmacy profile → Stock source.");
    const table = await fetchGoogleSheetCsv(s.googleSheetCsvUrl);
    if (!table.rows.length) throw new Error("The sheet has no data rows.");
    return { ok: true, table, mapping: suggestMapping(table.headers), source: "SHEET", fileName: "Google Sheet" };
  } catch (e) {
    return { ok: false, error: errMsg(e) };
  }
}

export type PublishResult = { ok: true; created: number; updated: number; hidden: number; published: number } | { ok: false; error: string };

export async function publishImport(input: { rows: Record<string, string>[]; mapping: Mapping; source: "CSV" | "EXCEL" | "SHEET"; hideMissing: boolean; skipErrors: boolean; note?: string }): Promise<PublishResult> {
  const user = await requireRole("PHARMACIST");
  try {
    if (!input.mapping.name || !input.mapping.quantity) throw new Error("Map at least the Name and Quantity columns.");
    const settings = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
    // Re-validate on the server – never trust the browser's preview.
    const results = applyMapping(input.rows, input.mapping, { hospital: settings.mode === "HOSPITAL" });
    const bad = results.filter((r) => r.errors.length);
    if (bad.length && !input.skipErrors) throw new Error(`${bad.length} row(s) have errors. Fix them or choose "skip rows with errors".`);
    const good = results.filter((r) => !r.errors.length && r.data).map((r) => r.data!);
    if (!good.length) throw new Error("No valid rows to publish.");

    const existing = await prisma.medicine.findMany({ select: { id: true, name: true, strength: true, packSize: true } });
    const byKey = new Map(existing.map((m) => [medicineKey(m), m.id]));
    const seen = new Set<string>();
    let created = 0, updated = 0;

    await prisma.$transaction(async (tx) => {
      for (const row of good) {
        const id = byKey.get(medicineKey(row));
        if (id) { await tx.medicine.update({ where: { id }, data: { ...row, isActive: true } }); updated++; seen.add(id); }
        else { const m = await tx.medicine.create({ data: row }); created++; seen.add(m.id); }
      }
    }, { timeout: 120_000, maxWait: 10_000 });

    let hidden = 0;
    if (input.hideMissing) {
      const r = await prisma.medicine.updateMany({ where: { id: { notIn: [...seen] }, isActive: true }, data: { isActive: false } });
      hidden = r.count;
    }
    const published = await publishCurrent(user.name, input.source, input.note);
    await audit(user, "publish", "Stock", { summary: `Imported ${good.length} rows from ${input.source} (${created} new, ${updated} updated, ${hidden} hidden, ${bad.length} skipped) and published` });
    revalidatePath("/", "layout");
    return { ok: true, created, updated, hidden, published };
  } catch (e) {
    return { ok: false, error: errMsg(e) };
  }
}

/** Publish the current medicine table as this week's stock list (used after manual edits). */
export async function publishNow(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const n = await publishCurrent(user.name, "MANUAL", String(f.get("note") ?? "") || undefined);
  await audit(user, "publish", "Stock", { summary: `Published current stock list (${n} items)` });
  revalidatePath("/", "layout");
}

async function publishCurrent(by: string, source: "CSV" | "EXCEL" | "SHEET" | "MANUAL", note?: string) {
  const meds = await prisma.medicine.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  const snapshot = meds.map((m) => ({ name: m.name, genericName: m.genericName, manufacturer: m.manufacturer, strength: m.strength, packSize: m.packSize, quantity: m.quantity, mrp: m.mrp?.toString() ?? null, ptr: m.ptr?.toString() ?? null, ptc: m.ptc?.toString() ?? null }));
  const now = new Date();
  await prisma.$transaction([
    prisma.stockPublication.create({ data: { publishedAt: now, publishedBy: by, source, itemCount: meds.length, note: note?.slice(0, 300), snapshot } }),
    prisma.settings.update({ where: { id: 1 }, data: { stockUpdatedAt: now } }),
  ]);
  return meds.length;
}
