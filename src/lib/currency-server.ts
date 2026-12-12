import "server-only";
import { cookies, headers } from "next/headers";
import { CURRENCY_COOKIE, CURRENCY_HEADER, baseCurrency, isCurrency, type Currency } from "./currency";
import { getCurrencyRate } from "./rates";

/** İsteğin para birimi: middleware'in başlığı → ziyaretçinin seçtiği çerez → TL. */
export async function getCurrency(): Promise<Currency> {
  const h = (await headers()).get(CURRENCY_HEADER);
  if (isCurrency(h)) return h;
  const c = (await cookies()).get(CURRENCY_COOKIE)?.value;
  if (isCurrency(c)) return c;
  return baseCurrency;
}

/** Sayfada kullanılacak para birimi ve kuru (kur alınamazsa TL). */
export async function getMoneySettings(): Promise<{ currency: Currency; rate: number; chosen: Currency }> {
  const chosen = await getCurrency();
  const { currency, rate } = await getCurrencyRate(chosen);
  return { currency, rate, chosen };
}
