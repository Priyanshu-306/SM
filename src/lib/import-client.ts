// Pure import helpers – safe to use in the browser (preview) and on the server (re-validation).
import { z } from "zod";

export const FIELDS = [
  { key: "name", label: "Medicine / brand name", required: true, synonyms: ["item name", "product name", "medicine name", "brand name", "item", "product", "medicine", "name", "description", "particulars"] },
  { key: "genericName", label: "Generic / salt", synonyms: ["generic", "generic name", "salt", "composition", "content", "molecule"] },
  { key: "manufacturer", label: "Manufacturer", synonyms: ["manufacturer", "company", "mfg", "mfr", "mfg name", "company name", "brand owner"] },
  { key: "formulation", label: "Formulation", synonyms: ["formulation", "form", "dosage form", "type", "item type"] },
  { key: "strength", label: "Strength", synonyms: ["strength", "potency", "dose"] },
  { key: "packSize", label: "Pack size", synonyms: ["pack", "packing", "pack size", "unit", "uom"] },
  { key: "category", label: "Category", synonyms: ["category", "group", "item group", "sub group"] },
  { key: "quantity", label: "Quantity in stock", required: true, synonyms: ["qty", "quantity", "stock", "closing stock", "cl stock", "cl. stock", "closing qty", "balance", "bal qty", "current stock", "available"] },
  { key: "mrp", label: "MRP", synonyms: ["mrp", "m.r.p", "m.r.p.", "max retail price"] },
  { key: "ptr", label: "PTR / purchase rate", synonyms: ["ptr", "purchase rate", "pur rate", "p.rate", "purchase price", "cost", "rate"] },
  { key: "ptc", label: "PTC / selling price", synonyms: ["ptc", "selling price", "sale rate", "s.rate", "price to consumer"] },
  { key: "rxRequired", label: "Prescription required (Y/N or schedule)", synonyms: ["rx", "schedule", "prescription", "rx required", "h1"] },
] as const;

export type FieldKey = (typeof FIELDS)[number]["key"];
export type Mapping = Partial<Record<FieldKey, string>>;
export type RawTable = { headers: string[]; rows: Record<string, string>[] };

const norm = (s: string) => s.toLowerCase().replace(/[_\s]+/g, " ").replace(/[^a-z0-9. ]/g, "").trim();

export function suggestMapping(headers: string[]): Mapping {
  const m: Mapping = {};
  const used = new Set<string>();
  for (const f of FIELDS) {
    const hit = headers.find((h) => !used.has(h) && (f.synonyms as readonly string[]).includes(norm(h)))
      ?? headers.find((h) => !used.has(h) && (f.synonyms as readonly string[]).some((s) => s.length > 3 && norm(h).includes(s)));
    if (hit) { m[f.key] = hit; used.add(hit); }
  }
  return m;
}

const num = (v?: string) => {
  if (v === undefined || v === null || v.trim() === "") return null;
  const n = Number(v.replace(/[₹,\s]/g, ""));
  return Number.isFinite(n) ? n : NaN;
};
const yes = (v?: string) => !!v && /^(y|yes|true|1|h|h1|x|rx|schedule h|schedule h1|schedule x)$/i.test(v.trim());

export const MedicineRow = z.object({
  name: z.string().min(1, "Name is empty").max(200),
  genericName: z.string().max(300).nullable(),
  manufacturer: z.string().max(200).nullable(),
  formulation: z.string().max(80).nullable(),
  strength: z.string().max(80).nullable(),
  packSize: z.string().max(80).nullable(),
  category: z.string().max(80).nullable(),
  quantity: z.number({ invalid_type_error: "Quantity is not a number" }).int("Quantity must be a whole number").min(0, "Quantity is negative"),
  mrp: z.number({ invalid_type_error: "MRP is not a number" }).nonnegative().nullable(),
  ptr: z.number({ invalid_type_error: "PTR is not a number" }).nonnegative().nullable(),
  ptc: z.number({ invalid_type_error: "PTC is not a number" }).nonnegative().nullable(),
  rxRequired: z.boolean(),
});
export type CleanRow = z.infer<typeof MedicineRow>;
export type RowResult = { line: number; data?: CleanRow; errors: string[]; raw: Record<string, string> };

export function applyMapping(rows: Record<string, string>[], mapping: Mapping, opts: { hospital: boolean }): RowResult[] {
  const get = (r: Record<string, string>, k: FieldKey) => (mapping[k] ? r[mapping[k]!] : undefined);
  const txt = (v?: string) => (v && v.trim() ? v.trim() : null);
  const seen = new Map<string, number>();
  return rows.map((r, i) => {
    const qtyRaw = num(get(r, "quantity"));
    const candidate = {
      name: (get(r, "name") ?? "").trim(),
      genericName: txt(get(r, "genericName")),
      manufacturer: txt(get(r, "manufacturer")),
      formulation: txt(get(r, "formulation")),
      strength: txt(get(r, "strength")),
      packSize: txt(get(r, "packSize")),
      category: txt(get(r, "category")),
      quantity: qtyRaw === null ? 0 : Number.isNaN(qtyRaw) ? NaN : Math.round(qtyRaw),
      mrp: num(get(r, "mrp")),
      ptr: num(get(r, "ptr")),
      ptc: num(get(r, "ptc")),
      rxRequired: yes(get(r, "rxRequired")),
    };
    const parsed = MedicineRow.safeParse(candidate);
    const errors = parsed.success ? [] : parsed.error.issues.map((x) => x.message);
    if (parsed.success) {
      const key = medicineKey(parsed.data);
      if (seen.has(key)) errors.push(`Duplicate of line ${seen.get(key)}`);
      else seen.set(key, i + 2);
      if (opts.hospital && (!parsed.data.manufacturer || !parsed.data.genericName || parsed.data.ptr === null)) errors.push("Hospital mode needs Manufacturer, Generic and PTR");
      if (parsed.data.mrp !== null && parsed.data.ptr !== null && parsed.data.ptr > parsed.data.mrp) errors.push("PTR is higher than MRP");
    }
    return { line: i + 2, data: parsed.success ? parsed.data : undefined, errors, raw: r };
  });
}

export function medicineKey(m: { name: string; strength?: string | null; packSize?: string | null }) {
  return [m.name, m.strength ?? "", m.packSize ?? ""].map((s) => s.toLowerCase().replace(/\s+/g, " ").trim()).join("|");
}

