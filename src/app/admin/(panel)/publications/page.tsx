import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";

export const metadata = { title: "Stock history" };

export default async function Publications() {
  await requireRole("STAFF");
  const rows = await prisma.stockPublication.findMany({ orderBy: { publishedAt: "desc" }, take: 200, select: { id: true, publishedAt: true, publishedBy: true, source: true, itemCount: true, note: true } });
  return (
    <>
      <AdminHeader title="Stock publication history" desc="Proof of weekly updates. Each entry is also visible to the public on the Medicines → Past weekly stock lists page." />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase"><tr><th className="p-3">Published</th><th className="p-3">By</th><th className="p-3">Source</th><th className="p-3 text-right">Items</th><th className="p-3">Note</th><th className="p-3" /></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => {
              const gap = rows[i + 1] ? Math.round((+r.publishedAt - +rows[i + 1].publishedAt) / 86_400_000) : null;
              return (
                <tr key={r.id}>
                  <td className="p-3 font-semibold">{formatDateTime(r.publishedAt)} {gap !== null && gap > 7 && <span className="chip ml-1 bg-amber-100 text-amber-800">{gap}-day gap</span>}</td>
                  <td className="p-3">{r.publishedBy}</td>
                  <td className="p-3"><span className="chip bg-slate-100 text-slate-700">{r.source}</span></td>
                  <td className="p-3 text-right">{r.itemCount}</td>
                  <td className="p-3 text-slate-500">{r.note ?? ""}</td>
                  <td className="p-3 text-right"><Link href={`/medicines/history/${r.id}`} target="_blank" className="text-xs font-semibold text-brand-700">View</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-slate-500">Nothing published yet.</p>}
      </div>
    </>
  );
}
