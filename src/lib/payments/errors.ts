import "server-only";
import { prisma } from "@/lib/db";

/** Son ödeme başlatma hatasını saklar (iyzico hata mesajı; anahtar veya kart bilgisi içermez). */
export async function recordPaymentError(err: unknown) {
  const message = (err instanceof Error ? err.message : String(err)).slice(0, 300);
  const value = { at: new Date().toISOString(), message };
  await prisma.siteSetting
    .upsert({ where: { key: "payment_last_error" }, update: { value }, create: { key: "payment_last_error", value } })
    .catch(() => undefined);
  return message;
}
