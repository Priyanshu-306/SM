"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { dateOrNull, errMsg, numOrNull, str } from "./helpers";

export async function saveLicense(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const id = str(f, "id");
  try {
    const number = str(f, "number"), type = str(f, "type"), holderName = str(f, "holderName"), premisesAddress = str(f, "premisesAddress"), issuingAuthority = str(f, "issuingAuthority");
    if (!number || !type || !holderName || !premisesAddress || !issuingAuthority) throw new Error("Please fill all required fields.");
    const data = { number, type, holderName, premisesAddress, issuingAuthority, issueDate: dateOrNull(f, "issueDate"), expiryDate: dateOrNull(f, "expiryDate"), isPrimary: f.get("isPrimary") === "on", sortOrder: numOrNull(f, "sortOrder") ?? 0 };
    if (data.isPrimary) await prisma.license.updateMany({ where: { isPrimary: true, ...(id ? { id: { not: id } } : {}) }, data: { isPrimary: false } });
    if (id) {
      const before = await prisma.license.findUniqueOrThrow({ where: { id } });
      const after = await prisma.license.update({ where: { id }, data });
      await audit(user, "update", "License", { entityId: id, summary: `Licence ${number} updated`, before, after });
    } else {
      const after = await prisma.license.create({ data });
      await audit(user, "create", "License", { entityId: after.id, summary: `Licence ${number} added`, after });
    }
  } catch (e) {
    redirect(`/admin/licenses/${id ?? "new"}?error=${encodeURIComponent(errMsg(e))}`);
  }
  revalidatePath("/", "layout");
  redirect("/admin/licenses?saved=1");
}

export async function deleteLicense(f: FormData) {
  const user = await requireRole("PHARMACIST");
  const id = String(f.get("id"));
  const before = await prisma.license.delete({ where: { id } });
  await audit(user, "delete", "License", { entityId: id, summary: `Licence ${before.number} removed`, before });
  revalidatePath("/", "layout");
  redirect("/admin/licenses?saved=Licence+removed");
}
