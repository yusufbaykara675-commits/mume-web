"use client";

import { useT } from "@/i18n/client";
import { useMoney } from "./CurrencyProvider";

/**
 * Fiyatı ziyaretçinin para biriminde gösterir. Sunucu bileşenlerinden de kullanılabilir.
 * showTry: yabancı para biriminde gösterilirken TL karşılığını da yanına küçük yazar.
 */
export function Price({
  cents,
  emptyLabel,
  showTry = false,
  className = "",
}: {
  cents: number | null | undefined;
  emptyLabel?: string;
  showTry?: boolean;
  className?: string;
}) {
  const money = useMoney();
  const t = useT();
  if (cents === null || cents === undefined) return <span className={className}>{emptyLabel ?? t("Fiyat için yazın")}</span>;
  if (!money.foreign) return <span className={className}>{money.formatTry(cents)}</span>;
  return (
    <span className={className}>
      <span title={t("Güncel kura göre yaklaşık tutar")}>≈ {money.format(cents)}</span>
      {showTry && <span className="ms-2 text-[0.7em] font-normal opacity-60" dir="ltr">({money.formatTry(cents)})</span>}
    </span>
  );
}

/** Yabancı para birimi gösterilirken ödemenin TL ile alındığını açıklayan kısa not. */
export function TryPaymentNote({ className = "" }: { className?: string }) {
  const money = useMoney();
  const t = useT();
  if (!money.foreign) return null;
  return (
    <p className={`text-xs text-ink/60 ${className}`}>
      {t("{currency} fiyatları güncel kura göre yaklaşıktır. Ödeme Türk lirası (TL) ile alınır; bankanız kendi kuruyla çevirir.", {
        currency: money.currency,
      })}
    </p>
  );
}
