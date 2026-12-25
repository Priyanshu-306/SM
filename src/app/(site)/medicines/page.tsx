import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, ChevronLeft, ChevronRight, History, MessageCircle, PackageCheck, Search, ShoppingBag } from "lucide-react";
import { getDict } from "@/i18n";
import { getPublicData } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { alternativesFor, categories, searchMedicines } from "@/lib/medicines";
import { availabilityOf } from "@/lib/availability";
import { formatDateTime, formatINR, whatsappLink } from "@/lib/format";
import { InfoNote, PageHero } from "@/components/site/SiteChrome";
import { RequestDialog } from "@/components/site/RequestDialog";

export const metadata: Metadata = { title: "Medicines Available", alternates: { canonical: "/medicines" } };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function MedicinesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 80);
  const avail = one(sp.avail);
  const cat = one(sp.cat);
  const sort = one(sp.sort);
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const { t, locale } = await getDict();
  const { settings } = await getPublicData();
  const [{ items, total, all, pages }, cats] = await Promise.all([
    searchMedicines({ q, avail, cat, sort, page }, settings.limitedStockAt),
    categories(),
  ]);
  if (q && page === 1) {
    await prisma.searchLog.create({ data: { query: q.toLowerCase(), resultCount: total } }).catch(() => {});
  }
  const alts = await alternativesFor(items.filter((i) => i.quantity <= settings.limitedStockAt).map((i) => ({ id: i.id, genericName: i.genericName })));
  const showPrice = settings.priceDisplay !== "NONE";
  const showPtr = settings.priceDisplay === "MRP_PTR";
  const wa = settings.whatsapp || settings.phone;
  const dlgLabels = { name: t.common.name, phone: t.common.phone, message: t.common.message, submit: t.common.submit, sending: t.common.sending, thanks: t.medicines.thanks, close: t.common.close };

  const qs = (over: Record<string, string | number>) => {
    const p = new URLSearchParams();
    const merged = { q, avail, cat, sort, page, ...over };
    Object.entries(merged).forEach(([k, v]) => { if (v && !(k === "page" && Number(v) === 1)) p.set(k, String(v)); });
    const s = p.toString();
    return s ? `/medicines?${s}` : "/medicines";
  };

  return (
    <>
      <PageHero homeLabel={t.common.home} crumb={t.nav.medicines} title={t.medicines.title} subtitle={`${t.medicines.subtitle} ${formatDateTime(settings.stockUpdatedAt, locale)}.`} />
      <div className="container-x relative z-10 -mt-8 space-y-6">
        <form method="get" role="search" className="card grid grid-cols-2 gap-3 p-4 sm:p-5 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-end">
          <div className="col-span-2 md:col-span-1">
            <label className="label" htmlFor="q">{t.medicines.searchLabel}</label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input id="q" name="q" defaultValue={q} placeholder={t.medicines.placeholder} className="input pl-10" autoComplete="off" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="avail">{t.medicines.availability}</label>
            <select id="avail" name="avail" defaultValue={avail} className="input">
              <option value="">{t.medicines.all}</option>
              <option value="available">{t.medicines.inStock} + {t.medicines.limited}</option>
              <option value="in">{t.medicines.inStock}</option>
              <option value="limited">{t.medicines.limited}</option>
              <option value="out">{t.medicines.out}</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="cat">{t.medicines.category}</label>
            <select id="cat" name="cat" defaultValue={cat} className="input">
              <option value="">{t.medicines.allCategories}</option>
              {cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="sort">{t.medicines.sort}</label>
            <select id="sort" name="sort" defaultValue={sort} className="input">
              <option value="">{t.medicines.nameAz}</option>
              <option value="za">{t.medicines.nameZa}</option>
              {showPrice && <option value="price_asc">{t.medicines.priceLow}</option>}
              {showPrice && <option value="price_desc">{t.medicines.priceHigh}</option>}
            </select>
          </div>
          <button className="btn-primary h-[42px] self-end"><Search className="size-4" aria-hidden />{t.common.search}</button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-600" aria-live="polite">{total} {t.medicines.of} {all} {t.medicines.results}</p>
          <Link href="/medicines/history" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"><History className="size-4" aria-hidden />{t.medicines.history}</Link>
        </div>

        <InfoNote>
          {t.medicines.notice} <a href={`tel:${settings.phone}`} className="font-semibold underline">{settings.phone}</a>. {t.medicines.rxNotice}
        </InfoNote>

        {items.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-semibold text-slate-700">{t.medicines.none}</p>
            <p className="mt-1 text-sm text-slate-500">{t.medicines.tellUs}</p>
            <a href={whatsappLink(wa, `Hello, do you have "${q}"?`)} target="_blank" rel="noopener" className="btn-wa mt-5"><MessageCircle className="size-4" aria-hidden />{t.medicines.ask}</a>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => {
              const a = availabilityOf(m.quantity, settings.limitedStockAt);
              const chip = a === "IN_STOCK" ? ["bg-emerald-50 text-emerald-700 ring-emerald-200", t.medicines.inStock] : a === "LIMITED" ? ["bg-amber-50 text-amber-800 ring-amber-200", t.medicines.limited] : ["bg-rose-50 text-rose-700 ring-rose-200", t.medicines.out];
              const alt = alts.get(m.id) ?? [];
              return (
                <li key={m.id} className="card flex flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-[15px] leading-snug font-bold break-words text-slate-900">{m.name}</h2>
                      {m.genericName && <p className="mt-0.5 text-xs text-slate-500">{m.genericName}{m.strength ? ` · ${m.strength}` : ""}</p>}
                    </div>
                    <span className={`chip shrink-0 ring-1 ${chip[0]}`}>{chip[1]}</span>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div><dt className="text-xs text-slate-500">{t.medicines.quantity}</dt><dd className="font-semibold">{m.quantity}</dd></div>
                    {showPrice && <div><dt className="text-xs text-slate-500">{t.medicines.mrp}</dt><dd className="font-semibold">{formatINR(m.mrp)}</dd></div>}
                    {showPtr && <div><dt className="text-xs text-slate-500">{t.medicines.ptr}</dt><dd className="font-semibold">{formatINR(m.ptr)}</dd></div>}
                    {m.packSize && <div><dt className="text-xs text-slate-500">{t.medicines.pack}</dt><dd className="font-semibold">{m.packSize}</dd></div>}
                    {m.manufacturer && <div className="col-span-2"><dt className="text-xs text-slate-500">{t.medicines.manufacturer}</dt><dd className="truncate font-medium text-slate-700">{m.manufacturer}</dd></div>}
                  </dl>
                  {m.rxRequired && <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-lg bg-violet-50 px-2 py-1 text-xs font-semibold text-violet-700">℞ {t.medicines.rxFull}</p>}
                  {alt.length > 0 && (
                    <details className="mt-3 rounded-2xl bg-slate-50 p-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-brand-700">{t.medicines.alternatives} ({alt.length})</summary>
                      <ul className="mt-2 space-y-1">
                        {alt.map((x) => <li key={x.id} className="flex justify-between gap-2"><span className="truncate">{x.name}</span>{showPrice && <span className="shrink-0 font-semibold">{formatINR(x.mrp)}</span>}</li>)}
                      </ul>
                    </details>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <a href={whatsappLink(wa, `Hello, is "${m.name}" available?`)} target="_blank" rel="noopener" className="btn-wa flex-1 px-3 py-2 text-xs"><MessageCircle className="size-4" aria-hidden />{t.medicines.ask}</a>
                    {a === "OUT" ? (
                      <RequestDialog kind="NOTIFY" medicineId={m.id} medicineName={m.name} triggerClass="btn-light flex-1 px-3 py-2 text-xs" trigger={<><BellRing className="size-4" aria-hidden />{t.medicines.notify}</>} labels={{ ...dlgLabels, title: t.medicines.notifyTitle, note: t.medicines.notifyNote }} />
                    ) : (
                      <RequestDialog kind="RESERVE" medicineId={m.id} medicineName={m.name} triggerClass="btn-light flex-1 px-3 py-2 text-xs" trigger={<><ShoppingBag className="size-4" aria-hidden />{t.medicines.reserve}</>} labels={{ ...dlgLabels, title: t.medicines.reserveTitle, note: t.medicines.reserveNote }} />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {pages > 1 && (
          <nav aria-label="Pagination" className="flex items-center justify-center gap-1">
            {page > 1 && <Link href={qs({ page: page - 1 })} className="btn-light px-3"><ChevronLeft className="size-4" aria-hidden /><span className="sr-only sm:not-sr-only">{t.medicines.prev}</span></Link>}
            {Array.from({ length: pages }, (_, i) => i + 1)
              .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
              .map((n, i, arr) => (
                <span key={n} className="flex items-center">
                  {i > 0 && arr[i - 1] !== n - 1 && <span className="px-1 text-slate-400">…</span>}
                  <Link href={qs({ page: n })} aria-current={n === page ? "page" : undefined} className={`grid size-10 place-items-center rounded-full text-sm font-semibold ${n === page ? "bg-brand-600 text-white" : "text-slate-700 hover:bg-white"}`}>{n}</Link>
                </span>
              ))}
            {page < pages && <Link href={qs({ page: page + 1 })} className="btn-light px-3"><span className="sr-only sm:not-sr-only">{t.medicines.next}</span><ChevronRight className="size-4" aria-hidden /></Link>}
          </nav>
        )}

        <p className="flex items-center justify-center gap-2 text-xs text-slate-500"><PackageCheck className="size-4" aria-hidden />{t.home.stockUpdated}: {formatDateTime(settings.stockUpdatedAt, locale)}</p>
      </div>
    </>
  );
}
