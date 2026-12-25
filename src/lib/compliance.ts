import { prisma } from "./db";
import { daysSince, daysUntil } from "./format";

export type Check = { key: string; label: string; ok: boolean; level: "required" | "recommended"; detail?: string; href: string };

/** Checks against the reported UP FSDA disclosure items (see Adhya article §4/§5) plus good practice. */
export async function complianceChecks(): Promise<Check[]> {
  const [s, licenses, pharmacists, medCount] = await Promise.all([
    prisma.settings.findUnique({ where: { id: 1 } }),
    prisma.license.findMany(),
    prisma.pharmacist.findMany({ where: { isActive: true } }),
    prisma.medicine.count({ where: { isActive: true } }),
  ]);
  if (!s) return [];
  const stockAge = daysSince(s.stockUpdatedAt);
  const soonest = licenses.filter((l) => l.expiryDate).sort((a, b) => +a.expiryDate! - +b.expiryDate!)[0];
  const expDays = soonest ? daysUntil(soonest.expiryDate) : Infinity;
  const placeholderAddr = !s.address || s.address.startsWith("Update the licensed");
  const hospitalPricesOk = s.mode !== "HOSPITAL" || (await prisma.medicine.count({ where: { isActive: true, OR: [{ ptr: null }, { manufacturer: null }, { genericName: null }] } })) === 0;

  return [
    { key: "name", label: "Pharmacy / firm name", ok: !!s.pharmacyName && s.pharmacyName !== "Your Pharmacy Name", level: "required", href: "/admin/settings" },
    { key: "license", label: "Drug licence number(s)", ok: licenses.length > 0, level: "required", href: "/admin/licenses" },
    { key: "holder", label: "Licence holder's name", ok: licenses.length > 0 && licenses.every((l) => !!l.holderName), level: "required", href: "/admin/licenses" },
    { key: "address", label: "Licensed premises address", ok: !placeholderAddr && licenses.every((l) => !!l.premisesAddress), level: "required", href: "/admin/settings" },
    { key: "pharmacist", label: "Appointed pharmacist name + registration no.", ok: pharmacists.length > 0 && pharmacists.every((p) => !!p.registrationNumber), level: "required", href: "/admin/pharmacists" },
    { key: "photo", label: "Pharmacist photograph", ok: pharmacists.length > 0 && pharmacists.every((p) => !!p.photoMediaId), level: "required", detail: pharmacists.filter((p) => !p.photoMediaId).map((p) => p.name).join(", ") || undefined, href: "/admin/pharmacists" },
    { key: "stock", label: "Medicine stock published in the last 7 days", ok: medCount > 0 && stockAge <= 7, level: "required", detail: Number.isFinite(stockAge) ? `Last published ${stockAge} day(s) ago` : "Never published", href: "/admin/import" },
    { key: "url", label: "Website address set (for QR code at counter)", ok: !!s.siteUrl && s.siteUrl.startsWith("https://"), level: "required", detail: s.siteUrl && !s.siteUrl.startsWith("https://") ? "Use your live https:// address" : undefined, href: "/admin/settings" },
    ...(s.mode === "HOSPITAL" ? [{ key: "prices", label: "Hospital price disclosure: Manufacturer, Generic, PTR on every medicine", ok: hospitalPricesOk, level: "required" as const, href: "/admin/medicines" }] : []),
    { key: "expiry", label: "Licences valid for more than 60 days", ok: expDays > 60, level: "recommended", detail: Number.isFinite(expDays) ? (expDays < 0 ? "A licence has expired" : `Soonest expiry in ${expDays} days`) : undefined, href: "/admin/licenses" },
    { key: "hours", label: "Opening hours", ok: Object.keys((s.openingHours as object) ?? {}).length > 0, level: "recommended", href: "/admin/settings" },
    { key: "grievance", label: "Grievance officer details", ok: !!s.grievanceOfficer, level: "recommended", href: "/admin/settings" },
  ];
}
