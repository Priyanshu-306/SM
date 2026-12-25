import type { Metadata } from "next";
import { getDict } from "@/i18n";
import { getSettings } from "@/lib/settings";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function Privacy() {
  const { t } = await getDict();
  const s = await getSettings();
  return (
    <PolicyPage title={t.footer.privacy} home={t.common.home}>
      <p>This website is operated by <strong>{s.pharmacyName}</strong> to publish pharmacy license, pharmacist and medicine stock information, as required for public disclosure.</p>
      <h2>What we collect</h2>
      <ul>
        <li>When you use the reserve, notify-me or contact forms, we collect only your <strong>name, mobile number</strong> and optional message, so we can contact you about your request.</li>
        <li>We record medicine search terms <strong>without</strong> any personal identifier, to understand which medicines people are looking for.</li>
        <li>We do not collect prescriptions, medical history, payment details or create customer accounts on this website.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Your details are used only to respond to your request and are not sold or shared with third parties. Requests are deleted once they are no longer needed.</p>
      <h2>Your rights</h2>
      <p>Under the Digital Personal Data Protection Act, 2023, you may ask us to access, correct or delete your data. Contact {s.grievanceOfficer ?? "the pharmacy"} at {s.grievanceEmail ?? s.email ?? s.phone}.</p>
    </PolicyPage>
  );
}
