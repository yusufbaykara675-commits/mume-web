import { paymentsEnabled, paymentsSandbox } from "@/lib/payments";

/** Kartla ödemenin açık olup olmadığını ve modunu gösterir (anahtar bilgisi içermez). */
export function GET() {
  const on = paymentsEnabled();
  return Response.json({ kartliOdeme: on, mod: on ? (paymentsSandbox() ? "test" : "canli") : null }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
