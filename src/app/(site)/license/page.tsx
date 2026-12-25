import type { Metadata } from "next";
import { getDict, pick } from "@/i18n";
import { getPublicData } from "@/lib/settings";
import { InfoNote, PageHero } from "@/components/site/SiteChrome";
import { LicenseCard } from "@/components/site/Cards";

export const metadata: Metadata = { title: "License Details", alternates: { canonical: "/license" } };

export default async function LicensePage() {
  const { t, locale } = await getDict();
  const { settings, licenses } = await getPublicData();
  const name = pick(locale, settings.pharmacyName, settings.pharmacyNameHi);
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.nav.license} title={t.license.title} subtitle={t.license.subtitle} />
      <div className="container-x relative z-10 -mt-8 space-y-6 pb-4">
        {licenses.length === 0 && <div className="card p-8 text-center text-slate-500">{t.license.none}</div>}
        <div className="grid gap-6 lg:grid-cols-2">
          {licenses.map((l) => <LicenseCard key={l.id} l={l} pharmacyName={name} t={t} locale={locale} />)}
        </div>
        <InfoNote>{t.license.verify}</InfoNote>
      </div>
    </>
  );
}
