import { NextResponse } from "next/server";
import { paymentsEnabled } from "@/lib/payments";
import { finalizeIyzicoToken } from "@/lib/payments/checkout";
import { prisma } from "@/lib/db";

/**
 * iyzico ödeme sayfasından dönüş: müşteri tarayıcısı buraya POST ile `token` getirir.
 * Token'a güvenilmez; sonuç iyzico'dan sunucu tarafında sorgulanıp imzası doğrulanır.
 */
export async function POST(req: Request) {
  const home = new URL("/", req.url);
  if (!paymentsEnabled()) return NextResponse.redirect(home, 303);

  const raw = await req.text();
  let token = new URLSearchParams(raw).get("token") ?? "";
  if (!token) {
    try {
      token = String((JSON.parse(raw) as { token?: string }).token ?? "");
    } catch {
      /* boş */
    }
  }
  if (!token || token.length > 200) return NextResponse.redirect(home, 303);

  try {
    const res = await finalizeIyzicoToken(token);
    return NextResponse.redirect(new URL(res ? `/siparis/${res.code}` : "/", req.url), 303);
  } catch (err) {
    console.error("iyzico dönüşü işlenemedi", err);
    const order = await prisma.order.findUnique({ where: { paymentToken: token }, select: { code: true } });
    return NextResponse.redirect(new URL(order ? `/siparis/${order.code}` : "/", req.url), 303);
  }
}

export function GET(req: Request) {
  return NextResponse.redirect(new URL("/", req.url), 303);
}
