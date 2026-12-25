import type { Metadata } from "next";
import { getDict } from "@/i18n";
import { getPublicData } from "@/lib/settings";
import { InfoNote, PageHero } from "@/components/site/SiteChrome";
import { PharmacistCard } from "@/components/site/Cards";

export const metadata: Metadata = { title: "Registered Pharmacists", alternates: { canonical: "/pharmacists" } };

export default async function PharmacistsPage() {
  const { t, locale } = await getDict();
  const { pharmacists } = await getPublicData();
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.nav.pharmacists} title={t.pharmacists.title} subtitle={t.pharmacists.subtitle} />
      <div className="container-x relative z-10 -mt-8 space-y-6">
        {pharmacists.length === 0 && <div className="card p-8 text-center text-slate-500">{t.pharmacists.none}</div>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pharmacists.map((p) => <PharmacistCard key={p.id} p={p} t={t} locale={locale} />)}
        </div>
        <InfoNote>{t.pharmacists.verify}</InfoNote>
      </div>
    </>
  );
}
