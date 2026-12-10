"use client";

import { createContext, useContext, useMemo } from "react";
import { defaultLocale, type Locale } from "./config";
import { createT, type Messages, type TFunction } from "./translate";

const LocaleContext = createContext<{ locale: Locale; messages: Messages }>({ locale: defaultLocale, messages: {} });

/** Sunucu, yalnızca ziyaretçinin dilindeki arayüz sözlüğünü buraya verir. */
export function LocaleProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale;
}

export function useT(): TFunction {
  const { locale, messages } = useContext(LocaleContext);
  return useMemo(() => createT(locale, messages), [locale, messages]);
}
