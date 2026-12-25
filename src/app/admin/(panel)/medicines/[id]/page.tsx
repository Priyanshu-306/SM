import { notFound } from "next/navigation";
import Link from "next/link";
import { requireRole, can } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminHeader, Field, Flash, Section, SubmitButton } from "@/components/admin/ui";
import { deleteMedicine, saveMedicine } from "../../../_actions/medicines";

export default async function EditMedicine({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const user = await requireRole("STAFF");
  const { id } = await params;
  const sp = await searchParams;
  const m = id === "new" ? null : await prisma.medicine.findUnique({ where: { id } });
  if (id !== "new" && !m) notFound();
  const s = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  const n = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  return (
    <>
      <AdminHeader title={m ? `Edit ${m.name}` : "Add medicine"} />
      <Flash sp={sp} />
      <form action={saveMedicine} className="space-y-6">
        {m && <input type="hidden" name="id" value={m.id} />}
        <Section title="Medicine">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand / item name" name="name" defaultValue={m?.name} required />
            <Field label="Generic / salt" name="genericName" defaultValue={m?.genericName} required={s.mode === "HOSPITAL"} />
            <Field label="Manufacturer" name="manufacturer" defaultValue={m?.manufacturer} required={s.mode === "HOSPITAL"} />
            <Field label="Category" name="category" defaultValue={m?.category} placeholder="Tablets & Capsules" />
            <Field label="Formulation" name="formulation" defaultValue={m?.formulation} placeholder="Tablet, Syrup, Injection…" />
            <Field label="Strength" name="strength" defaultValue={m?.strength} placeholder="500mg" />
            <Field label="Pack size" name="packSize" defaultValue={m?.packSize} placeholder="1×10" />
            <Field label="Quantity in stock" name="quantity" type="number" min={0} defaultValue={m?.quantity ?? 0} required />
          </div>
        </Section>
        <Section title="Prices (₹)" desc="PTR = price to retailer (your purchase rate). PTC = price charged to consumer.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="MRP" name="mrp" type="number" step="0.01" min={0} defaultValue={n(m?.mrp)} />
            <Field label="PTR" name="ptr" type="number" step="0.01" min={0} defaultValue={n(m?.ptr)} required={s.mode === "HOSPITAL"} />
            <Field label="PTC" name="ptc" type="number" step="0.01" min={0} defaultValue={n(m?.ptc)} />
          </div>
          <div className="mt-4 flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="rxRequired" defaultChecked={m?.rxRequired ?? false} /> Prescription required (Schedule H / H1 / X)</label>
            <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isActive" defaultChecked={m?.isActive ?? true} /> Show on website</label>
          </div>
        </Section>
        <div className="flex justify-between gap-3"><Link href="/admin/medicines" className="btn-light">Cancel</Link><SubmitButton>Save medicine</SubmitButton></div>
      </form>
      {m && can(user, "PHARMACIST") && (
        <form action={deleteMedicine} className="mt-10 border-t border-slate-200 pt-6">
          <input type="hidden" name="id" value={m.id} />
          <SubmitButton className="btn text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" confirm="Delete this medicine permanently?" pendingText="Deleting…">Delete medicine</SubmitButton>
        </form>
      )}
    </>
  );
}
