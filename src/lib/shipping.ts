import type { Settings } from "./settings";

/**
 * Kartla ödemede kargo ücreti. null → kargo ücreti panelde tanımlanmadığı için kartla ödeme yapılamaz.
 * Atölyeden teslimde kargo yoktur.
 */
export function shippingCentsFor(
  shipping: Settings["shipping"],
  delivery: "KARGO" | "ATOLYEDEN_TESLIM",
  subtotalCents: number,
): number | null {
  if (delivery === "ATOLYEDEN_TESLIM") return 0;
  if (shipping.freeOverCents !== null && subtotalCents >= shipping.freeOverCents) return 0;
  if (shipping.percent !== null) return Math.round((subtotalCents * shipping.percent) / 100);
  return shipping.feeCents;
}
