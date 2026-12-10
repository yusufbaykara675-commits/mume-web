/**
 * Çok dil ayarları. Türkçe kaynak dildir: metinler kodda Türkçe yazılır,
 * diğer diller messages/*.ts içindeki "Türkçe metin → çeviri" sözlüklerinden gelir.
 * Sözlükte karşılığı olmayan metin Türkçe gösterilir.
 */
export const locales = ["tr", "en", "de", "ru", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

/** Ziyaretçinin elle seçtiği dil bu çerezde saklanır (otomatik seçimden önce gelir). */
export const LOCALE_COOKIE = "mume_lang";
/** Middleware'in belirlediği dili sayfalara taşıyan istek başlığı. */
export const LOCALE_HEADER = "x-mume-locale";

export const localeNames: Record<Locale, string> = {
  tr: "Türkçe",
  en: "English",
  de: "Deutsch",
  ru: "Русский",
  ar: "العربية",
};

export const localeShort: Record<Locale, string> = { tr: "TR", en: "EN", de: "DE", ru: "RU", ar: "AR" };

export const intlLocale: Record<Locale, string> = {
  tr: "tr-TR",
  en: "en-GB",
  de: "de-DE",
  ru: "ru-RU",
  ar: "ar",
};

export const ogLocale: Record<Locale, string> = { tr: "tr_TR", en: "en_US", de: "de_DE", ru: "ru_RU", ar: "ar_AR" };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (locales as readonly string[]).includes(v);
}

export function isRtl(locale: Locale): boolean {
  return locale === "ar";
}

// Ülke kodu (ISO 3166-1 alpha-2) → dil. Listede olmayan ülkeler İngilizce görür;
// Türkiye, KKTC ve ülkesi bilinmeyen ziyaretçiler Türkçe görür.
const ARABIC = ["AE", "SA", "QA", "KW", "BH", "OM", "YE", "IQ", "SY", "JO", "LB", "PS", "EG", "LY", "TN", "DZ", "MA", "SD", "MR", "SO", "DJ", "KM"];
const RUSSIAN = ["RU", "BY", "KZ", "KG", "TJ", "UZ", "TM", "AM", "MD"];
const GERMAN = ["DE", "AT", "CH", "LI", "LU"];
const TURKISH = ["TR", "CY"];

export function localeForCountry(country: string | null | undefined): Locale {
  const c = (country || "").trim().toUpperCase();
  if (!c || c === "XX" || c === "T1") return defaultLocale;
  if (TURKISH.includes(c)) return "tr";
  if (ARABIC.includes(c)) return "ar";
  if (RUSSIAN.includes(c)) return "ru";
  if (GERMAN.includes(c)) return "de";
  return "en";
}
