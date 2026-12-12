"use client";

import { useT } from "@/i18n/client";

/** Sepet ve ödeme ekranlarında gösterilen nakit indirimi notu. */
export function CashDiscountNote({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <div className={`flex items-start gap-3 rounded-xl border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-espresso ${className}`}>
      <span aria-hidden className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-terracotta text-[11px] font-bold text-ivory">%</span>
      <span className="text-sm leading-snug">
        <strong className="block font-semibold">{t("Nakit ödemede %10 indirim")}</strong>
        <span className="text-xs text-ink/70">{t("Nakit ödemelerde ürün tutarına %10 indirim uygulanır.")}</span>
      </span>
    </div>
  );
}
