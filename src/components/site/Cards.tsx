import { BadgeCheck, Building2, CalendarCheck, CalendarX, FileBadge, Hash, Landmark, MapPin, RefreshCw, ShieldCheck, User } from "lucide-react";
import type { License, Pharmacist } from "@prisma/client";
import type { Dict } from "@/i18n/en";
import type { Locale } from "@/i18n";
import { formatDate, daysUntil } from "@/lib/format";
import { mediaUrl } from "@/lib/settings";

function Row({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="field-row">
      <dt className="field-label"><Icon className="size-3.5 text-brand-500" aria-hidden />{label}</dt>
      <dd className="field-value">{children}</dd>
    </div>
  );
}

export function LicenseCard({ l, pharmacyName, t, locale }: { l: License; pharmacyName: string; t: Dict; locale: Locale }) {
  const expired = l.expiryDate ? daysUntil(l.expiryDate) < 0 : false;
  return (
    <article className="card overflow-hidden">
      <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-brand-50 to-white p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-600/30"><ShieldCheck className="size-5" aria-hidden /></span>
          <div>
            <h2 className="text-base font-bold text-slate-900">{l.isPrimary ? t.license.primary : t.license.other}</h2>
            <p className="text-xs text-slate-500">{t.home.licenseNo} {l.number}</p>
          </div>
        </div>
        {l.expiryDate && (
          <span className={`chip ${expired ? "bg-rose-100 text-rose-700" : "bg-brand-600 text-white"}`}>
            {expired ? t.license.expired : `${t.license.valid} ${formatDate(l.expiryDate, locale)}`}
          </span>
        )}
      </header>
      <dl className="px-5 pb-3">
        <Row icon={Building2} label={t.license.name}>{pharmacyName}</Row>
        <Row icon={Hash} label={t.license.number}><span className="font-mono tracking-wide">{l.number}</span></Row>
        <Row icon={User} label={t.license.holder}>{l.holderName}</Row>
        <Row icon={MapPin} label={t.license.address}><span className="text-sm leading-relaxed">{l.premisesAddress}</span></Row>
        <Row icon={FileBadge} label={t.license.type}>{l.type}</Row>
        <Row icon={Landmark} label={t.license.authority}><span className="text-sm leading-relaxed">{l.issuingAuthority}</span></Row>
        <div className="grid grid-cols-2 gap-x-4">
          <Row icon={CalendarCheck} label={t.license.issued}>{formatDate(l.issueDate, locale)}</Row>
          <Row icon={CalendarX} label={t.license.expiry}>{formatDate(l.expiryDate, locale)}</Row>
        </div>
        <Row icon={RefreshCw} label={t.license.updated}>{formatDate(l.updatedAt, locale)}</Row>
      </dl>
    </article>
  );
}

export function PharmacistCard({ p, t, locale }: { p: Pharmacist; t: Dict; locale: Locale }) {
  const photo = mediaUrl(p.photoMediaId);
  return (
    <article className="card group overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-brand-100 to-brand-200">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={`Photograph of ${p.name}`} className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="grid size-full place-items-center text-5xl font-bold text-brand-700">{p.name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s*/i, "").slice(0, 1)}</div>
        )}
        <span className="chip absolute top-3 left-3 bg-white/90 text-emerald-700 shadow backdrop-blur"><BadgeCheck className="size-3.5" aria-hidden />{t.pharmacists.appointed}</span>
      </div>
      <div className="p-5">
        <h2 className="text-lg font-bold text-slate-900">{p.name}</h2>
        {p.qualification && <p className="text-sm text-slate-500">{p.qualification}</p>}
        <dl className="mt-3 divide-y divide-slate-100 text-sm">
          <div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">{t.pharmacists.regNo}</dt><dd className="font-mono font-semibold text-slate-900">{p.registrationNumber}</dd></div>
          <div className="py-2"><dt className="text-slate-500">{t.pharmacists.authority}</dt><dd className="font-semibold text-slate-900 uppercase">{p.registrationAuthority}</dd></div>
          {p.appointedFrom && <div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">{t.pharmacists.since}</dt><dd className="font-semibold">{formatDate(p.appointedFrom, locale)}</dd></div>}
          <div className="flex justify-between gap-3 py-2"><dt className="text-slate-500">{t.pharmacists.updated}</dt><dd className="font-semibold">{formatDate(p.updatedAt, locale)}</dd></div>
        </dl>
      </div>
    </article>
  );
}
