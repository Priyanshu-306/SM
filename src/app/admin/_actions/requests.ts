"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";

export async function setRequestStatus(f: FormData) {
  const user = await requireRole("STAFF");
  const id = String(f.get("id"));
  const status = String(f.get("status"));
  if (!["NEW", "CONTACTED", "CLOSED"].includes(status)) return;
  const r = await prisma.customerRequest.update({ where: { id }, data: { status: status as "NEW" | "CONTACTED" | "CLOSED" } });
  await audit(user, "update", "CustomerRequest", { entityId: id, summary: `${r.kind} from ${r.name} → ${status}` });
  revalidatePath("/admin", "layout");
}

/** DPDP hygiene: remove closed requests older than 90 days. */
export async function purgeOldRequests() {
  const user = await requireRole("OWNER");
  const { count } = await prisma.customerRequest.deleteMany({ where: { status: "CLOSED", updatedAt: { lt: new Date(Date.now() - 90 * 86_400_000) } } });
  await audit(user, "delete", "CustomerRequest", { summary: `Purged ${count} closed requests older than 90 days` });
  revalidatePath("/admin/requests");
}
