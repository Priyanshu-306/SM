import { getPublicData } from "@/lib/settings";
import { DAYS, parseHours } from "@/lib/hours";

const DAY_NAMES: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

export async function JsonLd() {
  const { settings, primary } = await getPublicData();
  const hours = parseHours(settings.openingHours);
  const data = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: settings.pharmacyName,
    url: settings.siteUrl ?? undefined,
    telephone: settings.phone,
    email: settings.email ?? undefined,
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressLocality: settings.city ?? undefined, addressRegion: settings.state, postalCode: settings.pincode ?? undefined, addressCountry: "IN" },
    geo: settings.latitude && settings.longitude ? { "@type": "GeoCoordinates", latitude: settings.latitude, longitude: settings.longitude } : undefined,
    openingHoursSpecification: DAYS.flatMap((d) => (hours[d] ?? []).map((s) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAY_NAMES[d], opens: s.open, closes: s.close }))),
    identifier: primary ? { "@type": "PropertyValue", propertyID: "Drug License", value: primary.number } : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
