import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { FIELDS } from "@/lib/import";
import { formatDateTime } from "@/lib/format";
import { AdminHeader } from "@/components/admin/ui";
import { ImportWizard } from "./ImportWizard";

export const metadata = { title: "Import & publish stock" };

export default async function ImportPage() {
  await requireRole("PHARMACIST");
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <AdminHeader title="Import & publish weekly stock" desc={`Upload the stock report from your billing software (Marg, GoFrugal, Busy, Tally or any Excel/CSV), or pull it from your Google Sheet. Last published: ${formatDateTime(s.stockUpdatedAt)}.`} />
      <ImportWizard
        fields={FIELDS.map((f) => ({ key: f.key, label: f.label, required: "required" in f && !!f.required }))}
        hospital={s.mode === "HOSPITAL"}
        hasSheet={!!s.googleSheetCsvUrl}
      />
    </>
  );
}
