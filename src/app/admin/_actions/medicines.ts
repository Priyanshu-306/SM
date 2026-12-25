"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { MedicineRow } from "@/lib/import";
import { errMsg, numOrNull, str } from "./helpers";

export async function saveMedicine(f: FormData) {
  const user = await requireRole("STAFF");
  const id = str(f, "id");
  try {
    const parsed = MedicineRow.safeParse({
      name: str(f, "name") ?? "", genericName: str(f, "genericName"), manufacturer: str(f, "manufacturer"), formulation: str(f, "formulation"),
      strength: str(f, "strength"), packSize: str(f, "packSize"), category: str(f, "category"),
      quantity: numOrNull(f, "quantity") ?? 0, mrp: numOrNull(f, "mrp"), ptr: numOrNull(f, "ptr"), ptc: numOrNull(f, "ptc"),
      rxRequired: f.get("rxRequired") === "on",
    });
    if (!parsed.success) throw new Error(parsed.error.issues[0].message);
    const data = { ...parsed.data, isActive: f.get("isActive") === "on" };
    if (id) {
      const before = await prisma.medicine.findUniqueOrThrow({ where: { id } });
      const after = await prisma.medicine.update({ where: { id }, data });
      await audit(user, "update", "Medicine", { entityId: id, summary: `${data.name} updated`, before, after });
    } else {
      const after = await prisma.medicine.create({ data });
      await audit(user, "create", "Medicine", { entityId: after.id, summary: `${data.name} added`, after });
    }
  } catch (e) {
    redirect(`/admin/medicines/${id ?? "new"}?error=${encodeURIComponent(errMsg(e))}`);
  }
  revalidatePath("/medicines");
  redirect("/admin/medicines?saved=Saved.+Remember+to+publish+the+stock+list+so+the+public+date+updates.");
}

export async function deleteMedicine(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const id = String(f.get("id"));
  const before = await prisma.medicine.delete({ where: { id } });
  await audit(user, "delete", "Medicine", { entityId: id, summary: `${before.name} deleted`, before });
  revalidatePath("/medicines");
  redirect("/admin/medicines?saved=Medicine+deleted");
}

/** Quick inline stock update from the medicines table. */
export async function updateQuantity(f: FormData) {
  const user = await requireRole("STAFF");
  const id = String(f.get("id"));
  const q = Math.max(0, Math.round(Number(f.get("quantity")) || 0));
  const before = await prisma.medicine.findUniqueOrThrow({ where: { id }, select: { name: true, quantity: true } });
  await prisma.medicine.update({ where: { id }, data: { quantity: q } });
  await audit(user, "update", "Medicine", { entityId: id, summary: `${before.name}: quantity ${before.quantity} → ${q}` });
  revalidatePath("/admin/medicines");
}
