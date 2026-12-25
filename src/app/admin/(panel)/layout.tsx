import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Sidebar } from "@/components/admin/Sidebar";
import { logoutAction } from "../login/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("STAFF");
  const [s, newRequests] = await Promise.all([
    prisma.settings.findUnique({ where: { id: 1 }, select: { pharmacyName: true } }),
    prisma.customerRequest.count({ where: { status: "NEW" } }),
  ]);
  return (
    <>
      <Sidebar name={s?.pharmacyName ?? "Pharmacy"} user={user.name} role={user.role} newRequests={newRequests} logout={logoutAction} />
      <main className="lg:pl-64"><div className="mx-auto max-w-6xl p-4 sm:p-8">{children}</div></main>
    </>
  );
}
