import { notFound } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mediaUrl } from "@/lib/settings";
import { AdminHeader, Field, Flash, Section, SubmitButton, dateInput } from "@/components/admin/ui";
import { deletePharmacist, savePharmacist } from "../../../_actions/pharmacists";

export default async function EditPharmacist({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireRole("PHARMACIST");
  const { id } = await params;
  const sp = await searchParams;
  const p = id === "new" ? null : await prisma.pharmacist.findUnique({ where: { id } });
  if (id !== "new" && !p) notFound();
  return (
    <>
      <AdminHeader title={p ? `Edit ${p.name}` : "Add pharmacist"} desc="When a pharmacist leaves, set the 'appointed until' date or untick Active. They disappear from the public page automatically." />
      <Flash sp={sp} />
      <form action={savePharmacist} className="space-y-6">
        {p && <input type="hidden" name="id" value={p.id} />}
        <Section title="Pharmacist">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name (with Mr./Ms.)" name="name" defaultValue={p?.name} required />
            <Field label="Qualification" name="qualification" defaultValue={p?.qualification} placeholder="B. Pharm / D. Pharm" />
            <Field label="Registration number" name="registrationNumber" defaultValue={p?.registrationNumber} required />
            <Field label="Registration authority" name="registrationAuthority" defaultValue={p?.registrationAuthority ?? "Uttar Pradesh Pharmacy Council"} />
            <Field label="Appointed from" name="appointedFrom" type="date" defaultValue={dateInput(p?.appointedFrom)} />
            <Field label="Appointed until (leave empty if current)" name="appointedTo" type="date" defaultValue={dateInput(p?.appointedTo)} />
            <Field label="Display order" name="sortOrder" type="number" defaultValue={p?.sortOrder ?? 0} />
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" name="isActive" defaultChecked={p?.isActive ?? true} /> Currently appointed (show on website)</label>
          </div>
        </Section>
        <Section title="Photograph" desc="Required disclosure. Clear, front-facing photo. JPG/PNG/WebP, max 2 MB.">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p?.photoMediaId && <img src={mediaUrl(p.photoMediaId)!} alt="Current photo" className="size-24 rounded-2xl object-cover ring-1 ring-slate-200" />}
            <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" capture="user" className="text-sm" />
          </div>
        </Section>
        <div className="flex flex-wrap justify-between gap-3">
          <Link href="/admin/pharmacists" className="btn-light">Cancel</Link>
          <SubmitButton>Save pharmacist</SubmitButton>
        </div>
      </form>
      {p && (
        <form action={deletePharmacist} className="mt-10 border-t border-slate-200 pt-6">
          <input type="hidden" name="id" value={p.id} />
          <SubmitButton className="btn text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" confirm="Delete this pharmacist permanently? (To keep history, untick Active instead.)" pendingText="Deleting…">Delete pharmacist</SubmitButton>
        </form>
      )}
    </>
  );
}
