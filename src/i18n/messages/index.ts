import type { Locale } from "../config";
import type { Messages } from "../translate";
import en from "./en";
import de from "./de";
import ru from "./ru";
import ar from "./ar";
import contentEn from "./content-en";
import contentDe from "./content-de";
import contentRu from "./content-ru";
import contentAr from "./content-ar";

/** Arayüz metinleri: tarayıcıya da gönderilir (yalnızca ziyaretçinin dili). */
export const uiMessages: Record<Locale, Messages> = { tr: {}, en, de, ru, ar };

/** Sunucuda kullanılan tam sözlük: arayüz + ürün/sayfa içerikleri. */
export const allMessages: Record<Locale, Messages> = {
  tr: {},
  en: { ...contentEn, ...en },
  de: { ...contentDe, ...de },
  ru: { ...contentRu, ...ru },
  ar: { ...contentAr, ...ar },
};
