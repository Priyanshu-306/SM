"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { LOCALE_COOKIE } from "@/i18n";

export async function setLocale(formData: FormData) {
  const v = formData.get("locale") === "hi" ? "hi" : "en";
  (await cookies()).set(LOCALE_COOKIE, v, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

const RequestSchema = z.object({
  kind: z.enum(["ENQUIRY", "RESERVE", "NOTIFY", "CONTACT"]),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^(\+?91[\s-]?)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  message: z.string().trim().max(500).optional(),
  medicineId: z.string().max(40).optional(),
  website: z.string().max(0).optional(), // honeypot – must stay empty
});

export type RequestState = { ok: boolean; error?: string };

export async function submitCustomerRequest(_prev: RequestState, formData: FormData): Promise<RequestState> {
  const parsed = RequestSchema.safeParse({
    kind: formData.get("kind"),
    name: formData.get("name"),
    phone: formData.get("phone"),
    message: formData.get("message") || undefined,
    medicineId: formData.get("medicineId") || undefined,
    website: formData.get("website") || undefined,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  const phone = d.phone.replace(/\D/g, "").slice(-10);

  // Basic abuse guard: max 5 requests per phone per hour.
  const recent = await prisma.customerRequest.count({ where: { phone, createdAt: { gt: new Date(Date.now() - 3_600_000) } } });
  if (recent >= 5) return { ok: false, error: "Too many requests. Please call the pharmacy." };

  let medicineName: string | undefined;
  if (d.medicineId) {
    const m = await prisma.medicine.findUnique({ where: { id: d.medicineId }, select: { name: true } });
    medicineName = m?.name;
  }
  await prisma.customerRequest.create({
    data: { kind: d.kind, name: d.name, phone, message: d.message, medicineId: medicineName ? d.medicineId : undefined, medicineName },
  });
  return { ok: true };
}
