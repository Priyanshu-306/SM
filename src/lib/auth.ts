import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { SESSION_COOKIE, signSession, verifySession, type Role, type SessionUser } from "./session";

export type { Role, SessionUser };

export const ROLE_RANK: Record<Role, number> = { STAFF: 1, PHARMACIST: 2, OWNER: 3 };

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const user = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!user) return null;
  // Re-check the account is still active (deactivated users lose access immediately).
  const db = await prisma.user.findUnique({ where: { id: user.id }, select: { isActive: true, role: true, name: true } });
  if (!db || !db.isActive) return null;
  return { ...user, role: db.role, name: db.name };
}

/** Use at the top of every admin page / server action. */
export async function requireRole(min: Role = "STAFF"): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect("/admin/login");
  if (ROLE_RANK[user.role] < ROLE_RANK[min]) redirect("/admin?denied=1");
  return user;
}

export function can(user: SessionUser, min: Role) {
  return ROLE_RANK[user.role] >= ROLE_RANK[min];
}

export async function login(email: string, password: string): Promise<SessionUser | null> {
  const u = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!u || !u.isActive) return null;
  if (!(await bcrypt.compare(password, u.passwordHash))) return null;
  const user: SessionUser = { id: u.id, name: u.name, email: u.email, role: u.role };
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return user;
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
}

export function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}
