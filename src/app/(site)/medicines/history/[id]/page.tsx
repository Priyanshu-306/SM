import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDict } from "@/i18n";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDateTime, formatINR } from "@/lib/format";
import { PageHero } from "@/components/site/SiteChrome";

type Row = { name: string; genericName?: string | null; quantity: number; mrp?: number | string | null };

export default async function SnapshotPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pub = await prisma.stockPublication.findUnique({ where: { id } });
  if (!pub) notFound();
  const { t, locale } = await getDict();
  const settings = await getSettings();
  const rows = (Array.isArray(pub.snapshot) ? pub.snapshot : []) as Row[];
  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.medicines.history} title={`${t.history.published}: ${formatDateTime(pub.publishedAt, locale)}`} subtitle={`${pub.itemCount} ${t.history.items}`} />
      <div className="container-x relative z-10 -mt-8 space-y-4">
        <Link href="/medicines/history" className="btn-light"><ArrowLeft className="size-4" aria-hidden />{t.common.back}</Link>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase">
              <tr><th className="p-3">#</th><th className="p-3">{t.prices.brand}</th><th className="p-3">{t.medicines.generic}</th><th className="p-3 text-right">{t.medicines.quantity}</th>{settings.priceDisplay !== "NONE" && <th className="p-3 text-right">{t.medicines.mrp}</th>}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r, i) => (
                <tr key={i}><td className="p-3 text-slate-400">{i + 1}</td><td className="p-3 font-semibold">{r.name}</td><td className="p-3 text-slate-600">{r.genericName ?? "—"}</td><td className="p-3 text-right">{r.quantity}</td>{settings.priceDisplay !== "NONE" && <td className="p-3 text-right">{formatINR(r.mrp)}</td>}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
