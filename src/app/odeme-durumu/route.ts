import { paymentsEnabled, paymentsSandbox } from "@/lib/payments";
import { prisma } from "@/lib/db";

/** Kartla ödemenin durumu ve son başlatma hatası (anahtar veya kart bilgisi içermez). */
export async function GET() {
  const on = paymentsEnabled();
  const last = await prisma.siteSetting.findUnique({ where: { key: "payment_last_error" } }).catch(() => null);
  return Response.json(
    { kartliOdeme: on, mod: on ? (paymentsSandbox() ? "test" : "canli") : null, sonHata: last?.value ?? null },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
