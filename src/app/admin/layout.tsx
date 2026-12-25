import type { Metadata } from "next";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminRoot({ children }: { children: React.ReactNode }) {
  const s = await prisma.settings.findUnique({ where: { id: 1 }, select: { themeColor: true } });
  return <div style={{ ["--brand" as string]: s?.themeColor ?? "#0f766e" }} className="min-h-dvh bg-slate-50">{children}</div>;
}
