import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, FileSpreadsheet } from "lucide-react";
import { getDict } from "@/i18n";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { PageHero } from "@/components/site/SiteChrome";

export const metadata: Metadata = { title: "Stock Publication History" };

export default async function HistoryPage() {
  const { t, locale } = await getDict();
  const pubs = await prisma.stockPublication.findMany({ orderBy: { publishedAt: "desc" }, take: 104, select: { id: true, publishedAt: true, itemCount: true, source: true } });
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.medicines.history} title={t.history.title} subtitle={t.history.subtitle} />
      <div className="container-x relative z-10 -mt-8">
        <div className="card divide-y divide-slate-100">
          {pubs.length === 0 && <p className="p-8 text-center text-slate-500">{t.history.none}</p>}
          {pubs.map((p, i) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <span className={`grid size-11 place-items-center rounded-2xl ${i === 0 ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"}`}><CalendarDays className="size-5" aria-hidden /></span>
                <div>
                  <p className="font-bold text-slate-900">{t.history.published}: {formatDateTime(p.publishedAt, locale)}</p>
                  <p className="text-sm text-slate-500">{p.itemCount} {t.history.items}</p>
                </div>
              </div>
              <Link href={`/medicines/history/${p.id}`} className="btn-light"><FileSpreadsheet className="size-4" aria-hidden />{t.history.view}</Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
