import Link from "next/link";
import { CameraOff, Pencil, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { mediaUrl } from "@/lib/settings";
import { AdminHeader, Empty, Flash } from "@/components/admin/ui";

export const metadata = { title: "Pharmacists" };

export default async function Pharmacists({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireRole("PHARMACIST");
  const sp = await searchParams;
  const rows = await prisma.pharmacist.findMany({ orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }] });
  return (
    <>
      <AdminHeader title="Registered pharmacists" desc="Name, registration number and photograph are required disclosures. Only active pharmacists appear publicly." actions={<Link href="/admin/pharmacists/new" className="btn-primary"><Plus className="size-4" />Add pharmacist</Link>} />
      <Flash sp={sp} />
      {rows.length === 0 ? <Empty href="/admin/pharmacists/new" cta="Add pharmacist">No pharmacists yet.</Empty> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
            <div key={p.id} className={`card overflow-hidden ${p.isActive ? "" : "opacity-60"}`}>
              <div className="aspect-[4/3] bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.photoMediaId ? <img src={mediaUrl(p.photoMediaId)!} alt="" className="size-full object-cover" /> : <div className="grid size-full place-items-center text-rose-500"><span className="flex flex-col items-center gap-1 text-sm font-semibold"><CameraOff className="size-6" />Photo missing</span></div>}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><p className="font-bold">{p.name}</p><p className="font-mono text-xs text-slate-500">{p.registrationNumber}</p></div>
                  <span className={`chip ${p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{p.isActive ? "Active" : "Inactive"}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Updated {formatDate(p.updatedAt)}</p>
                <Link href={`/admin/pharmacists/${p.id}`} className="btn-light mt-3 w-full py-2 text-xs"><Pencil className="size-3.5" />Edit</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
