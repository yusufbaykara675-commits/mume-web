// İstemci ve sunucuda ortak kullanılır.
export type StockInfo = { label: string; tone: "ok" | "low" | "out" | "made"; purchasable: boolean; max: number };

type Translate = (text: string, vars?: Record<string, string | number>) => string;
const same: Translate = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")) : text);

/** Stok durumu; t verilirse etiket ziyaretçinin diline çevrilir. */
export function stockInfo(stock: number | null, t: Translate = same): StockInfo {
  if (stock === null) return { label: t("Siparişe özel üretilir"), tone: "made", purchasable: true, max: 20 };
  if (stock <= 0) return { label: t("Tükendi"), tone: "out", purchasable: false, max: 0 };
  if (stock <= 3) return { label: t("Son {n} adet", { n: stock }), tone: "low", purchasable: true, max: stock };
  return { label: t("Stokta"), tone: "ok", purchasable: true, max: Math.min(stock, 20) };
}
