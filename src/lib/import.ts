import "server-only";
import ExcelJS from "exceljs";
import Papa from "papaparse";
import { suggestMapping, type RawTable } from "./import-client";

export * from "./import-client";

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if ("result" in v && v.result !== undefined) return String(v.result);
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if ("text" in v) return String(v.text);
    return "";
  }
  return String(v);
}

export async function parseFile(name: string, buf: ArrayBuffer): Promise<RawTable> {
  if (/\.xlsx$/i.test(name)) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf);
    const ws = wb.worksheets[0];
    if (!ws) throw new Error("The Excel file has no sheets.");
    const grid: string[][] = [];
    ws.eachRow({ includeEmpty: false }, (row) => {
      const vals = (row.values as ExcelJS.CellValue[]).slice(1).map(cellText);
      grid.push(vals);
    });
    return fromGrid(grid);
  }
  if (/\.(csv|txt)$/i.test(name)) return parseCsv(new TextDecoder().decode(buf));
  if (/\.xls$/i.test(name)) throw new Error("Old .xls files are not supported. In Excel, use File → Save As → .xlsx or .csv.");
  throw new Error("Please upload a .xlsx or .csv file.");
}

export function parseCsv(text: string): RawTable {
  const res = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { skipEmptyLines: true });
  return fromGrid(res.data);
}

/** Billing exports often have title rows above the header; pick the first row that looks like a header. */
function fromGrid(grid: string[][]): RawTable {
  const headerIdx = grid.findIndex((r, i) => i < 15 && r.filter((c) => c && c.trim()).length >= 2 && Object.keys(suggestMapping(r.map(String))).length >= 2);
  const hi = headerIdx === -1 ? 0 : headerIdx;
  const raw = (grid[hi] ?? []).map((h, i) => (h?.trim() ? h.trim() : `Column ${i + 1}`));
  const headers = raw.map((h, i) => (raw.indexOf(h) !== i ? `${h} (${i + 1})` : h));
  const rows = grid.slice(hi + 1)
    .filter((r) => r.some((c) => c && String(c).trim()))
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").toString().trim()])));
  if (rows.length > 20000) throw new Error("File has more than 20,000 rows.");
  return { headers, rows };
}

/** Only Google Sheets "Publish to web → CSV" links are fetched (prevents the server being used to fetch arbitrary URLs). */
export async function fetchGoogleSheetCsv(url: string): Promise<RawTable> {
  let u: URL;
  try { u = new URL(url); } catch { throw new Error("Invalid Google Sheet link."); }
  if (u.protocol !== "https:" || u.hostname !== "docs.google.com" || !u.pathname.startsWith("/spreadsheets/")) {
    throw new Error("Use a Google Sheets link: File → Share → Publish to web → CSV.");
  }
  if (!u.searchParams.get("output") && /\/edit/.test(u.pathname)) {
    u.pathname = u.pathname.replace(/\/edit.*$/, "/export");
    u.searchParams.set("format", "csv");
  }
  const res = await fetch(u, { redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Google Sheets returned ${res.status}. Make sure the sheet is published to the web as CSV.`);
  const text = await res.text();
  if (text.length > 10_000_000) throw new Error("Sheet is too large.");
  if (/^\s*<!DOCTYPE html/i.test(text)) throw new Error("The link returned a web page, not CSV. Use Publish to web → CSV.");
  return parseCsv(text);
}
