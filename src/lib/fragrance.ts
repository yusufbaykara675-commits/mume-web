// Koku seçenekleri — Etsy ilanlarındaki listeyle aynı.
// Üründe yönetim panelinden koku girilmemişse, tütsülükler dışındaki tüm ürünlerde bu liste kullanılır.

export const UNSCENTED = "Kokusuz";

export const DEFAULT_SCENTS = [
  "Lavanta",
  "Yasemin",
  "Amber",
  "Vanilya",
  "Sandal Ağacı",
  "Okyanus",
  "Gül",
  "Leylak",
  "Kiraz Çiçeği",
  "Ylang Ylang",
  "Tarçın",
  "Kahve",
  "Çikolata",
  "Portakal",
  "Mandalina",
  "Böğürtlen",
  "Yaban Mersini",
  "Mango",
  "Kavun",
  "Ananas",
  "Şeftali",
  "Yeşil Elma",
];

/** Kokulu seçimde birim fiyata eklenen tutar (kuruş). Etsy ile aynı: +120 TL. */
export const SCENT_SURCHARGE_CENTS = 12000;

const NO_SCENT_CATEGORIES = new Set(["tutsulukler"]);

export function effectiveFragrances(fragrances: string[], categorySlug: string | null | undefined): string[] {
  if (fragrances.length > 0) return fragrances;
  if (categorySlug && NO_SCENT_CATEGORIES.has(categorySlug)) return [];
  return [UNSCENTED, ...DEFAULT_SCENTS];
}

export function fragranceSurchargeCents(fragrance: string | null | undefined): number {
  if (!fragrance || fragrance === UNSCENTED) return 0;
  return SCENT_SURCHARGE_CENTS;
}
