/** Sends email through Resend's HTTP API when RESEND_API_KEY is set; otherwise logs and returns false. */
export async function sendEmail(to: string[], subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || to.length === 0) {
    console.info(`[email skipped] ${subject} → ${to.join(", ") || "(no recipients)"}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.ALERT_FROM_EMAIL || "PharmaSite <onboarding@resend.dev>", to, subject, html }),
  });
  if (!res.ok) console.error("Resend error", res.status, await res.text());
  return res.ok;
}
