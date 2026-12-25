import Link from "next/link";
import { AlertTriangle, ArrowRight, BellRing, CheckCircle2, CircleAlert, FileUp, Inbox, Pill, QrCode, SearchX, XCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { complianceChecks } from "@/lib/compliance";
import { daysSince, formatDateTime } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireRole("STAFF");
  const { denied } = await searchParams;
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [checks, settings, total, out, limitedRows, newReq, notifyWaiting, missing, recentReq] = await Promise.all([
    complianceChecks(),
    prisma.settings.findUnique({ where: { id: 1 } }),
    prisma.medicine.count({ where: { isActive: true } }),
    prisma.medicine.count({ where: { isActive: true, quantity: { lte: 0 } } }),
    prisma.settings.findUnique({ where: { id: 1 }, select: { limitedStockAt: true } }).then((s) => prisma.medicine.count({ where: { isActive: true, quantity: { gt: 0, lte: s?.limitedStockAt ?? 10 } } })),
    prisma.customerRequest.count({ where: { status: "NEW" } }),
    prisma.customerRequest.count({ where: { kind: "NOTIFY", status: { not: "CLOSED" } } }),
    prisma.searchLog.groupBy({ by: ["query"], where: { resultCount: 0, createdAt: { gt: since } }, _count: { query: true }, orderBy: { _count: { query: "desc" } }, take: 8 }),
    prisma.customerRequest.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const required = checks.filter((c) => c.level === "required");
  const okCount = required.filter((c) => c.ok).length;
  const pct = required.length ? Math.round((okCount / required.length) * 100) : 0;
  const stockAge = daysSince(settings?.stockUpdatedAt);

  return (
    <>
      {denied && <p role="alert" className="mb-5 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">Your role does not have access to that page.</p>}
      <AdminHeader title={`Namaste, ${user.name.split(" ")[0]}`} desc="Your website's compliance status and what needs attention this week." actions={<Link href="/admin/import" className="btn-primary"><FileUp className="size-4" />Publish this week&apos;s stock</Link>} />

      {stockAge > 7 && (
        <p className="mb-5 flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          <AlertTriangle className="size-5 shrink-0" />The stock list was last published {Number.isFinite(stockAge) ? `${stockAge} days ago` : "never"}. The reported rule expects weekly updates.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Pill} label="Medicines listed" value={total} sub={`${out} out of stock · ${limitedRows} limited`} href="/admin/medicines" />
        <Kpi icon={FileUp} label="Stock last published" value={Number.isFinite(stockAge) ? `${stockAge}d ago` : "Never"} sub={formatDateTime(settings?.stockUpdatedAt)} href="/admin/publications" tone={stockAge > 7 ? "bad" : "good"} />
        <Kpi icon={Inbox} label="New customer requests" value={newReq} sub="Reserve, notify & contact" href="/admin/requests" tone={newReq ? "warn" : undefined} />
        <Kpi icon={BellRing} label="Waiting for restock" value={notifyWaiting} sub="Notify-me requests open" href="/admin/requests?kind=NOTIFY" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Compliance checklist</h2>
              <p className="text-sm text-slate-500">Based on the reported UP FSDA pharmacy website directions (2026).</p>
            </div>
            <div className="relative grid size-16 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(var(--brand) ${pct * 3.6}deg, #e2e8f0 0deg)` }}>
              <span className="grid size-12 place-items-center rounded-full bg-white text-sm font-extrabold text-slate-900">{pct}%</span>
            </div>
          </div>
          <ul className="mt-5 divide-y divide-slate-100">
            {checks.map((c) => (
              <li key={c.key}>
                <Link href={c.href} className="flex items-start gap-3 py-3 hover:bg-slate-50">
                  {c.ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" /> : c.level === "required" ? <XCircle className="mt-0.5 size-5 shrink-0 text-rose-500" /> : <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-500" />}
                  <span className="flex-1">
                    <span className="text-sm font-semibold text-slate-800">{c.label}</span>
                    {c.level === "recommended" && <span className="ml-2 text-xs text-slate-400">recommended</span>}
                    {c.detail && !c.ok && <span className="block text-xs text-slate-500">{c.detail}</span>}
                  </span>
                  {!c.ok && <ArrowRight className="mt-0.5 size-4 text-slate-400" />}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs text-slate-500">This checklist helps you prepare. It is not a legal certificate: confirm the current requirements with your district drug inspector.</p>
        </section>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><SearchX className="size-5 text-brand-600" />Searched but not found</h2>
            <p className="text-sm text-slate-500">Last 30 days. Consider stocking these.</p>
            {missing.length === 0 ? <p className="mt-4 text-sm text-slate-400">No missed searches yet.</p> : (
              <ul className="mt-4 space-y-2">
                {missing.map((m) => (
                  <li key={m.query} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-semibold text-slate-800">{m.query}</span>
                    <span className="chip bg-white text-slate-600 ring-1 ring-slate-200">{m._count.query} searches</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card p-6">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Latest requests</h2><Link href="/admin/requests" className="text-sm font-semibold text-brand-700">View all</Link></div>
            <ul className="mt-3 divide-y divide-slate-100">
              {recentReq.map((r) => (
                <li key={r.id} className="py-2.5 text-sm">
                  <span className="chip mr-2 bg-brand-50 text-brand-700">{r.kind.toLowerCase()}</span>
                  <span className="font-semibold">{r.name}</span> {r.medicineName && <span className="text-slate-500">· {r.medicineName}</span>}
                  <span className="block text-xs text-slate-400">{formatDateTime(r.createdAt)}</span>
                </li>
              ))}
              {recentReq.length === 0 && <li className="py-3 text-sm text-slate-400">No requests yet.</li>}
            </ul>
          </section>
          <Link href="/admin/qr" className="card flex items-center gap-4 p-5 hover:shadow-lg">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-600 text-white"><QrCode className="size-6" /></span>
            <span><span className="block font-bold text-slate-900">Print the counter QR poster</span><span className="text-sm text-slate-500">Display it at the counter, as the rule expects.</span></span>
          </Link>
        </div>
      </div>
    </>
  );
}

function Kpi({ icon: Icon, label, value, sub, href, tone }: { icon: React.ElementType; label: string; value: string | number; sub?: string; href: string; tone?: "good" | "bad" | "warn" }) {
  const ring = tone === "bad" ? "ring-rose-200 bg-rose-50/50" : tone === "warn" ? "ring-amber-200 bg-amber-50/50" : "";
  return (
    <Link href={href} className={`card p-5 transition hover:-translate-y-0.5 hover:shadow-lg ${ring}`}>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500"><Icon className="size-4 text-brand-600" />{label}</div>
      <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
      {sub && <p className="mt-1 truncate text-xs text-slate-500">{sub}</p>}
    </Link>
  );
}
