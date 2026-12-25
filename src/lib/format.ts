const TZ = "Asia/Kolkata";

export function formatDate(d?: Date | string | null, locale: "en" | "hi" = "en") {
  if (!d) return "—";
  return new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: TZ,
  }).format(new Date(d));
}

export function formatDateTime(d?: Date | string | null, locale: "en" | "hi" = "en") {
  if (!d) return "—";
  return new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  }).format(new Date(d));
}

export function formatINR(v: unknown) {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 }).format(n);
}

export function daysSince(d?: Date | string | null) {
  if (!d) return Infinity;
  return Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);
}

export function daysUntil(d?: Date | string | null) {
  if (!d) return Infinity;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
}

/** Digits only, with India country code, for wa.me / tel: links. */
export function phoneDigits(p?: string | null) {
  if (!p) return "";
  let d = p.replace(/\D/g, "");
  if (d.length === 10) d = "91" + d;
  return d;
}

export function whatsappLink(phone: string | null | undefined, text: string) {
  return `https://wa.me/${phoneDigits(phone)}?text=${encodeURIComponent(text)}`;
}
