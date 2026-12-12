"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartProvider";
import { useT } from "@/i18n/client";
import { QuantityInput } from "./QuantityInput";
import { CashDiscountNote } from "./CashDiscountNote";
import { useMoney } from "@/components/currency/CurrencyProvider";
import { TryPaymentNote } from "@/components/currency/Price";

export function CartDrawer() {
  const t = useT();
  const { format: formatPrice } = useMoney();
  const { lines, drawerOpen, setDrawerOpen, subtotalCents, hasUnpriced, setQuantity, remove } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, setDrawerOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        className={`absolute inset-0 bg-night/40 backdrop-blur-[2px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("Sepetiniz")}
        className={`absolute end-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-sand px-6 py-5">
          <h2 className="text-2xl">{t("Sepetiniz")}</h2>
          <button onClick={() => setDrawerOpen(false)} className="rounded-full p-2 hover:bg-sand" aria-label={t("Kapat")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-ink/70">{t("Sepetiniz henüz boş.")}</p>
            <Link href="/urunler" className="btn-primary" onClick={() => setDrawerOpen(false)}>
              {t("Koleksiyonu Keşfet")}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-sand overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-5">
                  <div className="relative h-24 w-20 flex-none overflow-hidden rounded-xl bg-sand">
                    {l.image && <Image src={l.image} alt={t(l.name)} fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link href={`/urunler/${l.slug}`} onClick={() => setDrawerOpen(false)} className="font-serif text-lg leading-tight text-espresso">
                      {t(l.name)}
                    </Link>
                    <p className="text-xs text-ink/60">{[l.color, l.fragrance].filter(Boolean).map((v) => t(v)).join(" · ")}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QuantityInput value={l.quantity} max={l.max} onChange={(q) => setQuantity(l.key, q)} small />
                      <span className="text-sm font-semibold">
                        {l.unitPriceCents === null ? t("Fiyat sorulacak") : formatPrice(l.unitPriceCents * l.quantity)}
                      </span>
                    </div>
                    <button onClick={() => remove(l.key)} className="mt-1 self-start text-xs text-ink/50 underline-offset-2 hover:underline">
                      {t("Kaldır")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-sand bg-cream/60 px-6 py-5">
              <div className="flex justify-between text-sm">
                <span>{t("Ara toplam")}</span>
                <span className="font-semibold">{formatPrice(subtotalCents)}</span>
              </div>
              {hasUnpriced && <p className="text-xs text-ink/60">{t("Fiyatı teyit edilecek ürünler WhatsApp'ta netleştirilir.")}</p>}
              <TryPaymentNote />
              <CashDiscountNote />
              <p className="text-xs text-ink/60">{t("Kargo ücretsizdir. Ödeme bilgisi WhatsApp üzerinden iletilir.")}</p>
              <Link href="/sepet" onClick={() => setDrawerOpen(false)} className="btn-primary w-full">
                {t("Siparişi Tamamla")}
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
