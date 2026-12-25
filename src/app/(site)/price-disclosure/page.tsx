import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, Search } from "lucide-react";
import { getDict } from "@/i18n";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { medicineWhere } from "@/lib/medicines";
import { formatDateTime, formatINR } from "@/lib/format";
import { InfoNote, PageHero } from "@/components/site/SiteChrome";

export const metadata: Metadata = { title: "Medicine Price Disclosure", alternates: { canonical: "/price-disclosure" } };

export default async function PricePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const settings = await getSettings();
  if (settings.mode !== "HOSPITAL") notFound();
  const { q = "" } = await searchParams;
  const { t, locale } = await getDict();
  const rows = await prisma.medicine.findMany({ where: medicineWhere({ q }, settings.limitedStockAt), orderBy: { name: "asc" }, take: 1000 });
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.nav.prices} title={t.prices.title} subtitle={t.prices.subtitle} />
      <div className="container-x relative z-10 -mt-8 space-y-5">
        <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <form method="get" role="search" className="flex flex-1 gap-2">
            <label htmlFor="pq" className="sr-only">{t.medicines.searchLabel}</label>
            <input id="pq" name="q" defaultValue={q} placeholder={t.medicines.placeholder} className="input" />
            <button className="btn-primary"><Search className="size-4" aria-hidden /><span className="sr-only sm:not-sr-only">{t.common.search}</span></button>
          </form>
          <a href="/price-disclosure/csv" className="btn-light"><Download className="size-4" aria-hidden />{t.prices.download}</a>
        </div>
        <InfoNote>{t.prices.note} {t.home.stockUpdated}: {formatDateTime(settings.stockUpdatedAt, locale)}.</InfoNote>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">{t.prices.title}</caption>
            <thead className="sticky top-0 bg-brand-50 text-left text-xs font-bold text-brand-900 uppercase">
              <tr>
                <th scope="col" className="p-3">{t.prices.manufacturer}</th>
                <th scope="col" className="p-3">{t.prices.brand}</th>
                <th scope="col" className="p-3">{t.prices.generic}</th>
                <th scope="col" className="p-3">{t.prices.form}</th>
                <th scope="col" className="p-3 text-right">{t.prices.ptr}</th>
                <th scope="col" className="p-3 text-right">{t.prices.ptc}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-600">{m.manufacturer ?? "—"}</td>
                  <td className="p-3 font-semibold text-slate-900">{m.name}</td>
                  <td className="p-3 text-slate-700">{m.genericName ?? "—"}</td>
                  <td className="p-3 text-slate-600">{[m.formulation, m.strength, m.packSize].filter(Boolean).join(" · ") || "—"}</td>
                  <td className="p-3 text-right font-semibold">{formatINR(m.ptr)}</td>
                  <td className="p-3 text-right font-semibold">{formatINR(m.ptc ?? m.mrp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-8 text-center text-slate-500">{t.medicines.none}</p>}
        </div>
      </div>
    </>
  );
}
