import { notFound } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminHeader, Field, Flash, Section, SubmitButton, TextArea, dateInput } from "@/components/admin/ui";
import { deleteLicense, saveLicense } from "../../../_actions/licenses";

const TYPES = ["Drugs & Cosmetics License (Form 20)", "Drugs & Cosmetics License (Form 21)", "Drugs & Cosmetics License (Form 20B)", "Drugs & Cosmetics License (Form 21B)", "Drugs & Cosmetics License (Form 20C)", "Drugs & Cosmetics License (Form 20F)", "Drugs & Cosmetics License (Form 20G)"];

export default async function EditLicense({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireRole("PHARMACIST");
  const { id } = await params;
  const sp = await searchParams;
  const l = id === "new" ? null : await prisma.license.findUnique({ where: { id } });
  if (id !== "new" && !l) notFound();
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <AdminHeader title={l ? `Edit licence ${l.number}` : "Add licence"} desc="Copy the details exactly from the licence certificate." />
      <Flash sp={sp} />
      <form action={saveLicense} className="space-y-6">
        {l && <input type="hidden" name="id" value={l.id} />}
        <Section title="Licence details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Licence number" name="number" defaultValue={l?.number} required />
            <div>
              <label className="label" htmlFor="type">Licence type <span className="text-rose-500">*</span></label>
              <input id="type" name="type" list="types" defaultValue={l?.type ?? TYPES[0]} required className="input" />
              <datalist id="types">{TYPES.map((t) => <option key={t} value={t} />)}</datalist>
            </div>
            <Field label="Licence holder name" name="holderName" defaultValue={l?.holderName} required />
            <Field label="Display order" name="sortOrder" type="number" defaultValue={l?.sortOrder ?? 0} />
            <TextArea label="Address of licensed premises" name="premisesAddress" defaultValue={l?.premisesAddress ?? s.address} required className="sm:col-span-2" />
            <TextArea label="Issuing authority" name="issuingAuthority" defaultValue={l?.issuingAuthority ?? "Food Safety and Drug Administration, Uttar Pradesh"} required className="sm:col-span-2" />
            <Field label="Issue date" name="issueDate" type="date" defaultValue={dateInput(l?.issueDate)} />
            <Field label="Expiry / valid until" name="expiryDate" type="date" defaultValue={dateInput(l?.expiryDate)} />
            <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" name="isPrimary" defaultChecked={l?.isPrimary ?? false} /> Primary licence (shown on the home page and footer)</label>
          </div>
        </Section>
        <div className="flex flex-wrap justify-between gap-3">
          <Link href="/admin/licenses" className="btn-light">Cancel</Link>
          <SubmitButton>Save licence</SubmitButton>
        </div>
      </form>
      {l && (
        <form action={deleteLicense} className="mt-10 border-t border-slate-200 pt-6">
          <input type="hidden" name="id" value={l.id} />
          <SubmitButton className="btn text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" confirm="Remove this licence from the website?" pendingText="Removing…">Remove licence</SubmitButton>
        </form>
      )}
    </>
  );
}
