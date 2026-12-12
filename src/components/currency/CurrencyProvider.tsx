"use client";

import { createContext, useContext, useMemo } from "react";
import { baseCurrency, formatForeign, type Currency } from "@/lib/currency";
import { formatPrice } from "@/lib/format";
import { intlLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/client";

type Ctx = { currency: Currency; rate: number; chosen: Currency };
const CurrencyContext = createContext<Ctx>({ currency: baseCurrency, rate: 1, chosen: baseCurrency });

/** Sunucu, ziyaretçinin para birimini ve güncel kurunu buraya verir. */
export function CurrencyProvider({ currency, rate, chosen, children }: Ctx & { children: React.ReactNode }) {
  const value = useMemo(() => ({ currency, rate, chosen }), [currency, rate, chosen]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Ctx {
  return useContext(CurrencyContext);
}

export type Money = {
  currency: Currency;
  /** Ziyaretçi TL dışında bir para birimi görüyor mu? */
  foreign: boolean;
  /** Ziyaretçinin para biriminde (TL ise TL) biçimlendirir. */
  format: (cents: number | null | undefined, emptyLabel?: string) => string;
  /** Her zaman TL olarak biçimlendirir (ödenecek gerçek tutar). */
  formatTry: (cents: number | null | undefined, emptyLabel?: string) => string;
};

export function useMoney(): Money {
  const { currency, rate } = useCurrency();
  const locale = useLocale();
  return useMemo(() => {
    const foreign = currency !== "TRY";
    return {
      currency,
      foreign,
      formatTry: (cents, emptyLabel) => formatPrice(cents, emptyLabel),
      format: (cents, emptyLabel) => {
        if (!foreign || cents === null || cents === undefined) return formatPrice(cents, emptyLabel);
        return formatForeign(cents, currency, rate, intlLocale[locale]);
      },
    };
  }, [currency, rate, locale]);
}
