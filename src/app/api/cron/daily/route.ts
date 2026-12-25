import { prisma } from "@/lib/db";
import { complianceChecks } from "@/lib/compliance";
import { sendEmail } from "@/lib/email";
import { daysUntil } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Vercel Cron (see vercel.json) – emails the owner when something needs attention. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });

  const s = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!s) return Response.json({ ok: false, reason: "no settings" });
  const failing = (await complianceChecks()).filter((c) => !c.ok);
  const licenses = await prisma.license.findMany({ where: { expiryDate: { not: null } } });
  const expiring = licenses.filter((l) => [60, 30, 7, 1].includes(daysUntil(l.expiryDate)) || daysUntil(l.expiryDate) === 0);
  const today = new Date().getDay(); // weekly digest on Mondays, urgent items any day
  const urgent = failing.some((c) => c.key === "stock") || expiring.length > 0;

  if (!urgent && today !== 1) return Response.json({ ok: true, sent: false });
  if (failing.length === 0 && expiring.length === 0) return Response.json({ ok: true, sent: false });

  const to = (s.alertEmails ?? "").split(",").map((e) => e.trim()).filter(Boolean);
  const base = s.siteUrl ?? "";
  const html = `
    <h2>${s.pharmacyName}: website needs attention</h2>
    <ul>${failing.map((c) => `<li><strong>${c.label}</strong>${c.detail ? ` – ${c.detail}` : ""}</li>`).join("")}
    ${expiring.map((l) => `<li><strong>Licence ${l.number}</strong> expires in ${daysUntil(l.expiryDate)} day(s)</li>`).join("")}</ul>
    <p><a href="${base}/admin">Open the admin panel</a></p>
    <p style="color:#64748b;font-size:12px">Automatic reminder from your pharmacy website.</p>`;
  const sent = await sendEmail(to, `Action needed: ${s.pharmacyName} website`, html);
  return Response.json({ ok: true, sent, failing: failing.map((c) => c.key), expiring: expiring.map((l) => l.number) });
}
