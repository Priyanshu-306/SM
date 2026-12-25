import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DAYS, parseHours } from "@/lib/hours";
import { mediaUrl } from "@/lib/settings";
import { AdminHeader, Field, Flash, Section, SubmitButton, TextArea } from "@/components/admin/ui";
import { saveSettings } from "../../_actions/settings";

export const metadata = { title: "Pharmacy profile" };
const DAY_LABEL: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireRole("OWNER");
  const sp = await searchParams;
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  const hours = parseHours(s.openingHours);
  return (
    <>
      <AdminHeader title="Pharmacy profile" desc="Everything shown on the public website. Changes go live immediately." />
      <Flash sp={sp} />
      <form action={saveSettings} className="space-y-6">
        <Section title="Identity" desc="Firm name exactly as on the drug licence.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Pharmacy / firm name" name="pharmacyName" defaultValue={s.pharmacyName} required />
            <Field label="Name in Hindi (optional)" name="pharmacyNameHi" defaultValue={s.pharmacyNameHi} />
            <Field label="Tagline" name="tagline" defaultValue={s.tagline} />
            <Field label="Tagline in Hindi" name="taglineHi" defaultValue={s.taglineHi} />
            <div>
              <label className="label" htmlFor="logo">Logo (square JPG/PNG/WebP, max 2 MB)</label>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.logoMediaId && <img src={mediaUrl(s.logoMediaId)!} alt="Current logo" className="size-12 rounded-xl object-contain ring-1 ring-slate-200" />}
                <input id="logo" name="logo" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" />
              </div>
              {s.logoMediaId && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="removeLogo" /> Remove logo</label>}
            </div>
            <div>
              <label className="label" htmlFor="themeColor">Brand colour</label>
              <input id="themeColor" name="themeColor" type="color" defaultValue={s.themeColor} className="h-11 w-24 cursor-pointer rounded-xl border border-slate-300" />
            </div>
          </div>
        </Section>

        <Section title="Pharmacy type & price display" desc="Hospital pharmacies get the Manufacturer / Brand / Generic / PTR / PTC disclosure page.">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="mode">Pharmacy type</label>
              <select id="mode" name="mode" defaultValue={s.mode} className="input">
                <option value="RETAIL">Retail medical store</option>
                <option value="HOSPITAL">Hospital pharmacy</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="priceDisplay">Prices on medicine list</label>
              <select id="priceDisplay" name="priceDisplay" defaultValue={s.priceDisplay} className="input">
                <option value="NONE">Don&apos;t show prices</option>
                <option value="MRP">Show MRP</option>
                <option value="MRP_PTR">Show MRP + purchase rate (PTR)</option>
              </select>
            </div>
            <Field label='"Limited stock" when quantity ≤' name="limitedStockAt" type="number" min={0} defaultValue={s.limitedStockAt} />
          </div>
        </Section>

        <Section title="Contact & location">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone" name="phone" defaultValue={s.phone} required inputMode="tel" />
            <Field label="WhatsApp number" name="whatsapp" defaultValue={s.whatsapp} inputMode="tel" hint="10-digit mobile number. Customers' enquiries open a WhatsApp chat to this number." />
            <Field label="Email" name="email" type="email" defaultValue={s.email} />
            <Field label="City" name="city" defaultValue={s.city} />
            <TextArea label="Licensed premises address" name="address" defaultValue={s.address} required className="sm:col-span-2" />
            <TextArea label="Address in Hindi (optional)" name="addressHi" defaultValue={s.addressHi} className="sm:col-span-2" />
            <Field label="PIN code" name="pincode" defaultValue={s.pincode} />
            <Field label="Google Maps embed URL" name="mapEmbedUrl" defaultValue={s.mapEmbedUrl} hint="Google Maps → Share → Embed a map → copy the src link (starts with https://www.google.com/maps/embed)." />
            <Field label="Latitude" name="latitude" defaultValue={s.latitude} type="number" step="any" />
            <Field label="Longitude" name="longitude" defaultValue={s.longitude} type="number" step="any" />
          </div>
        </Section>

        <Section title="Opening hours" desc="Used for the 'Open now' badge. Add a second slot for a lunch break.">
          <div className="space-y-2">
            {DAYS.map((d) => {
              const slots = hours[d] ?? [];
              const closed = d in hours && slots.length === 0;
              return (
                <div key={d} className="grid grid-cols-2 items-center gap-2 rounded-2xl bg-slate-50 p-3 sm:grid-cols-[120px_1fr_1fr_1fr_1fr_auto]">
                  <span className="col-span-2 text-sm font-semibold sm:col-span-1">{DAY_LABEL[d]}</span>
                  <input aria-label={`${d} open`} type="time" name={`${d}_open1`} defaultValue={slots[0]?.open ?? ""} className="input py-2" />
                  <input aria-label={`${d} close`} type="time" name={`${d}_close1`} defaultValue={slots[0]?.close ?? ""} className="input py-2" />
                  <input aria-label={`${d} open 2`} type="time" name={`${d}_open2`} defaultValue={slots[1]?.open ?? ""} className="input py-2" />
                  <input aria-label={`${d} close 2`} type="time" name={`${d}_close2`} defaultValue={slots[1]?.close ?? ""} className="input py-2" />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`${d}_closed`} defaultChecked={closed} /> Closed</label>
                </div>
              );
            })}
          </div>
        </Section>

        <Section title="Website & stock source">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Live website address" name="siteUrl" defaultValue={s.siteUrl} placeholder="https://yourpharmacy.in" hint="Used for the counter QR code, sitemap and search engines." />
            <Field label="Google Sheet link (optional)" name="googleSheetCsvUrl" defaultValue={s.googleSheetCsvUrl} hint="In Google Sheets: File → Share → Publish to web → CSV → copy link." />
            <Field label="Alert emails" name="alertEmails" defaultValue={s.alertEmails} hint="Comma-separated. Weekly stock and licence-expiry reminders go here." className="sm:col-span-2" />
          </div>
        </Section>

        <Section title="Grievance officer & disclaimer">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Grievance officer name" name="grievanceOfficer" defaultValue={s.grievanceOfficer} />
            <Field label="Grievance phone" name="grievancePhone" defaultValue={s.grievancePhone} />
            <Field label="Grievance email" name="grievanceEmail" type="email" defaultValue={s.grievanceEmail} />
            <TextArea label="Custom footer disclaimer (optional)" name="disclaimer" defaultValue={s.disclaimer} className="sm:col-span-3" hint="Leave empty to use the standard disclaimer." />
            <TextArea label="Disclaimer in Hindi (optional)" name="disclaimerHi" defaultValue={s.disclaimerHi} className="sm:col-span-3" />
          </div>
        </Section>

        <Section title="Developer credit" desc='Shown in the footer as "Designed & Developed by …". Leave empty to hide.'>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Credit name" name="developerCredit" defaultValue={s.developerCredit} />
            <Field label="Credit link" name="developerUrl" defaultValue={s.developerUrl} placeholder="https://" />
          </div>
        </Section>

        <div className="sticky bottom-4 flex justify-end"><SubmitButton className="btn-primary shadow-xl">Save profile</SubmitButton></div>
      </form>
    </>
  );
}
