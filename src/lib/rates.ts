import "server-only";
import { unstable_cache } from "next/cache";
import { currencies, type Currency, type Rates } from "./currency";

/**
 * Güncel döviz kurları (1 TL karşılığı). Ücretsiz, anahtarsız kaynaklardan saatte bir
 * yenilenir. Hiçbir kaynağa ulaşılamazsa null döner ve site fiyatları TL gösterir.
 */
const SOURCES: { url: string; pick: (json: unknown) => Record<string, number> | undefined }[] = [
  // fawazahmed0/currency-api — günlük güncellenir, iki ayrı CDN'den sunulur
  {
    url: "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/try.min.json",
    pick: (j) => upper((j as { try?: Record<string, number> })?.try),
  },
  {
    url: "https://latest.currency-api.pages.dev/v1/currencies/try.min.json",
    pick: (j) => upper((j as { try?: Record<string, number> })?.try),
  },
  // ExchangeRate-API açık uç noktası — günlük güncellenir
  {
    url: "https://open.er-api.com/v6/latest/TRY",
    pick: (j) => {
      const r = j as { result?: string; rates?: Record<string, number> };
      return r?.result === "success" ? r.rates : undefined;
    },
  },
];

function upper(m: Record<string, number> | undefined): Record<string, number> | undefined {
  if (!m) return undefined;
  return Object.fromEntries(Object.entries(m).map(([k, v]) => [k.toUpperCase(), v]));
}

async function fetchRates(): Promise<Rates> {
  for (const s of SOURCES) {
    try {
      const res = await fetch(s.url, { cache: "no-store", signal: AbortSignal.timeout(4000) });
      if (!res.ok) continue;
      const raw = s.pick(await res.json());
      if (!raw) continue;
      const rates: Rates = { TRY: 1 };
      for (const c of currencies) {
        const v = Number(raw[c]);
        if (c !== "TRY" && Number.isFinite(v) && v > 0) rates[c] = v;
      }
      // En azından dolar ve euro gelmediyse bu kaynağı güvenilmez say
      if (rates.USD && rates.EUR) return rates;
    } catch {
      // sıradaki kaynağı dene
    }
  }
  // Hata fırlatınca önbelleğe yazılmaz; bir sonraki istekte yeniden denenir
  throw new Error("Döviz kuru alınamadı");
}

const cachedRates = unstable_cache(fetchRates, ["fx-rates-try-v1"], { revalidate: 60 * 60 });

let lastGood: Rates | null = null;

export async function getRates(): Promise<Rates | null> {
  try {
    lastGood = await cachedRates();
  } catch {
    // kaynaklar geçici olarak erişilemezse son başarılı kurla devam et
  }
  return lastGood;
}

/** Ziyaretçinin para birimi için kur; kur yoksa TL'ye düşer. */
export async function getCurrencyRate(currency: Currency): Promise<{ currency: Currency; rate: number }> {
  if (currency === "TRY") return { currency, rate: 1 };
  const rates = await getRates();
  const rate = rates?.[currency];
  return rate ? { currency, rate } : { currency: "TRY", rate: 1 };
}
