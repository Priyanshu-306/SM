import { mediaUrl } from "@/lib/settings";

export function Logo({ name, logoId, size = 44, light = false }: { name: string; logoId?: string | null; size?: number; light?: boolean }) {
  const src = mediaUrl(logoId);
  return (
    <span className="flex items-center gap-2.5">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={size} height={size} className="rounded-2xl object-contain" style={{ width: size, height: size }} />
      ) : (
        <span
          className={`grid place-items-center rounded-2xl ${light ? "bg-white text-brand-700" : "bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30"}`}
          style={{ width: size, height: size }}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" /></svg>
        </span>
      )}
      <span className={`font-display text-lg leading-tight font-bold ${light ? "text-white" : "text-slate-900"}`}>{name}</span>
    </span>
  );
}
