import { Languages } from "lucide-react";
import { setLocale } from "@/app/actions";
import type { Locale } from "@/i18n";

export function LanguageToggle({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={locale === "hi" ? "en" : "hi"} />
      <button type="submit" className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${className}`} aria-label="Change language / भाषा बदलें">
        <Languages className="size-3.5" aria-hidden /> {label}
      </button>
    </form>
  );
}
