import type { Metadata } from "next";
import { getDict } from "@/i18n";
import { getSettings } from "@/lib/settings";
import { PolicyPage } from "@/components/site/PolicyPage";

export const metadata: Metadata = { title: "Grievance Redressal" };

export default async function Grievance() {
  const { t } = await getDict();
  const s = await getSettings();
  return (
    <PolicyPage title={t.footer.grievance} home={t.common.home}>
      <p>If you have a complaint about information on this website or about our service, please contact our grievance officer. We aim to acknowledge complaints within 48 hours.</p>
      <ul>
        <li><strong>Grievance officer:</strong> {s.grievanceOfficer ?? "—"}</li>
        <li><strong>Phone:</strong> {s.grievancePhone ?? s.phone}</li>
        <li><strong>Email:</strong> {s.grievanceEmail ?? s.email ?? "—"}</li>
        <li><strong>Address:</strong> {s.address}</li>
      </ul>
      <p>You may also contact the Food Safety and Drug Administration, Uttar Pradesh, or the issuing authority listed on our License Details page.</p>
    </PolicyPage>
  );
}
