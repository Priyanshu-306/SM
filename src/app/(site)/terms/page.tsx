import type { Metadata } from "next";
import { getDict } from "@/i18n";
import { getSettings } from "@/lib/settings";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Terms of Use" };

export default async function Terms() {
  const { t } = await getDict();
  const s = await getSettings();
  return (
    <PolicyPage title={t.footer.terms} home={t.common.home}>
      <p>Information on this website is published by <strong>{s.pharmacyName}</strong> for transparency. It is maintained by the pharmacy and may be verified with the pharmacy or the relevant licensing authority.</p>
      <h2>No online sale</h2>
      <p>This website does not sell medicines online. Reservation and enquiry requests are not orders; availability and price are confirmed by the pharmacy at the counter. Prescription medicines are dispensed only against a valid prescription from a registered medical practitioner.</p>
      <h2>Stock and prices</h2>
      <p>The medicine list is updated about once a week. Stock and prices may change between updates. Please call to confirm before visiting.</p>
      <h2>Not medical advice</h2>
      <p>Nothing on this website is medical advice. Consult a registered medical practitioner before taking any medicine.</p>
    </PolicyPage>
  );
}
