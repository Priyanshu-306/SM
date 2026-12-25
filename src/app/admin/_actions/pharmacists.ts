"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { dateOrNull, deleteMedia, errMsg, numOrNull, saveUpload, str } from "./helpers";

export async function savePharmacist(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const id = str(f, "id");
  try {
    const name = str(f, "name"), registrationNumber = str(f, "registrationNumber");
    if (!name || !registrationNumber) throw new Error("Name and registration number are required.");
    const before = id ? await prisma.pharmacist.findUniqueOrThrow({ where: { id } }) : null;
    let photoMediaId = before?.photoMediaId ?? null;
    const uploaded = await saveUpload(f.get("photo"));
    if (uploaded) { await deleteMedia(photoMediaId); photoMediaId = uploaded; }
    const appointedTo = dateOrNull(f, "appointedTo");
    const data = {
      name, registrationNumber,
      qualification: str(f, "qualification"),
      registrationAuthority: str(f, "registrationAuthority") ?? "Uttar Pradesh Pharmacy Council",
      appointedFrom: dateOrNull(f, "appointedFrom"), appointedTo,
      isActive: f.get("isActive") === "on" && !(appointedTo && appointedTo < new Date()),
      sortOrder: numOrNull(f, "sortOrder") ?? 0,
      photoMediaId,
    };
    if (id) {
      const after = await prisma.pharmacist.update({ where: { id }, data });
      await audit(user, "update", "Pharmacist", { entityId: id, summary: `Pharmacist ${name} updated${uploaded ? " (new photo)" : ""}`, before, after });
    } else {
      const after = await prisma.pharmacist.create({ data });
      await audit(user, "create", "Pharmacist", { entityId: after.id, summary: `Pharmacist ${name} added`, after });
    }
  } catch (e) {
    redirect(`/admin/pharmacists/${id ?? "new"}?error=${encodeURIComponent(errMsg(e))}`);
  }
  revalidatePath("/", "layout");
  redirect("/admin/pharmacists?saved=1");
}

export async function deletePharmacist(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const id = String(f.get("id"));
  const before = await prisma.pharmacist.delete({ where: { id } });
  await deleteMedia(before.photoMediaId);
  await audit(user, "delete", "Pharmacist", { entityId: id, summary: `Pharmacist ${before.name} removed`, before });
  revalidatePath("/", "layout");
  redirect("/admin/pharmacists?saved=Pharmacist+removed");
}
