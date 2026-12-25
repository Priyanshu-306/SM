import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";

export const metadata = { title: "Audit log" };
const PER = 50;

export default async function Audit({ searchParams }: { searchParams: Promise<{ page?: string; entity?: string }> }) {
  await requireRole("OWNER");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = sp.entity ? { entity: sp.entity } : {};
  const [rows, total, entities] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ distinct: ["entity"], select: { entity: true } }),
  ]);
  return (
    <>
      <AdminHeader title="Audit log" desc="Every change made in the admin panel: who, what and when." />
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/audit" className={`rounded-full px-3 py-1.5 font-semibold ${!sp.entity ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>All</Link>
        {entities.map((e) => <Link key={e.entity} href={`/admin/audit?entity=${e.entity}`} className={`rounded-full px-3 py-1.5 font-semibold ${sp.entity === e.entity ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>{e.entity}</Link>)}
      </div>
      <div className="card divide-y divide-slate-100">
        {rows.map((r) => (
          <details key={r.id} className="group p-4">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="w-40 shrink-0 text-xs text-slate-400">{formatDateTime(r.createdAt)}</span>
              <span className="font-semibold">{r.userName}</span>
              <span className="chip bg-slate-100 text-slate-700">{r.action}</span>
              <span className="chip bg-brand-50 text-brand-700">{r.entity}</span>
              <span className="text-slate-600">{r.summary}</span>
            </summary>
            {(r.before || r.after) && (
              <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                {r.before && <pre className="max-h-64 overflow-auto rounded-xl bg-rose-50 p-3">{JSON.stringify(r.before, null, 2)}</pre>}
                {r.after && <pre className="max-h-64 overflow-auto rounded-xl bg-emerald-50 p-3">{JSON.stringify(r.after, null, 2)}</pre>}
              </div>
            )}
          </details>
        ))}
        {rows.length === 0 && <p className="p-8 text-center text-slate-500">No entries.</p>}
      </div>
      <div className="mt-4 flex justify-between text-sm">
        <span>{total} entries</span>
        <span className="flex gap-2">
          {page > 1 && <Link className="btn-light px-3 py-1.5" href={`/admin/audit?${new URLSearchParams({ ...sp, page: String(page - 1) })}`}>Previous</Link>}
          {page * PER < total && <Link className="btn-light px-3 py-1.5" href={`/admin/audit?${new URLSearchParams({ ...sp, page: String(page + 1) })}`}>Next</Link>}
        </span>
      </div>
    </>
  );
}
