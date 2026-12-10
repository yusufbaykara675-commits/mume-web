import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, LOCALE_HEADER, defaultLocale, isLocale, type Locale } from "./config";
import { createT, type TFunction } from "./translate";
import { allMessages } from "./messages";

/** İsteğin dili: middleware'in başlığı → ziyaretçinin seçtiği çerez → Türkçe. */
export async function getLocale(): Promise<Locale> {
  const h = (await headers()).get(LOCALE_HEADER);
  if (isLocale(h)) return h;
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(c)) return c;
  return defaultLocale;
}

export async function getT(): Promise<TFunction> {
  const locale = await getLocale();
  return createT(locale, allMessages[locale]);
}

export async function getI18n(): Promise<{ locale: Locale; t: TFunction }> {
  const locale = await getLocale();
  return { locale, t: createT(locale, allMessages[locale]) };
}
