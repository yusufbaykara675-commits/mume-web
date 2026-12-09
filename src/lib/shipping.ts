import type { Settings } from "./settings";

/**
 * Kartla ödemede kargo ücreti. null → kargo ücreti panelde tanımlanmadığı için kartla ödeme yapılamaz.
 * Sıra: atölyeden teslim → ücretsiz adet sınırı → ücretsiz tutar sınırı → yüzde → sabit ücret.
 */
export function shippingCentsFor(
  shipping: Settings["shipping"],
  delivery: "KARGO" | "ATOLYEDEN_TESLIM",
  subtotalCents: number,
  quantity: number,
): number | null {
  if (delivery === "ATOLYEDEN_TESLIM") return 0;
  if (shipping.freeFromQty !== null && quantity >= shipping.freeFromQty) return 0;
  if (shipping.freeOverCents !== null && subtotalCents >= shipping.freeOverCents) return 0;
  if (shipping.percent !== null) return Math.round((subtotalCents * shipping.percent) / 100);
  return shipping.feeCents;
}
