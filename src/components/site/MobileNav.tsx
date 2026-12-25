"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

export function MobileNav({ links, menuLabel }: { links: { href: string; label: string }[]; menuLabel: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={menuLabel}
        className="grid size-11 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-sm"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav id="mobile-menu" className="absolute inset-x-0 top-full z-40 border-b border-slate-200 bg-white/95 px-4 pb-4 shadow-xl backdrop-blur animate-fade-up">
          <ul className="container-x flex flex-col py-2">
            {links.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link href={l.href} className={`block rounded-xl px-3 py-3 text-[15px] font-semibold ${active ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-50"}`}>
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
