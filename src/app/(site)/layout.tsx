import type { Metadata } from "next";
import { getPublicData } from "@/lib/settings";
import { getDict, pick } from "@/i18n";
import { MobileActionBar, SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { JsonLd } from "@/components/site/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, primary } = await getPublicData();
  const { locale } = await getDict();
  const name = pick(locale, settings.pharmacyName, settings.pharmacyNameHi);
  const desc = `${name} – licensed pharmacy${settings.city ? " in " + settings.city : ""}. Drug license ${primary?.number ?? ""}, registered pharmacists, weekly medicine stock list and contact details.`;
  return {
    metadataBase: settings.siteUrl ? new URL(settings.siteUrl) : undefined,
    title: { default: `${name}${settings.city ? " – " + settings.city : ""}`, template: `%s | ${name}` },
    description: desc,
    openGraph: { title: name, description: desc, type: "website", siteName: name, locale: locale === "hi" ? "hi_IN" : "en_IN" },
    alternates: { canonical: "/" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getPublicData();
  return (
    <div style={{ ["--brand" as string]: settings.themeColor }} className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <MobileActionBar />
      <JsonLd />
    </div>
  );
}
