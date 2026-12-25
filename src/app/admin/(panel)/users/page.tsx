import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { AdminHeader, Field, Flash, Section, SubmitButton } from "@/components/admin/ui";
import { createUser, updateUser } from "../../_actions/users";

export const metadata = { title: "Users & roles" };

export default async function Users({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireRole("OWNER");
  const sp = await searchParams;
  const users = await prisma.user.findMany({ orderBy: [{ isActive: "desc" }, { role: "asc" }, { name: "asc" }] });
  return (
    <>
      <AdminHeader title="Users & roles" desc="Owner: everything. Pharmacist: licences, pharmacists, stock import/publish. Staff: medicine quantities and customer requests." />
      <Flash sp={sp} />
      <div className="space-y-3">
        {users.map((u) => (
          <form key={u.id} action={updateUser} className="card grid gap-3 p-4 sm:grid-cols-[1fr_160px_180px_auto_auto] sm:items-center">
            <input type="hidden" name="id" value={u.id} />
            <div><p className="font-semibold">{u.name} {u.id === me.id && <span className="text-xs text-slate-400">(you)</span>}</p><p className="text-sm text-slate-500">{u.email} · since {formatDate(u.createdAt)}</p></div>
            <select name="role" defaultValue={u.role} className="input" aria-label="Role"><option value="OWNER">Owner</option><option value="PHARMACIST">Pharmacist</option><option value="STAFF">Staff</option></select>
            <input name="password" type="password" placeholder="New password (optional)" className="input" autoComplete="new-password" aria-label="New password" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={u.isActive} />Active</label>
            <SubmitButton className="btn-light">Save</SubmitButton>
          </form>
        ))}
      </div>
      <div className="mt-8">
        <Section title="Add a user">
          <form action={createUser} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" required />
            <Field label="Email" name="email" type="email" required />
            <Field label="Temporary password" name="password" type="password" required minLength={8} autoComplete="new-password" />
            <div><label className="label" htmlFor="role">Role</label><select id="role" name="role" defaultValue="STAFF" className="input"><option value="STAFF">Staff</option><option value="PHARMACIST">Pharmacist</option><option value="OWNER">Owner</option></select></div>
            <div className="sm:col-span-2"><SubmitButton>Create user</SubmitButton></div>
          </form>
        </Section>
      </div>
    </>
  );
}
