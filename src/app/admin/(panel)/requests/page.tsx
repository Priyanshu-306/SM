import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { requireRole, can } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime, phoneDigits, whatsappLink } from "@/lib/format";
import { AdminHeader, SubmitButton } from "@/components/admin/ui";
import { purgeOldRequests, setRequestStatus } from "../../_actions/requests";

export const metadata = { title: "Customer requests" };
const KINDS = ["ALL", "RESERVE", "NOTIFY", "ENQUIRY", "CONTACT"] as const;

export default async function Requests({ searchParams }: { searchParams: Promise<{ kind?: string; status?: string }> }) {
  const user = await requireRole("STAFF");
  const { kind = "ALL", status = "OPEN" } = await searchParams;
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  const rows = await prisma.customerRequest.findMany({
    where: {
      ...(kind !== "ALL" ? { kind: kind as "RESERVE" } : {}),
      ...(status === "OPEN" ? { status: { not: "CLOSED" } } : status === "CLOSED" ? { status: "CLOSED" } : {}),
    },
    include: { medicine: { select: { quantity: true, name: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 300,
  });
  const restocked = rows.filter((r) => r.kind === "NOTIFY" && r.status !== "CLOSED" && (r.medicine?.quantity ?? 0) > 0);
  const tab = (k: string, label: string, param: "kind" | "status") => {
    const active = (param === "kind" ? kind : status) === k;
    const q = new URLSearchParams({ kind, status, [param]: k });
    return <Link key={k} href={`/admin/requests?${q}`} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${active ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{label}</Link>;
  };
  const replyText = (r: (typeof rows)[number]) =>
    r.kind === "NOTIFY" ? `Namaste ${r.name}, good news! "${r.medicineName}" is now back in stock at ${s.pharmacyName}.`
      : r.kind === "RESERVE" ? `Namaste ${r.name}, this is ${s.pharmacyName} about your reservation for "${r.medicineName}".`
      : `Namaste ${r.name}, this is ${s.pharmacyName} replying to your message.`;
  return (
    <>
      <AdminHeader title="Customer requests" desc="Reservations, back-in-stock alerts and messages from the website. Reply on WhatsApp in one tap." />
      {restocked.length > 0 && (
        <div className="mb-5 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <p className="font-bold">{restocked.length} customer(s) are waiting for medicines that are now back in stock.</p>
          <p>Tap the WhatsApp button on each highlighted row to let them know.</p>
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-2">{KINDS.map((k) => tab(k, k === "ALL" ? "All types" : k.charAt(0) + k.slice(1).toLowerCase(), "kind"))}<span className="mx-2 w-px bg-slate-200" />{tab("OPEN", "Open", "status")}{tab("CLOSED", "Closed", "status")}{tab("ANY", "Everything", "status")}</div>
      <div className="space-y-3">
        {rows.map((r) => {
          const back = r.kind === "NOTIFY" && r.status !== "CLOSED" && (r.medicine?.quantity ?? 0) > 0;
          return (
            <div key={r.id} className={`card flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${back ? "ring-2 ring-emerald-400" : ""}`}>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="chip bg-brand-50 text-brand-700">{r.kind.toLowerCase()}</span>
                  <span className={`chip ${r.status === "NEW" ? "bg-amber-100 text-amber-800" : r.status === "CONTACTED" ? "bg-sky-100 text-sky-800" : "bg-slate-100 text-slate-600"}`}>{r.status.toLowerCase()}</span>
                  {back && <span className="chip bg-emerald-100 text-emerald-800">back in stock</span>}
                  <span className="text-xs text-slate-400">{formatDateTime(r.createdAt)}</span>
                </p>
                <p className="mt-1 font-semibold text-slate-900">{r.name} · <span className="font-mono text-sm">{r.phone}</span></p>
                {r.medicineName && <p className="text-sm text-slate-600">Medicine: <strong>{r.medicineName}</strong>{r.medicine && <span className="text-slate-400"> (now {r.medicine.quantity} in stock)</span>}</p>}
                {r.message && <p className="mt-1 text-sm text-slate-600">“{r.message}”</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a href={whatsappLink(r.phone, replyText(r))} target="_blank" rel="noopener" className="btn-wa px-3 py-2 text-xs"><MessageCircle className="size-4" />WhatsApp</a>
                <a href={`tel:+${phoneDigits(r.phone)}`} className="btn-light px-3 py-2 text-xs"><Phone className="size-4" />Call</a>
                {(["NEW", "CONTACTED", "CLOSED"] as const).filter((st) => st !== r.status).map((st) => (
                  <form key={st} action={setRequestStatus}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={st} /><SubmitButton className="btn-ghost px-3 py-2 text-xs" pendingText="…">Mark {st.toLowerCase()}</SubmitButton></form>
                ))}
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <p className="card p-8 text-center text-slate-500">No requests here.</p>}
      </div>
      {can(user, "OWNER") && (
        <form action={purgeOldRequests} className="mt-8 text-sm text-slate-500">
          Privacy: <SubmitButton className="font-semibold text-brand-700 underline" confirm="Delete closed requests older than 90 days?" pendingText="Deleting…">delete closed requests older than 90 days</SubmitButton>
        </form>
      )}
    </>
  );
}
