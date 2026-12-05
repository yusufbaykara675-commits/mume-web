import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * iyzico Ortak Ödeme Sayfası (Checkout Form) istemcisi — resmî SDK yerine doğrudan REST.
 *
 * Akış:
 *  1) initializeCheckoutForm → iyzico'nun güvenli ödeme sayfası adresi (paymentPageUrl) ve token
 *  2) Müşteri kartını iyzico sayfasında girer (kart bilgisi sitemize hiç gelmez)
 *  3) iyzico, müşteriyi callbackUrl'e POST ile token göndererek geri yollar
 *  4) retrieveCheckoutForm(token) ile sonuç iyzico'dan sunucu tarafında sorgulanır ve
 *     yanıt imzası doğrulanır. Sipariş YALNIZCA bu doğrulamadan sonra "ödendi" olur.
 *
 * Belgeler: docs.iyzico.com — HMACSHA256 kimlik doğrulama, CF başlatma/sorgulama, imza doğrulama.
 * Ortam değişkenleri: IYZICO_API_KEY, IYZICO_SECRET_KEY, IYZICO_BASE_URL
 *   (test: https://sandbox-api.iyzipay.com — canlı: https://api.iyzipay.com)
 */

export const IYZICO_SANDBOX_URL = "https://sandbox-api.iyzipay.com";

function config() {
  const apiKey = process.env.IYZICO_API_KEY?.trim();
  const secretKey = process.env.IYZICO_SECRET_KEY?.trim();
  const baseUrl = (process.env.IYZICO_BASE_URL?.trim() || IYZICO_SANDBOX_URL).replace(/\/$/, "");
  if (!apiKey || !secretKey) throw new Error("iyzico anahtarları tanımlı değil (IYZICO_API_KEY / IYZICO_SECRET_KEY).");
  if (!/^https:\/\/(sandbox-)?api\.iyzipay\.com$/.test(baseUrl)) throw new Error("IYZICO_BASE_URL geçersiz.");
  return { apiKey, secretKey, baseUrl };
}

export function iyzicoConfigured(): boolean {
  return Boolean(process.env.IYZICO_API_KEY?.trim() && process.env.IYZICO_SECRET_KEY?.trim());
}

export function iyzicoIsSandbox(): boolean {
  return (process.env.IYZICO_BASE_URL?.trim() || IYZICO_SANDBOX_URL).includes("sandbox");
}

/** Kuruş → iyzico fiyat metni ("450", "12.5"). */
export function toIyzicoPrice(cents: number): string {
  return (cents / 100).toFixed(2).replace(/\.?0+$/, "");
}

/** iyzico fiyatını kuruşa çevirir (number veya metin gelebilir). */
export function fromIyzicoPrice(v: unknown): number {
  const n = typeof v === "number" ? v : Number(String(v));
  if (!Number.isFinite(n)) throw new Error("Geçersiz tutar");
  return Math.round(n * 100);
}

/** İmza hesabında fiyatların sondaki sıfırları atılır ("50.00" → "50", "10.510" → "10.51"). */
function normalizePrice(v: unknown): string {
  const s = String(v);
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
}

function hmacHex(secret: string, data: string) {
  return createHmac("sha256", secret).update(data, "utf8").digest("hex");
}

function safeEqualHex(a: string, b: string) {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

async function call<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const { apiKey, secretKey, baseUrl } = config();
  const json = JSON.stringify(body);
  const randomKey = `${Date.now()}${randomBytes(6).toString("hex")}`;
  const signature = hmacHex(secretKey, randomKey + path + json);
  const auth = Buffer.from(`apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`, "utf8").toString("base64");
  const res = await fetch(baseUrl + path, {
    method: "POST",
    headers: {
      Authorization: `IYZWSv2 ${auth}`,
      "x-iyzi-rnd": randomKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: json,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const data = (await res.json().catch(() => null)) as T | null;
  if (!data) throw new Error(`iyzico yanıtı okunamadı (HTTP ${res.status})`);
  return data;
}

type IyzicoBase = { status: "success" | "failure"; errorCode?: string; errorMessage?: string; conversationId?: string; signature?: string };

export type CheckoutInitInput = {
  orderCode: string; // conversationId ve basketId olarak kullanılır
  totalCents: number;
  callbackUrl: string;
  buyer: { id: string; name: string; surname: string; email: string; gsmNumber: string; ip: string; city: string; address: string };
  items: { id: string; name: string; category: string; totalCents: number }[];
};

export async function initializeCheckoutForm(input: CheckoutInitInput): Promise<{ token: string; paymentPageUrl: string }> {
  const { secretKey } = config();
  const sum = input.items.reduce((a, i) => a + i.totalCents, 0);
  if (sum !== input.totalCents || input.totalCents <= 0) throw new Error("Sepet tutarı ile kalemler toplamı uyuşmuyor.");

  const address = { contactName: `${input.buyer.name} ${input.buyer.surname}`, city: input.buyer.city, country: "Turkey", address: input.buyer.address };
  const body = {
    locale: "tr",
    conversationId: input.orderCode,
    price: toIyzicoPrice(input.totalCents),
    paidPrice: toIyzicoPrice(input.totalCents),
    currency: "TRY",
    basketId: input.orderCode,
    paymentGroup: "PRODUCT",
    callbackUrl: input.callbackUrl,
    buyer: {
      id: input.buyer.id,
      name: input.buyer.name,
      surname: input.buyer.surname,
      // TC kimlik numarası sitede toplanmıyor; iyzico'nun kabul ettiği varsayılan değer gönderilir.
      // iyzico hesabınız gerçek TCKN isterse sepete TCKN alanı eklenmelidir.
      identityNumber: "11111111111",
      email: input.buyer.email,
      gsmNumber: input.buyer.gsmNumber,
      registrationAddress: input.buyer.address,
      city: input.buyer.city,
      country: "Turkey",
      ip: input.buyer.ip,
    },
    shippingAddress: address,
    billingAddress: address,
    basketItems: input.items.map((i) => ({
      id: i.id,
      name: i.name.slice(0, 100),
      category1: i.category.slice(0, 60),
      itemType: "PHYSICAL",
      price: toIyzicoPrice(i.totalCents),
    })),
  };

  const res = await call<IyzicoBase & { token?: string; paymentPageUrl?: string }>(
    "/payment/iyzipos/checkoutform/initialize/auth/ecom",
    body,
  );
  if (res.status !== "success" || !res.token || !res.paymentPageUrl) {
    throw new Error(`iyzico ödeme formu başlatılamadı: ${res.errorCode ?? ""} ${res.errorMessage ?? ""}`.trim());
  }
  // Yanıt imzası: conversationId:token
  if (res.signature) {
    const expected = hmacHex(secretKey, [res.conversationId, res.token].join(":"));
    if (!safeEqualHex(expected, res.signature)) console.warn("iyzico başlatma yanıtı imzası eşleşmedi (para hareketi yok, devam ediliyor)");
  }
  // Ör. https://cpp.iyzipay.com?token=...&lang=tr — yalnızca iyzico alan adlarına yönlendir.
  let host = "";
  try {
    const u = new URL(res.paymentPageUrl);
    host = u.protocol === "https:" ? u.hostname : "";
  } catch {
    /* geçersiz adres */
  }
  if (!(host === "iyzipay.com" || host.endsWith(".iyzipay.com") || host === "iyzico.com" || host.endsWith(".iyzico.com")))
    throw new Error(`Beklenmeyen ödeme sayfası adresi (${host || "geçersiz"}).`);
  return { token: res.token, paymentPageUrl: res.paymentPageUrl };
}

export type CheckoutResult = {
  paid: boolean; // iyzico ödemeyi başarılı bildirdi ve imza doğrulandı
  fraudStatus: number | null; // 1 onaylı, 0 incelemede, -1 reddedildi
  paymentId: string | null;
  basketId: string | null;
  conversationId: string | null;
  priceCents: number | null;
  paidPriceCents: number | null;
  currency: string | null;
  errorMessage: string | null;
};

export async function retrieveCheckoutForm(token: string): Promise<CheckoutResult> {
  const { secretKey } = config();
  const res = await call<
    IyzicoBase & {
      paymentStatus?: string;
      paymentId?: string | number;
      currency?: string;
      basketId?: string;
      paidPrice?: number | string;
      price?: number | string;
      token?: string;
      fraudStatus?: number;
    }
  >("/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", token });

  const base: CheckoutResult = {
    paid: false,
    fraudStatus: typeof res.fraudStatus === "number" ? res.fraudStatus : null,
    paymentId: res.paymentId != null ? String(res.paymentId) : null,
    basketId: res.basketId ?? null,
    conversationId: res.conversationId ?? null,
    priceCents: res.price != null ? fromIyzicoPrice(res.price) : null,
    paidPriceCents: res.paidPrice != null ? fromIyzicoPrice(res.paidPrice) : null,
    currency: res.currency ?? null,
    errorMessage: res.errorMessage ?? null,
  };
  if (res.status !== "success" || res.paymentStatus !== "SUCCESS") return base;

  // Yanıt imzası: paymentStatus:paymentId:currency:basketId:conversationId:paidPrice:price:token
  if (!res.signature) throw new Error("iyzico sonuç yanıtında imza yok.");
  const data = [
    res.paymentStatus,
    res.paymentId,
    res.currency,
    res.basketId,
    res.conversationId,
    normalizePrice(res.paidPrice),
    normalizePrice(res.price),
    res.token,
  ].join(":");
  if (!safeEqualHex(hmacHex(secretKey, data), res.signature)) throw new Error("iyzico sonuç yanıtının imzası doğrulanamadı.");
  if (res.token !== token) throw new Error("iyzico yanıtındaki token eşleşmiyor.");
  return { ...base, paid: true };
}
