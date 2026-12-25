import Link from "next/link";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { SubmitButton } from "./SubmitButton";

export { SubmitButton };

export function AdminHeader({ title, desc, actions }: { title: string; desc?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
        {desc && <p className="mt-1 max-w-2xl text-sm text-slate-500">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = typeof sp.saved === "string" ? sp.saved : undefined;
  const err = typeof sp.error === "string" ? sp.error : undefined;
  if (!ok && !err) return null;
  return err ? (
    <p role="alert" className="mb-5 flex items-center gap-2 rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200"><TriangleAlert className="size-4" />{err}</p>
  ) : (
    <p role="status" className="mb-5 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200"><CheckCircle2 className="size-4" />{ok === "1" ? "Saved." : ok}</p>
  );
}

export function Field({ label, name, defaultValue, type = "text", required, hint, placeholder, className = "", ...rest }: {
  label: string; name: string; defaultValue?: string | number | null; type?: string; required?: boolean; hint?: string; placeholder?: string; className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "name" | "type" | "required" | "placeholder" | "className">) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}{required && <span className="text-rose-500"> *</span>}</label>
      <input id={name} name={name} type={type} defaultValue={defaultValue ?? ""} required={required} placeholder={placeholder} className="input" {...rest} />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, name, defaultValue, rows = 3, hint, required, className = "" }: { label: string; name: string; defaultValue?: string | null; rows?: number; hint?: string; required?: boolean; className?: string }) {
  return (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}{required && <span className="text-rose-500"> *</span>}</label>
      <textarea id={name} name={name} rows={rows} defaultValue={defaultValue ?? ""} required={required} className="input" />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {desc && <p className="mt-0.5 text-sm text-slate-500">{desc}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Empty({ children, href, cta }: { children: React.ReactNode; href?: string; cta?: string }) {
  return (
    <div className="card p-10 text-center text-slate-500">
      <p>{children}</p>
      {href && cta && <Link href={href} className="btn-primary mt-4">{cta}</Link>}
    </div>
  );
}

export const dateInput = (d?: Date | null) => (d ? new Date(d).toISOString().slice(0, 10) : "");
