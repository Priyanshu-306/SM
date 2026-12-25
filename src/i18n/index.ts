import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { en } from "./en";
import { hi } from "./hi";

export type Locale = "en" | "hi";
export const LOCALE_COOKIE = "lang";

export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return v === "hi" ? "hi" : "en";
});

export async function getDict() {
  const locale = await getLocale();
  return { locale, t: locale === "hi" ? hi : en };
}

/** Pick the Hindi variant of a settings field when available. */
export function pick(locale: Locale, enVal?: string | null, hiVal?: string | null) {
  return (locale === "hi" && hiVal) || enVal || "";
}
