"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { CURRENCY_COOKIE, currencies, currencyNames, type Currency } from "@/lib/currency";
import { useT } from "@/i18n/client";
import { useCurrency } from "./CurrencyProvider";

/** Para birimi seçici: seçim bir yıl boyunca çerezde saklanır ve ülkeye göre otomatik seçimin önüne geçer. */
export function CurrencySwitcher({ variant = "menu" }: { variant?: "menu" | "list" }) {
  const { chosen } = useCurrency();
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  function choose(next: Currency) {
    setOpen(false);
    if (next === chosen) return;
    document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    startTransition(() => {
      if (params.has("cur")) {
        const q = new URLSearchParams(params.toString());
        q.delete("cur");
        const rest = q.toString();
        router.replace(rest ? `${pathname}?${rest}` : pathname);
      }
      router.refresh();
    });
  }

  if (variant === "list") {
    return (
      <div role="group" aria-label={t("Para birimi")} className="flex flex-wrap gap-2">
        {currencies.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => choose(c)}
            aria-pressed={c === chosen}
            title={t(currencyNames[c])}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              c === chosen ? "border-espresso bg-night text-ivory" : "border-beige text-espresso hover:border-terracotta"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("Para birimi")}: ${t(currencyNames[chosen])}`}
        className={`hdr-lang flex items-center rounded-full px-2.5 py-2 text-xs font-semibold tracking-[0.15em] text-espresso transition hover:bg-sand/60 ${pending ? "opacity-60" : ""}`}
      >
        {chosen}
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("Para birimi")}
          className="lang-menu absolute end-0 top-full z-50 mt-2 max-h-80 min-w-52 overflow-y-auto rounded-2xl border border-sand bg-ivory py-1 text-espresso shadow-[var(--shadow-lift)]"
        >
          {currencies.map((c) => (
            <li key={c} role="option" aria-selected={c === chosen}>
              <button
                type="button"
                onClick={() => choose(c)}
                className={`flex w-full items-center justify-between gap-4 px-4 py-2.5 text-start text-sm hover:bg-sand ${c === chosen ? "font-semibold text-terracotta" : ""}`}
              >
                {t(currencyNames[c])}
                <span className="text-[10px] tracking-[0.2em] text-ink/50">{c}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
