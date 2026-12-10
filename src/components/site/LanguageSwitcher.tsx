"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LOCALE_COOKIE, localeNames, localeShort, locales, type Locale } from "@/i18n/config";
import { useLocale, useT } from "@/i18n/client";

/** Dil seçici: seçim bir yıl boyunca çerezde saklanır ve IP'ye göre otomatik seçimin önüne geçer. */
export function LanguageSwitcher({ variant = "menu" }: { variant?: "menu" | "list" }) {
  const locale = useLocale();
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

  function choose(next: Locale) {
    setOpen(false);
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    startTransition(() => {
      if (params.has("lang")) {
        const q = new URLSearchParams(params.toString());
        q.delete("lang");
        const rest = q.toString();
        router.replace(rest ? `${pathname}?${rest}` : pathname);
      }
      router.refresh();
    });
  }

  if (variant === "list") {
    return (
      <div role="group" aria-label={t("Dil")} className="flex flex-wrap gap-2">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            onClick={() => choose(l)}
            aria-pressed={l === locale}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              l === locale ? "border-espresso bg-night text-ivory" : "border-beige text-espresso hover:border-terracotta"
            }`}
          >
            {localeNames[l]}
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
        aria-label={`${t("Dil")}: ${localeNames[locale]}`}
        className={`hdr-lang flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-semibold tracking-[0.15em] text-espresso transition hover:bg-sand/60 ${pending ? "opacity-60" : ""}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        {localeShort[locale]}
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={t("Dil")}
          className="lang-menu absolute end-0 top-full z-50 mt-2 min-w-40 overflow-hidden rounded-2xl border border-sand bg-ivory py-1 text-espresso shadow-[var(--shadow-lift)]"
        >
          {locales.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button
                type="button"
                lang={l}
                onClick={() => choose(l)}
                className={`flex w-full items-center justify-between gap-4 px-4 py-2.5 text-start text-sm hover:bg-sand ${l === locale ? "font-semibold text-terracotta" : ""}`}
              >
                {localeNames[l]}
                <span className="text-[10px] tracking-[0.2em] text-ink/50">{localeShort[l]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
