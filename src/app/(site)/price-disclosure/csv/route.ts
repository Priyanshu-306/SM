import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@]/.test(s) ? "'" + s : s; // prevent spreadsheet formula injection
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export async function GET() {
  const s = await getSettings();
  if (s.mode !== "HOSPITAL") return new Response("Not found", { status: 404 });
  const rows = await prisma.medicine.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  const head = ["Manufacturer", "Brand Name", "Generic Name", "Formulation", "Strength", "Pack Size", "PTR", "PTC"];
  const body = rows.map((m) => [m.manufacturer, m.name, m.genericName, m.formulation, m.strength, m.packSize, m.ptr, m.ptc ?? m.mrp].map(esc).join(","));
  const date = new Date().toISOString().slice(0, 10);
  return new Response("\uFEFF" + [head.join(","), ...body].join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="price-disclosure-${date}.csv"` },
  });
}
