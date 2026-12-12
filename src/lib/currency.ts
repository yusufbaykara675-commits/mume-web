/**
 * Ziyaretçinin para birimi. Fiyatlar veritabanında Türk lirası (kuruş) olarak durur;
 * yurt dışından gelen ziyaretçiye güncel kurla çevrilmiş yaklaşık tutar gösterilir.
 * Ödeme (iyzico) her zaman TL ile alınır.
 */
export const currencies = ["TRY", "USD", "EUR", "GBP", "CHF", "RUB", "SAR", "AED", "QAR", "KWD"] as const;
export type Currency = (typeof currencies)[number];
export const baseCurrency: Currency = "TRY";

/** Ziyaretçinin elle seçtiği para birimi bu çerezde saklanır (ülkeye göre seçimden önce gelir). */
export const CURRENCY_COOKIE = "mume_cur";
/** Middleware'in belirlediği para birimini sayfalara taşıyan istek başlığı. */
export const CURRENCY_HEADER = "x-mume-currency";

export const currencyNames: Record<Currency, string> = {
  TRY: "Türk lirası",
  USD: "ABD doları",
  EUR: "Euro",
  GBP: "İngiliz sterlini",
  CHF: "İsviçre frangı",
  RUB: "Rus rublesi",
  SAR: "Suudi riyali",
  AED: "BAE dirhemi",
  QAR: "Katar riyali",
  KWD: "Kuveyt dinarı",
};

export function isCurrency(v: unknown): v is Currency {
  return typeof v === "string" && (currencies as readonly string[]).includes(v);
}

const EURO = [
  "DE", "AT", "BE", "NL", "LU", "FR", "MC", "IT", "SM", "VA", "ES", "AD", "PT", "IE", "FI", "EE", "LV", "LT",
  "SK", "SI", "HR", "GR", "CY", "MT", "ME", "XK", "BG",
];

/**
 * Ülke kodu (ISO 3166-1 alpha-2) → para birimi. Türkiye, KKTC ve ülkesi bilinmeyen
 * ziyaretçiler TL görür; listede olmayan ülkeler ABD doları görür.
 */
export function currencyForCountry(country: string | null | undefined): Currency {
  const c = (country || "").trim().toUpperCase();
  if (!c || c === "XX" || c === "T1" || c === "TR") return "TRY";
  // Kıbrıs: KKTC'de TL kullanılır, Vercel ikisini de "CY" olarak bildirir → TL
  if (c === "CY") return "TRY";
  if (EURO.includes(c)) return "EUR";
  if (c === "GB" || c === "GG" || c === "JE" || c === "IM") return "GBP";
  if (c === "CH" || c === "LI") return "CHF";
  if (c === "RU" || c === "BY") return "RUB";
  if (c === "SA") return "SAR";
  if (c === "AE") return "AED";
  if (c === "QA") return "QAR";
  if (c === "KW") return "KWD";
  return "USD";
}

/** 1 TL'nin karşılığı (ör. USD: 0.0195). TRY her zaman 1'dir. */
export type Rates = Partial<Record<Currency, number>>;

/** TL kuruşu seçili para birimine çevirir (o para biriminin "kuruşu" değil, tam değer döner). */
export function convertFromTry(cents: number, rate: number): number {
  return (cents / 100) * rate;
}

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(locale: string, currency: Currency): Intl.NumberFormat {
  const key = `${locale}|${currency}`;
  let f = formatters.get(key);
  if (!f) {
    // Ruble küçük tutarlarda bile kuruşsuz daha okunaklı; diğerleri 2 hane
    const digits = currency === "RUB" ? 0 : 2;
    f = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    formatters.set(key, f);
  }
  return f;
}

/** Çevrilmiş tutarı ziyaretçinin dilinde biçimlendirir (ör. "$17.45", "17,45 €"). */
export function formatForeign(cents: number, currency: Currency, rate: number, intlLocale: string): string {
  return formatter(intlLocale, currency).format(convertFromTry(cents, rate));
}
