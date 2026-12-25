"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitCustomerRequest, type RequestState } from "@/app/actions";

export function ContactForm({ labels }: { labels: { name: string; phone: string; message: string; submit: string; sending: string; thanks: string } }) {
  const [state, action, pending] = useActionState<RequestState, FormData>(submitCustomerRequest, { ok: false });
  if (state.ok)
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 font-semibold text-emerald-800" role="status">
        <CheckCircle2 className="size-5" aria-hidden /> {labels.thanks}
      </p>
    );
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="kind" value="CONTACT" />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">{labels.name}</label><input id="c-name" name="name" required minLength={2} className="input" autoComplete="name" /></div>
        <div><label className="label" htmlFor="c-phone">{labels.phone}</label><input id="c-phone" name="phone" required inputMode="tel" className="input" autoComplete="tel" /></div>
      </div>
      <div><label className="label" htmlFor="c-msg">{labels.message}</label><textarea id="c-msg" name="message" required rows={4} maxLength={500} className="input" /></div>
      {state.error && <p className="text-sm font-medium text-rose-600" role="alert">{state.error}</p>}
      <button className="btn-primary" disabled={pending}>{pending ? labels.sending : labels.submit}</button>
    </form>
  );
}
