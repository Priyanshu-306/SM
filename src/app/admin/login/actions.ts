"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { login, logout } from "@/lib/auth";

const attempts = new Map<string, { n: number; at: number }>();

export async function loginAction(_prev: { error?: string }, formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const a = attempts.get(email);
  if (a && a.n >= 5 && Date.now() - a.at < 15 * 60_000) return { error: "Too many attempts. Try again in 15 minutes." };
  const user = await login(email, password);
  if (!user) {
    attempts.set(email, { n: (a && Date.now() - a.at < 15 * 60_000 ? a.n : 0) + 1, at: Date.now() });
    await new Promise((r) => setTimeout(r, 400));
    return { error: "Incorrect email or password." };
  }
  attempts.delete(email);
  await prisma.auditLog.create({ data: { userId: user.id, userName: user.name, action: "login", entity: "User", entityId: user.id } });
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}
