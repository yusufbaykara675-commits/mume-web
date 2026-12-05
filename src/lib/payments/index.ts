import "server-only";
import { iyzicoConfigured, iyzicoIsSandbox } from "./iyzico";

/**
 * Online ödeme anahtarı.
 *
 * Kartla ödeme yalnızca şu durumda açılır:
 *   PAYMENT_PROVIDER=iyzico  ve  IYZICO_API_KEY + IYZICO_SECRET_KEY tanımlı.
 * Aksi hâlde siparişler eskisi gibi WhatsApp üzerinden alınır.
 *
 * KURAL: Bir sipariş yalnızca iyzico'dan sunucu tarafında sorgulanan ve imzası doğrulanan
 * sonuçtan sonra "ODENDI" olarak işaretlenir (bkz. app/api/odeme/iyzico/callback).
 */
export function paymentsEnabled(): boolean {
  return (process.env.PAYMENT_PROVIDER || "").trim().toLowerCase() === "iyzico" && iyzicoConfigured();
}

export function paymentsSandbox(): boolean {
  return paymentsEnabled() && iyzicoIsSandbox();
}
