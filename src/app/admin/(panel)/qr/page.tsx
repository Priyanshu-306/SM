import QRCode from "qrcode";
import { Printer } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mediaUrl } from "@/lib/settings";
import { AdminHeader } from "@/components/admin/ui";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "QR counter poster" };

export default async function QrPage({ searchParams }: { searchParams: Promise<{ size?: string }> }) {
  await requireRole("STAFF");
  const { size = "A4" } = await searchParams;
  const [s, primary, pharmacists] = await Promise.all([
    prisma.settings.findUniqueOrThrow({ where: { id: 1 } }),
    prisma.license.findFirst({ orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] }),
    prisma.pharmacist.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const url = s.siteUrl || "https://set-your-website-address.in";
  const svg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0b1f1c", light: "#ffffff" } });
  const a5 = size === "A5";
  return (
    <>
      <style>{`@media print { @page { size: ${a5 ? "A5" : "A4"} portrait; margin: 0 } body * { visibility: hidden } #poster, #poster * { visibility: visible } #poster { position: fixed; inset: 0; margin: 0 !important; box-shadow: none !important; border-radius: 0 !important; width: 100% !important; } }`}</style>
      <div className="no-print">
        <AdminHeader title="QR counter poster" desc="Print and display near the customer counter. The reported rule expects the website address / QR code to be shown at the pharmacy." actions={<PrintButton><Printer className="size-4" />Print / Save as PDF</PrintButton>} />
        {!s.siteUrl?.startsWith("https://") && <p className="mb-4 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">Set your live https:// website address in Pharmacy profile before printing.</p>}
        <div className="mb-4 flex gap-2 text-sm">
          <a href="?size=A4" className={`rounded-full px-3 py-1.5 font-semibold ${!a5 ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>A4</a>
          <a href="?size=A5" className={`rounded-full px-3 py-1.5 font-semibold ${a5 ? "bg-brand-600 text-white" : "bg-white ring-1 ring-slate-200"}`}>A5</a>
        </div>
      </div>
      <div id="poster" style={{ ["--brand" as string]: s.themeColor }} className="mx-auto flex aspect-[1/1.414] w-full max-w-[560px] flex-col overflow-hidden rounded-3xl bg-white text-center shadow-2xl ring-1 ring-slate-200">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-7 text-white">
          <div className="flex items-center justify-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {s.logoMediaId ? <img src={mediaUrl(s.logoMediaId)!} alt="" className="size-14 rounded-2xl bg-white object-contain p-1" /> : <span className="grid size-14 place-items-center rounded-2xl bg-white text-brand-700"><svg viewBox="0 0 24 24" className="size-8" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg></span>}
            <div className="text-left"><p className="font-display text-2xl leading-tight font-extrabold">{s.pharmacyName}</p>{s.pharmacyNameHi && <p className="text-lg font-semibold opacity-90">{s.pharmacyNameHi}</p>}</div>
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-8 py-6">
          <p className="font-display text-xl font-extrabold text-slate-900">Scan to view our licence, pharmacists &amp; medicine stock</p>
          <p className="mt-1 text-lg font-semibold text-slate-600">लाइसेंस, फार्मासिस्ट एवं दवा स्टॉक देखने के लिए स्कैन करें</p>
          <div data-testid="qr" className="mt-5 w-[58%] rounded-3xl border-4 border-brand-600 bg-white p-4" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="mt-4 rounded-full bg-brand-50 px-5 py-2 font-mono text-lg font-bold break-all text-brand-800">{url.replace(/^https?:\/\//, "")}</p>
        </div>
        <div className="border-t border-slate-200 bg-slate-50 px-8 py-5 text-left text-sm text-slate-700">
          {primary && <p><strong>Drug Licence No.:</strong> <span className="font-mono">{primary.number}</span> · <strong>Holder:</strong> {primary.holderName}</p>}
          {pharmacists.length > 0 && <p className="mt-1"><strong>Registered Pharmacist{pharmacists.length > 1 ? "s" : ""}:</strong> {pharmacists.map((p) => `${p.name} (${p.registrationNumber})`).join(", ")}</p>}
          <p className="mt-1"><strong>Phone:</strong> {s.phone}</p>
        </div>
      </div>
    </>
  );
}
