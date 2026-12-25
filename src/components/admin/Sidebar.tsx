"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ClipboardList, FileBadge, FileUp, Gauge, History, Inbox, LogOut, Menu, Pill, QrCode, Settings, ShieldCheck, Users, X, ExternalLink } from "lucide-react";
import type { Role } from "@/lib/session";

const RANK: Record<Role, number> = { STAFF: 1, PHARMACIST: 2, OWNER: 3 };
const NAV: { href: string; label: string; icon: React.ElementType; min: Role }[] = [
  { href: "/admin", label: "Dashboard", icon: Gauge, min: "STAFF" },
  { href: "/admin/requests", label: "Customer requests", icon: Inbox, min: "STAFF" },
  { href: "/admin/medicines", label: "Medicines", icon: Pill, min: "STAFF" },
  { href: "/admin/import", label: "Import & publish stock", icon: FileUp, min: "PHARMACIST" },
  { href: "/admin/publications", label: "Stock history", icon: History, min: "STAFF" },
  { href: "/admin/licenses", label: "Licences", icon: FileBadge, min: "PHARMACIST" },
  { href: "/admin/pharmacists", label: "Pharmacists", icon: ShieldCheck, min: "PHARMACIST" },
  { href: "/admin/qr", label: "QR counter poster", icon: QrCode, min: "STAFF" },
  { href: "/admin/settings", label: "Pharmacy profile", icon: Settings, min: "OWNER" },
  { href: "/admin/users", label: "Users & roles", icon: Users, min: "OWNER" },
  { href: "/admin/audit", label: "Audit log", icon: ClipboardList, min: "OWNER" },
];

export function Sidebar({ name, user, role, newRequests, logout }: { name: string; user: string; role: Role; newRequests: number; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => RANK[role] >= RANK[n.min]);
  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-white"><svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg></span>
        <div className="min-w-0"><p className="truncate font-display font-bold text-white">{name}</p><p className="text-xs text-brand-300">Admin panel</p></div>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {items.map((n) => {
          const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
          return (
            <li key={n.href}>
              <Link href={n.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-white text-brand-800 shadow" : "text-brand-100 hover:bg-white/10"}`}>
                <n.icon className="size-4.5" aria-hidden />
                <span className="flex-1">{n.label}</span>
                {n.href === "/admin/requests" && newRequests > 0 && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-slate-900">{newRequests}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-brand-100 hover:bg-white/10"><ExternalLink className="size-4" />View public site</Link>
        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2">
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{user}</p><p className="text-xs text-brand-300">{role.charAt(0) + role.slice(1).toLowerCase()}</p></div>
          <form action={logout}><button className="rounded-lg p-2 text-brand-100 hover:bg-white/10" aria-label="Sign out" title="Sign out"><LogOut className="size-4" /></button></form>
        </div>
      </div>
    </nav>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-brand-950 px-4 py-3 lg:hidden">
        <p className="font-display font-bold text-white">{name}</p>
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-white" aria-label="Open menu"><Menu className="size-5" /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-brand-950 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-brand-950 shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-3 rounded-lg p-2 text-white" aria-label="Close menu"><X className="size-5" /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
