import Link from "next/link";
import { Phone, MessageCircle, Mail, MapPin, Info, ArrowRight, Clock } from "lucide-react";
import { getDict, pick } from "@/i18n";
import { getPublicData } from "@/lib/settings";
import { formatDate, phoneDigits, whatsappLink } from "@/lib/format";
import { isOpenNow, parseHours } from "@/lib/hours";
import { Logo } from "./Logo";
import { LanguageToggle } from "./LanguageToggle";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export async function navLinks() {
  const { t } = await getDict();
  const { settings } = await getPublicData();
  return [
    { href: "/", label: t.nav.home },
    { href: "/license", label: t.nav.license },
    { href: "/pharmacists", label: t.nav.pharmacists },
    { href: "/medicines", label: t.nav.medicines },
    ...(settings.mode === "HOSPITAL" ? [{ href: "/price-disclosure", label: t.nav.prices }] : []),
    { href: "/contact", label: t.nav.contact },
  ];
}

export async function SiteHeader() {
  const { t, locale } = await getDict();
  const { settings } = await getPublicData();
  const links = await navLinks();
  const open = isOpenNow(parseHours(settings.openingHours));
  const name = pick(locale, settings.pharmacyName, settings.pharmacyNameHi);
  return (
    <header className="sticky top-0 z-30">
      <div className="bg-brand-950 text-white">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-xs">
          <a href={`tel:+${phoneDigits(settings.phone)}`} className="inline-flex items-center gap-1.5 font-semibold hover:underline">
            <Phone className="size-3.5" aria-hidden /> {t.common.call} {settings.phone}
          </a>
          <div className="flex items-center gap-2">
            {open !== null && (
              <span className={`hidden items-center gap-1.5 font-semibold sm:inline-flex ${open ? "text-emerald-300" : "text-rose-300"}`}>
                <span className={`size-2 rounded-full ${open ? "bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,.25)]" : "bg-rose-400"}`} />
                {open ? t.common.openNow : t.common.closedNow}
              </span>
            )}
            <LanguageToggle locale={locale} label={t.common.language} className="bg-white/10 text-white hover:bg-white/20" />
          </div>
        </div>
      </div>
      <div className="relative border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label={name}>
            <Logo name={name} logoId={settings.logoMediaId} />
          </Link>
          <NavLinks links={links} />
          <MobileNav links={links} menuLabel={t.common.menu} />
        </div>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const { t, locale } = await getDict();
  const { settings, primary, pharmacists, lastUpdated } = await getPublicData();
  const links = await navLinks();
  const name = pick(locale, settings.pharmacyName, settings.pharmacyNameHi);
  const address = pick(locale, settings.address, settings.addressHi);
  return (
    <footer className="relative mt-20 overflow-hidden bg-brand-950 pb-24 text-brand-100 lg:pb-0">
      <div className="pointer-events-none absolute -top-40 -right-32 size-[28rem] rounded-full bg-brand-500/20 blur-3xl" aria-hidden />
      <div className="container-x relative grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo name={name} logoId={settings.logoMediaId} light />
          <p className="mt-4 text-sm leading-relaxed text-brand-200">{pick(locale, settings.tagline, settings.taglineHi) || t.footer.tagline}</p>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase">{t.footer.quick}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}><Link className="hover:text-white" href={l.href}>{l.label}</Link></li>
            ))}
            <li><Link className="hover:text-white" href="/medicines/history">{t.medicines.history}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase">{t.footer.licenseInfo}</h2>
          {primary && (
            <dl className="mt-4 space-y-1 text-sm">
              <dt className="text-brand-300">{t.home.licenseNo}</dt>
              <dd className="font-semibold text-white">{primary.number}</dd>
              <dd className="text-brand-300">{t.license.holder}: <span className="text-brand-100">{primary.holderName}</span></dd>
            </dl>
          )}
          <Link href="/license" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-white hover:underline">
            {t.home.viewLicense} <ArrowRight className="size-4" />
          </Link>
          <h2 className="mt-6 font-display text-sm font-bold tracking-wide text-white uppercase">{t.footer.pharmacistInfo}</h2>
          <ul className="mt-3 space-y-1 text-sm">
            {pharmacists.map((p) => (
              <li key={p.id}><span className="text-white">{p.name}</span> · <span className="text-brand-300">{p.registrationNumber}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold tracking-wide text-white uppercase">{t.footer.contact}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden /><span>{address}</span></li>
            <li><a className="flex gap-2 hover:text-white" href={`tel:+${phoneDigits(settings.phone)}`}><Phone className="size-4 text-amber-300" aria-hidden />{settings.phone}</a></li>
            {settings.whatsapp && (
              <li><a className="flex gap-2 hover:text-white" href={whatsappLink(settings.whatsapp, "Hello")} target="_blank" rel="noopener"><MessageCircle className="size-4 text-amber-300" aria-hidden />WhatsApp</a></li>
            )}
            {settings.email && (
              <li><a className="flex gap-2 break-all hover:text-white" href={`mailto:${settings.email}`}><Mail className="size-4 shrink-0 text-amber-300" aria-hidden />{settings.email}</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="container-x relative border-t border-white/10 py-6 text-xs text-brand-300">
        <p className="flex gap-2"><Info className="size-4 shrink-0 text-amber-300" aria-hidden />{pick(locale, settings.disclaimer, settings.disclaimerHi) || t.footer.disclaimer}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {name}. {t.footer.rights}
            {settings.developerCredit && (
              <> · {t.footer.designed}{" "}
                {settings.developerUrl ? <a href={settings.developerUrl} className="font-semibold text-white hover:underline" rel="noopener" target="_blank">{settings.developerCredit}</a> : <span className="font-semibold text-white">{settings.developerCredit}</span>}
              </>
            )}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{t.common.lastUpdated}: {formatDate(lastUpdated, locale)}</span>
            <Link href="/privacy" className="hover:text-white">{t.footer.privacy}</Link>
            <Link href="/terms" className="hover:text-white">{t.footer.terms}</Link>
            <Link href="/grievance" className="hover:text-white">{t.footer.grievance}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export async function MobileActionBar() {
  const { t } = await getDict();
  const { settings } = await getPublicData();
  const dir = settings.latitude && settings.longitude
    ? `https://www.google.com/maps/dir/?api=1&destination=${settings.latitude},${settings.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;
  return (
    <nav aria-label="Quick actions" className="no-print fixed inset-x-3 bottom-3 z-30 grid grid-cols-3 gap-2 rounded-3xl border border-white/60 bg-white/85 p-2 shadow-2xl shadow-slate-900/15 backdrop-blur-xl lg:hidden">
      <a href={`tel:+${phoneDigits(settings.phone)}`} className="flex flex-col items-center gap-0.5 rounded-2xl bg-brand-600 py-2 text-xs font-semibold text-white"><Phone className="size-5" aria-hidden />{t.common.call}</a>
      <a href={whatsappLink(settings.whatsapp || settings.phone, "Hello")} target="_blank" rel="noopener" className="flex flex-col items-center gap-0.5 rounded-2xl bg-[#25D366] py-2 text-xs font-semibold text-white"><MessageCircle className="size-5" aria-hidden />{t.common.whatsapp}</a>
      <a href={dir} target="_blank" rel="noopener" className="flex flex-col items-center gap-0.5 rounded-2xl bg-slate-100 py-2 text-xs font-semibold text-slate-800"><MapPin className="size-5" aria-hidden />{t.common.directions}</a>
    </nav>
  );
}

export function PageHero({ crumb, title, subtitle, homeLabel }: { crumb: string; title: string; subtitle?: string; homeLabel: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
      <div className="pointer-events-none absolute -top-24 -left-20 size-80 rounded-full bg-white/10 blur-3xl animate-float" aria-hidden />
      <div className="pointer-events-none absolute -right-16 -bottom-32 size-96 rounded-full bg-emerald-300/20 blur-3xl animate-float [animation-delay:-6s]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:22px_22px] opacity-40" aria-hidden />
      <div className="container-x relative py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-brand-100">
          <Link href="/" className="underline-offset-4 hover:underline">{homeLabel}</Link> <span aria-hidden>/</span> <span>{crumb}</span>
        </nav>
        <h1 className="mt-3 max-w-3xl text-3xl font-extrabold sm:text-4xl lg:text-5xl animate-fade-up">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-base text-brand-50/90 sm:text-lg animate-fade-up [animation-delay:80ms]">{subtitle}</p>}
      </div>
    </section>
  );
}

export function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> <span>{children}</span>
    </p>
  );
}
