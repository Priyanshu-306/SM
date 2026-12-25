"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Loader2, Sheet, Upload } from "lucide-react";
import { applyMapping, type FieldKey, type Mapping, type RawTable } from "@/lib/import-client";
import { parseUpload, publishImport, pullSheet, type ParseResult, type PublishResult } from "../../_actions/stock";

type F = { key: FieldKey; label: string; required: boolean };

export function ImportWizard({ fields, hospital, hasSheet }: { fields: F[]; hospital: boolean; hasSheet: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [table, setTable] = useState<RawTable | null>(null);
  const [source, setSource] = useState<"CSV" | "EXCEL" | "SHEET">("CSV");
  const [fileName, setFileName] = useState("");
  const [mapping, setMapping] = useState<Mapping>({});
  const [hideMissing, setHideMissing] = useState(true);
  const [skipErrors, setSkipErrors] = useState(false);
  const [note, setNote] = useState("");
  const [done, setDone] = useState<Extract<PublishResult, { ok: true }> | null>(null);
  const [onlyErrors, setOnlyErrors] = useState(false);

  const results = useMemo(() => (table ? applyMapping(table.rows, mapping, { hospital }) : []), [table, mapping, hospital]);
  const errorCount = results.filter((r) => r.errors.length).length;
  const shown = (onlyErrors ? results.filter((r) => r.errors.length) : results).slice(0, 200);

  const handle = (r: ParseResult) => {
    if (!r.ok) { setError(r.error); return; }
    setError(null); setTable(r.table); setMapping(r.mapping); setSource(r.source); setFileName(r.fileName); setDone(null);
  };

  if (done)
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
        <h2 className="mt-3 text-xl font-bold">Stock list published</h2>
        <p className="mt-1 text-slate-600">{done.published} medicines are now live · {done.created} new · {done.updated} updated · {done.hidden} hidden (not in this file)</p>
        <div className="mt-6 flex justify-center gap-2"><Link href="/medicines" target="_blank" className="btn-primary">View public list</Link><button className="btn-light" onClick={() => { setDone(null); setTable(null); }}>Import another</button></div>
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Step 1 */}
      <section className="card p-6">
        <h2 className="font-bold text-slate-900">1. Choose your stock file</h2>
        <p className="mt-1 text-sm text-slate-500">Export the &quot;Stock / Closing stock&quot; report as Excel (.xlsx) or CSV. Title rows above the header are detected automatically.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form action={(fd) => start(async () => handle(await parseUpload(fd)))} className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 p-4 hover:border-brand-400 hover:bg-brand-50/40">
              <FileSpreadsheet className="size-6 text-brand-600" />
              <input name="file" type="file" accept=".xlsx,.csv,.txt" required className="text-sm" />
            </label>
            <button className="btn-primary" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}Read file</button>
          </form>
          {hasSheet && <button type="button" className="btn-light" disabled={pending} onClick={() => start(async () => handle(await pullSheet()))}><Sheet className="size-4" />Pull from Google Sheet</button>}
        </div>
        {error && <p role="alert" className="mt-3 flex items-center gap-2 text-sm font-semibold text-rose-600"><AlertTriangle className="size-4" />{error}</p>}
      </section>

      {table && (
        <>
          {/* Step 2 */}
          <section className="card p-6">
            <h2 className="font-bold text-slate-900">2. Match your columns</h2>
            <p className="mt-1 text-sm text-slate-500">{fileName}: {table.rows.length} rows. We guessed the columns; correct any that are wrong.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map((f) => (
                <div key={f.key}>
                  <label className="label" htmlFor={`map-${f.key}`}>{f.label}{(f.required || (hospital && ["manufacturer", "genericName", "ptr"].includes(f.key))) && <span className="text-rose-500"> *</span>}</label>
                  <select id={`map-${f.key}`} className="input" value={mapping[f.key] ?? ""} onChange={(e) => setMapping((m) => ({ ...m, [f.key]: e.target.value || undefined }))}>
                    <option value="">— not in file —</option>
                    {table.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </section>

          {/* Step 3 */}
          <section className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-slate-900">3. Check the preview</h2>
              <div className="flex items-center gap-3 text-sm">
                <span className="chip bg-emerald-50 text-emerald-700">{results.length - errorCount} valid</span>
                {errorCount > 0 && <span className="chip bg-rose-50 text-rose-700">{errorCount} with errors</span>}
                {errorCount > 0 && <label className="flex items-center gap-1.5"><input type="checkbox" checked={onlyErrors} onChange={(e) => setOnlyErrors(e.target.checked)} />Only errors</label>}
              </div>
            </div>
            <div className="mt-4 max-h-[28rem] overflow-auto rounded-2xl ring-1 ring-slate-200">
              <table className="w-full min-w-[760px] text-xs">
                <thead className="sticky top-0 bg-slate-50 text-left text-slate-500"><tr><th className="p-2">Line</th><th className="p-2">Name</th><th className="p-2">Generic</th><th className="p-2">Manufacturer</th><th className="p-2 text-right">Qty</th><th className="p-2 text-right">MRP</th><th className="p-2 text-right">PTR</th><th className="p-2">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {shown.map((r) => (
                    <tr key={r.line} className={r.errors.length ? "bg-rose-50/60" : ""}>
                      <td className="p-2 text-slate-400">{r.line}</td>
                      <td className="p-2 font-semibold">{r.data?.name ?? r.raw[mapping.name ?? ""] ?? ""}</td>
                      <td className="p-2">{r.data?.genericName ?? ""}</td>
                      <td className="p-2">{r.data?.manufacturer ?? ""}</td>
                      <td className="p-2 text-right">{r.data?.quantity ?? r.raw[mapping.quantity ?? ""]}</td>
                      <td className="p-2 text-right">{r.data?.mrp ?? ""}</td>
                      <td className="p-2 text-right">{r.data?.ptr ?? ""}</td>
                      <td className="p-2">{r.errors.length ? <span className="font-semibold text-rose-600">{r.errors.join("; ")}</span> : <span className="text-emerald-600">OK</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {results.length > 200 && <p className="mt-2 text-xs text-slate-500">Showing first 200 rows.</p>}
          </section>

          {/* Step 4 */}
          <section className="card p-6">
            <h2 className="font-bold text-slate-900">4. Publish</h2>
            <div className="mt-3 space-y-2 text-sm">
              <label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={hideMissing} onChange={(e) => setHideMissing(e.target.checked)} /><span><strong>Hide medicines that are not in this file</strong>: recommended when the file is your complete stock list.</span></label>
              {errorCount > 0 && <label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={skipErrors} onChange={(e) => setSkipErrors(e.target.checked)} /><span>Skip the {errorCount} rows with errors and publish the rest</span></label>}
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the history log (optional)" className="input mt-2 max-w-md" maxLength={300} />
            </div>
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{error}</p>}
            <button
              className="btn-primary mt-5"
              disabled={pending || !mapping.name || !mapping.quantity || (errorCount > 0 && !skipErrors)}
              onClick={() => start(async () => {
                const r = await publishImport({ rows: table.rows, mapping, source, hideMissing, skipErrors, note });
                if (r.ok) setDone(r); else setError(r.error);
              })}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}Publish {results.length - errorCount} medicines
            </button>
          </section>
        </>
      )}
    </div>
  );
}
