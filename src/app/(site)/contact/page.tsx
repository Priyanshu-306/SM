import type { Metadata } from "next";
import { Building2, Clock, Mail, MapPin, MessageCircle, Navigation, Phone, QrCode } from "lucide-react";
import QRCode from "qrcode";
import { getDict, pick } from "@/i18n";
import { getPublicData } from "@/lib/settings";
import { phoneDigits, whatsappLink } from "@/lib/format";
import { DAYS, formatSlots, parseHours, todayKey } from "@/lib/hours";
import { PageHero } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const { t, locale } = await getDict();
  const { settings } = await getPublicData();
  const hours = parseHours(settings.openingHours);
  const today = todayKey();
  const qr = settings.siteUrl ? await QRCode.toString(settings.siteUrl, { type: "svg", margin: 1, color: { dark: "#0b1f1c", light: "#ffffff" } }) : null;
  const dir = settings.latitude && settings.longitude
    ? `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;
  const Item = ({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) => (
    <div className="flex gap-4 border-b border-slate-100 py-4 last:border-0">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-600/25"><Icon className="size-5" aria-hidden /></span>
      <div className="min-w-0"><p className="text-xs font-medium text-slate-500">{label}</p><div className="mt-0.5 font-semibold break-words text-slate-900">{children}</div></div>
    </div>
  );
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.nav.contact} title={t.contact.title} subtitle={t.contact.subtitle} />
      <div className="container-x relative z-10 -mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-6">
          <div className="card px-6 py-2">
            <Item icon={Building2} label={t.contact.pharmacy}>{pick(locale, settings.pharmacyName, settings.pharmacyNameHi)}</Item>
            <Item icon={MapPin} label={t.contact.address}><span className="text-[15px] leading-relaxed">{pick(locale, settings.address, settings.addressHi)}</span></Item>
            <Item icon={Phone} label={t.contact.phone}><a className="text-brand-700 underline underline-offset-4" href={`tel:+${phoneDigits(settings.phone)}`}>{settings.phone}</a></Item>
            {settings.email && <Item icon={Mail} label={t.contact.email}><a className="text-brand-700 underline underline-offset-4" href={`mailto:${settings.email}`}>{settings.email}</a></Item>}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`tel:+${phoneDigits(settings.phone)}`} className="btn-primary"><Phone className="size-4" aria-hidden />{t.common.call}</a>
            <a href={whatsappLink(settings.whatsapp || settings.phone, "Hello")} target="_blank" rel="noopener" className="btn-wa"><MessageCircle className="size-4" aria-hidden />{t.common.whatsapp}</a>
            <a href={dir} target="_blank" rel="noopener" className="btn-light"><Navigation className="size-4" aria-hidden />{t.common.directions}</a>
          </div>
          {settings.mapEmbedUrl && (
            <div className="card overflow-hidden"><iframe title={t.contact.map} src={settings.mapEmbedUrl} className="h-72 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
          )}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-slate-900">{t.contact.formTitle}</h2>
            <div className="mt-4"><ContactForm labels={{ name: t.common.name, phone: t.common.phone, message: t.common.message, submit: t.common.submit, sending: t.common.sending, thanks: t.medicines.thanks }} /></div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><Clock className="size-5 text-brand-600" aria-hidden />{t.contact.hours}</h2>
            <table className="mt-3 w-full text-sm"><tbody>
              {DAYS.map((d) => (
                <tr key={d} className={`border-b border-slate-100 last:border-0 ${d === today ? "font-bold text-brand-700" : ""}`}>
                  <th scope="row" className="py-2.5 text-left font-medium">{t.days[d]}</th>
                  <td className="py-2.5 text-right">{formatSlots(hours[d]) ?? <span className="text-rose-600">{t.contact.closed}</span>}</td>
                </tr>
              ))}
            </tbody></table>
          </div>
          {qr && (
            <div className="card p-6 text-center">
              <h2 className="flex items-center justify-center gap-2 text-lg font-bold text-slate-900"><QrCode className="size-5 text-brand-600" aria-hidden />{t.home.why4}</h2>
              <div className="mx-auto mt-4 w-44 rounded-2xl bg-white p-2 ring-1 ring-slate-200" dangerouslySetInnerHTML={{ __html: qr }} role="img" aria-label={`QR code for ${settings.siteUrl}`} />
              <p className="mt-3 text-sm font-semibold break-all text-brand-700">{settings.siteUrl}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
