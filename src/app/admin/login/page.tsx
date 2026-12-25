import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const s = await prisma.settings.findUnique({ where: { id: 1 }, select: { pharmacyName: true } });
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-brand-950 p-4">
      <div className="pointer-events-none absolute -top-40 -left-40 size-[36rem] rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-40 -bottom-40 size-[30rem] rounded-full bg-emerald-400/20 blur-3xl" aria-hidden />
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg></span>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-500">{s?.pharmacyName ?? "Pharmacy"}</p>
        <LoginForm />
      </div>
    </main>
  );
}
