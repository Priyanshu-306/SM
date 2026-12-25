import Link from "next/link";
import { Pencil, Plus, Search, Upload } from "lucide-react";
import { requireRole, can } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { medicineWhere, medicineOrder } from "@/lib/medicines";
import { availabilityOf } from "@/lib/availability";
import { formatINR } from "@/lib/format";
import { AdminHeader, Flash, SubmitButton } from "@/components/admin/ui";
import { updateQuantity } from "../../_actions/medicines";
import { publishNow } from "../../_actions/stock";

export const metadata = { title: "Medicines" };
const PER = 50;

export default async function AdminMedicines({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const user = await requireRole("STAFF");
  const sp = await searchParams;
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  const page = Math.max(1, Number(sp.page) || 1);
  const showHidden = sp.hidden === "1";
  const where = medicineWhere({ q: sp.q, avail: sp.avail }, s.limitedStockAt);
  if (showHidden) delete where.isActive;
  const [rows, total] = await Promise.all([
    prisma.medicine.findMany({ where, orderBy: medicineOrder(sp.sort), skip: (page - 1) * PER, take: PER }),
    prisma.medicine.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER));
  const link = (p: number) => `/admin/medicines?${new URLSearchParams({ ...sp, page: String(p) })}`;
  return (
    <>
      <AdminHeader
        title="Medicines"
        desc="Edit individual items here. For the weekly update, importing your billing software's stock export is faster."
        actions={<>
          {can(user, "PHARMACIST") && <Link href="/admin/import" className="btn-light"><Upload className="size-4" />Import stock</Link>}
          <Link href="/admin/medicines/new" className="btn-primary"><Plus className="size-4" />Add medicine</Link>
        </>}
      />
      <Flash sp={sp} />
      {can(user, "PHARMACIST") && (
        <form action={publishNow} className="card mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-sm text-slate-600">Made manual changes? <strong>Publish</strong> to record this week&apos;s stock list and update the public &quot;last updated&quot; date.</p>
          <input name="note" placeholder="Note (optional)" className="input sm:w-56" />
          <SubmitButton pendingText="Publishing…">Publish current list</SubmitButton>
        </form>
      )}
      <form method="get" className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_180px_auto_auto] sm:items-center">
        <div className="relative"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" /><input name="q" defaultValue={sp.q} placeholder="Search name, salt, company…" className="input pl-9" aria-label="Search" /></div>
        <select name="avail" defaultValue={sp.avail ?? ""} className="input" aria-label="Availability">
          <option value="">All stock levels</option><option value="in">In stock</option><option value="limited">Limited</option><option value="out">Out of stock</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hidden" value="1" defaultChecked={showHidden} />Include hidden</label>
        <button className="btn-primary">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr><th className="p-3">Medicine</th><th className="p-3">Manufacturer</th><th className="p-3 text-right">MRP</th><th className="p-3 text-right">PTR</th><th className="p-3">Quantity</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((m) => {
              const a = availabilityOf(m.quantity, s.limitedStockAt);
              return (
                <tr key={m.id} className={m.isActive ? "" : "bg-slate-50 text-slate-400"}>
                  <td className="p-3">
                    <p className="font-semibold text-slate-900">{m.name} {m.rxRequired && <span className="text-xs text-violet-600">℞</span>} {!m.isActive && <span className="chip bg-slate-200 text-slate-600">hidden</span>}</p>
                    <p className="text-xs text-slate-500">{[m.genericName, m.strength, m.packSize].filter(Boolean).join(" · ")}</p>
                  </td>
                  <td className="p-3 text-slate-600">{m.manufacturer ?? "—"}</td>
                  <td className="p-3 text-right">{formatINR(m.mrp)}</td>
                  <td className="p-3 text-right">{formatINR(m.ptr)}</td>
                  <td className="p-3">
                    <form action={updateQuantity} className="flex items-center gap-1.5">
                      <input type="hidden" name="id" value={m.id} />
                      <input name="quantity" type="number" min={0} defaultValue={m.quantity} aria-label={`Quantity of ${m.name}`} className={`w-20 rounded-xl border px-2 py-1.5 text-sm ${a === "OUT" ? "border-rose-300 bg-rose-50" : a === "LIMITED" ? "border-amber-300 bg-amber-50" : "border-slate-300"}`} />
                      <SubmitButton className="rounded-lg px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-50" pendingText="…">Save</SubmitButton>
                    </form>
                  </td>
                  <td className="p-3 text-right"><Link href={`/admin/medicines/${m.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700"><Pencil className="size-3.5" />Edit</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-slate-500">No medicines found.</p>}
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
        <span>{total} medicines</span>
        <span className="flex gap-2">
          {page > 1 && <Link href={link(page - 1)} className="btn-light px-3 py-1.5">Previous</Link>}
          <span className="px-2 py-1.5">Page {page} of {pages}</span>
          {page < pages && <Link href={link(page + 1)} className="btn-light px-3 py-1.5">Next</Link>}
        </span>
      </div>
    </>
  );
}
