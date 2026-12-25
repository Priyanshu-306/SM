import Link from "next/link";
import { Pencil, Plus, Star } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { daysUntil, formatDate } from "@/lib/format";
import { AdminHeader, Empty, Flash } from "@/components/admin/ui";

export const metadata = { title: "Licences" };

export default async function Licenses({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireRole("PHARMACIST");
  const sp = await searchParams;
  const rows = await prisma.license.findMany({ orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] });
  return (
    <>
      <AdminHeader title="Drug licences" desc="Form 20 / 21 (retail), 20B / 21B (wholesale) or others. All licences are shown publicly." actions={<Link href="/admin/licenses/new" className="btn-primary"><Plus className="size-4" />Add licence</Link>} />
      <Flash sp={sp} />
      {rows.length === 0 ? <Empty href="/admin/licenses/new" cta="Add your first licence">No licences yet. This is a required disclosure.</Empty> : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((l) => {
            const d = daysUntil(l.expiryDate);
            return (
              <div key={l.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 font-mono font-bold text-slate-900">{l.isPrimary && <Star className="size-4 fill-amber-400 text-amber-400" aria-label="Primary" />}{l.number}</p>
                    <p className="text-sm text-slate-500">{l.type}</p>
                  </div>
                  <Link href={`/admin/licenses/${l.id}`} className="btn-light px-3 py-1.5 text-xs"><Pencil className="size-3.5" />Edit</Link>
                </div>
                <p className="mt-3 text-sm text-slate-600">Holder: <strong>{l.holderName}</strong></p>
                <p className="mt-1 text-sm text-slate-600">Valid until: <strong>{formatDate(l.expiryDate)}</strong>
                  {Number.isFinite(d) && <span className={`chip ml-2 ${d < 0 ? "bg-rose-100 text-rose-700" : d < 60 ? "bg-amber-100 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>{d < 0 ? "Expired" : `${d} days left`}</span>}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
