"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { errMsg } from "./helpers";

const NewUser = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["OWNER", "PHARMACIST", "STAFF"]),
});

export async function createUser(f: FormData) {
  const user = await requireRole("OWNER");
  try {
    const d = NewUser.parse(Object.fromEntries(f));
    if (await prisma.user.findUnique({ where: { email: d.email } })) throw new Error("A user with this email already exists.");
    const u = await prisma.user.create({ data: { name: d.name, email: d.email, role: d.role, passwordHash: await hashPassword(d.password) } });
    await audit(user, "create", "User", { entityId: u.id, summary: `User ${u.email} (${u.role}) created` });
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues[0].message : errMsg(e);
    redirect(`/admin/users?error=${encodeURIComponent(msg)}`);
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=User+created");
}

export async function updateUser(f: FormData) {
  const user = await requireRole("OWNER");
  const id = String(f.get("id"));
  const role = String(f.get("role")) as "OWNER" | "PHARMACIST" | "STAFF";
  const isActive = f.get("isActive") === "on";
  const password = String(f.get("password") ?? "");
  try {
    if (id === user.id && (role !== "OWNER" || !isActive)) throw new Error("You cannot remove your own owner access.");
    if (!["OWNER", "PHARMACIST", "STAFF"].includes(role)) throw new Error("Invalid role");
    if (password && password.length < 8) throw new Error("Password must be at least 8 characters");
    const u = await prisma.user.update({ where: { id }, data: { role, isActive, ...(password ? { passwordHash: await hashPassword(password) } : {}) } });
    await audit(user, "update", "User", { entityId: id, summary: `User ${u.email}: role ${role}, ${isActive ? "active" : "disabled"}${password ? ", password reset" : ""}` });
  } catch (e) {
    redirect(`/admin/users?error=${encodeURIComponent(errMsg(e))}`);
  }
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}
