import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Clock, FileCheck2, MapPin, MessageCircle, Navigation, Phone, Pill, QrCode, Search, ShieldCheck, Users } from "lucide-react";
import { getDict, pick } from "@/i18n";
import { getPublicData, mediaUrl } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime, phoneDigits, whatsappLink } from "@/lib/format";
import { DAYS, formatSlots, isOpenNow, parseHours, todayKey } from "@/lib/hours";

export default async function HomePage() {
  const { t, locale } = await getDict();
  const { settings, primary, pharmacists, lastUpdated } = await getPublicData();
  const medCount = await prisma.medicine.count({ where: { isActive: true, quantity: { gt: 0 } } });
  const hours = parseHours(settings.openingHours);
  const open = isOpenNow(hours);
  const today = todayKey();
  const name = pick(locale, settings.pharmacyName, settings.pharmacyNameHi);
  const address = pick(locale, settings.address, settings.addressHi);
  const dir = settings.latitude && settings.longitude
    ? `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-32 -left-24 size-[32rem] rounded-full bg-brand-500/40 blur-3xl animate-float" />
          <div className="absolute top-20 -right-40 size-[36rem] rounded-full bg-emerald-400/20 blur-3xl animate-float [animation-delay:-5s]" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.10)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        </div>
        <div className="container-x relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="animate-fade-up">
            <span className="chip bg-white/10 text-brand-100 ring-1 ring-white/15 backdrop-blur"><ShieldCheck className="size-3.5" aria-hidden />{t.home.eyebrow}</span>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold sm:text-5xl lg:text-6xl">
              <span className="bg-gradient-to-r from-white via-brand-100 to-emerald-200 bg-clip-text text-transparent">{t.home.title}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-brand-100/90 sm:text-lg">{t.home.subtitle}</p>

            <form action="/medicines" method="get" role="search" className="mt-8 max-w-xl">
              <label htmlFor="hero-q" className="mb-2 block text-sm font-semibold text-brand-100">{t.home.searchLabel}</label>
              <div className="flex items-center gap-2 rounded-full bg-white p-1.5 shadow-2xl shadow-black/30 ring-1 ring-white/20">
                <Search className="ml-3 size-5 shrink-0 text-slate-400" aria-hidden />
                <input id="hero-q" name="q" placeholder={t.home.searchPlaceholder} className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none" autoComplete="off" />
                <button className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-amber-300">{t.common.search}</button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/license" className="btn bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20"><FileCheck2 className="size-4" aria-hidden />{t.home.viewLicense}</Link>
              <Link href="/pharmacists" className="btn bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20"><Users className="size-4" aria-hidden />{t.home.viewPharmacists}</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-brand-200"><CalendarClock className="size-4" aria-hidden />{t.common.lastUpdated}: {formatDate(lastUpdated, locale)}</p>
          </div>

          {/* Trust card */}
          <div className="animate-fade-up [animation-delay:120ms]">
            <div className="relative rounded-[2rem] bg-gradient-to-br from-white/25 to-white/5 p-px shadow-2xl shadow-black/40">
              <div className="rounded-[calc(2rem-1px)] bg-white p-6 text-slate-900 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {settings.logoMediaId ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={mediaUrl(settings.logoMediaId)!} alt="" className="size-14 rounded-2xl object-contain" />
                    ) : (
                      <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30"><svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg></span>
                    )}
                    <div>
                      <p className="text-lg font-bold">{name}</p>
                      {settings.city && <p className="text-sm text-slate-500">{settings.city}, {settings.state}</p>}
                    </div>
                  </div>
                  {open !== null && (
                    <span className={`chip ${open ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                      <span className={`size-2 rounded-full ${open ? "bg-emerald-500" : "bg-rose-500"}`} />{open ? t.common.openNow : t.common.closedNow}
                    </span>
                  )}
                </div>
                <dl className="mt-6 grid gap-3">
                  <Stat icon={ShieldCheck} label={t.home.licenseNo} value={primary?.number ?? "—"} mono />
                  <Stat icon={BadgeCheck} label={t.home.validity} value={primary?.expiryDate ? formatDate(primary.expiryDate, locale) : "—"} />
                  <div className="grid grid-cols-2 gap-3">
                    <Stat icon={Users} label={t.home.onDuty} value={String(pharmacists.length)} />
                    <Stat icon={Pill} label={t.home.medicinesListed} value={String(medCount)} />
                  </div>
                  <Stat icon={CalendarClock} label={t.home.stockUpdated} value={formatDateTime(settings.stockUpdatedAt, locale)} />
                </dl>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <a href={`tel:+${phoneDigits(settings.phone)}`} className="btn-primary"><Phone className="size-4" aria-hidden />{t.common.call}</a>
                  <a href={whatsappLink(settings.whatsapp || settings.phone, "Hello")} target="_blank" rel="noopener" className="btn-wa"><MessageCircle className="size-4" aria-hidden />{t.common.whatsapp}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section className="container-x py-16">
        <h2 className="max-w-2xl text-2xl font-extrabold text-slate-900 sm:text-3xl">{t.home.whyTitle}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: FileCheck2, title: t.home.why1, desc: t.home.why1d, href: "/license" },
            { icon: Users, title: t.home.why2, desc: t.home.why2d, href: "/pharmacists" },
            { icon: Pill, title: t.home.why3, desc: t.home.why3d, href: "/medicines" },
            { icon: QrCode, title: t.home.why4, desc: t.home.why4d, href: "/contact" },
          ].map((f, i) => (
            <Link key={f.href} href={f.href} className="card group p-6 transition hover:-translate-y-1 hover:shadow-xl animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-600 group-hover:text-white"><f.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">{t.common.viewAll}<ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* PHARMACISTS PREVIEW */}
      {pharmacists.length > 0 && (
        <section className="container-x">
          <div className="card grid gap-6 overflow-hidden p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{t.nav.pharmacists}</h2>
              <p className="mt-2 text-slate-600">{t.pharmacists.subtitle}</p>
              <Link href="/pharmacists" className="btn-light mt-5">{t.home.viewPharmacists}<ArrowRight className="size-4" aria-hidden /></Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {pharmacists.slice(0, 4).map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                  {p.photoMediaId ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaUrl(p.photoMediaId)!} alt="" className="size-14 rounded-xl object-cover" loading="lazy" />
                  ) : (
                    <span className="grid size-14 place-items-center rounded-xl bg-brand-100 font-bold text-brand-700">{p.name.slice(0, 1)}</span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">{p.name}</p>
                    <p className="truncate font-mono text-xs text-slate-500">{p.registrationNumber}</p>
                    <span className="chip mt-1 bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700"><BadgeCheck className="size-3" aria-hidden />{t.pharmacists.appointed}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* HOURS + VISIT */}
      <section className="container-x mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900"><Clock className="size-5 text-brand-600" aria-hidden />{t.home.hoursTitle}</h2>
          {Object.keys(hours).length ? (
            <table className="mt-4 w-full text-sm">
              <tbody>
                {DAYS.map((d) => (
                  <tr key={d} className={`border-b border-slate-100 last:border-0 ${d === today ? "font-bold text-brand-700" : "text-slate-700"}`}>
                    <th scope="row" className="py-2.5 text-left font-medium">{t.days[d]}</th>
                    <td className="py-2.5 text-right">{formatSlots(hours[d]) ?? <span className="text-rose-600">{t.contact.closed}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-slate-500">—</p>
          )}
        </div>
        <div className="card flex flex-col overflow-hidden">
          {settings.mapEmbedUrl && (
            <iframe title={t.contact.map} src={settings.mapEmbedUrl} className="h-56 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          )}
          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900"><MapPin className="size-5 text-brand-600" aria-hidden />{t.home.visitTitle}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">{address}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <a href={dir} target="_blank" rel="noopener" className="btn-primary"><Navigation className="size-4" aria-hidden />{t.common.directions}</a>
              <a href={`tel:+${phoneDigits(settings.phone)}`} className="btn-light"><Phone className="size-4" aria-hidden />{settings.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ icon: Icon, label, value, mono }: { icon: React.ElementType; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm"><Icon className="size-5" aria-hidden /></span>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className={`truncate font-bold text-slate-900 ${mono ? "font-mono text-sm tracking-wide" : ""}`}>{value}</dd>
      </div>
    </div>
  );
}
