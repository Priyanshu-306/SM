"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { submitCustomerRequest, type RequestState } from "@/app/actions";

type Labels = { title: string; note: string; name: string; phone: string; message: string; submit: string; sending: string; thanks: string; close: string };

export function RequestDialog({
  kind, medicineId, medicineName, trigger, triggerClass, labels,
}: { kind: "RESERVE" | "NOTIFY" | "CONTACT" | "ENQUIRY"; medicineId?: string; medicineName?: string; trigger: React.ReactNode; triggerClass: string; labels: Labels }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [key, setKey] = useState(0);
  return (
    <>
      <button type="button" className={triggerClass} onClick={() => { setKey((k) => k + 1); ref.current?.showModal(); }}>{trigger}</button>
      <dialog ref={ref} className="m-auto w-[min(92vw,28rem)] rounded-3xl p-0 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm" aria-label={labels.title}>
        <RequestForm key={key} kind={kind} medicineId={medicineId} medicineName={medicineName} labels={labels} onClose={() => ref.current?.close()} />
      </dialog>
    </>
  );
}

function RequestForm({ kind, medicineId, medicineName, labels, onClose }: { kind: string; medicineId?: string; medicineName?: string; labels: Labels; onClose: () => void }) {
  const [state, action, pending] = useActionState<RequestState, FormData>(submitCustomerRequest, { ok: false });
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => first.current?.focus(), []);
  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{labels.title}</h2>
          {medicineName && <p className="mt-0.5 text-sm font-semibold text-brand-700">{medicineName}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label={labels.close} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"><X className="size-5" /></button>
      </div>
      {state.ok ? (
        <div className="py-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-emerald-500" aria-hidden />
          <p className="mt-3 font-semibold text-slate-800" role="status">{labels.thanks}</p>
          <button type="button" onClick={onClose} className="btn-light mt-5">{labels.close}</button>
        </div>
      ) : (
        <form action={action} className="mt-4 space-y-3">
          <p className="rounded-2xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-900">{labels.note}</p>
          <input type="hidden" name="kind" value={kind} />
          {medicineId && <input type="hidden" name="medicineId" value={medicineId} />}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <div>
            <label className="label" htmlFor={`n-${kind}`}>{labels.name}</label>
            <input ref={first} id={`n-${kind}`} name="name" required minLength={2} maxLength={80} className="input" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor={`p-${kind}`}>{labels.phone}</label>
            <input id={`p-${kind}`} name="phone" required inputMode="tel" pattern="[0-9+ \-]{10,15}" className="input" autoComplete="tel" placeholder="98XXXXXXXX" />
          </div>
          {(kind === "RESERVE" || kind === "CONTACT") && (
            <div>
              <label className="label" htmlFor={`m-${kind}`}>{labels.message}</label>
              <textarea id={`m-${kind}`} name="message" maxLength={500} rows={3} className="input" />
            </div>
          )}
          {state.error && <p className="text-sm font-medium text-rose-600" role="alert">{state.error}</p>}
          <button type="submit" disabled={pending} className="btn-primary w-full">{pending ? labels.sending : labels.submit}</button>
        </form>
      )}
    </div>
  );
}
