import "server-only";
import { prisma } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { SITE_URL } from "@/lib/site";
import { initializeCheckoutForm, retrieveCheckoutForm } from "./iyzico";
import { notifyOwner } from "@/lib/notify";
import { formatPrice } from "@/lib/format";

type OrderForPayment = {
  id: string;
  code: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string | null;
  address: string | null;
  totalCents: number;
  shippingCents: number;
  items: { id: string; productName: string; unitPriceCents: number | null; quantity: number }[];
};

/** "0532 123 45 67" → "+905321234567" */
export function toGsm(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("90")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  return `+90${d}`;
}

/** iyzico ödeme sayfasını başlatır, token'ı siparişe yazar ve ödeme sayfası adresini döner. */
export async function startIyzicoPayment(order: OrderForPayment, ip: string): Promise<string> {
  if (!order.email) throw new Error("Kartla ödeme için e-posta gerekli.");
  if (order.items.some((i) => i.unitPriceCents === null)) throw new Error("Fiyatsız ürün içeren sipariş kartla ödenemez.");
  const business = await getSetting("business");
  const parts = order.customerName.trim().split(/\s+/);
  const name = parts[0];
  const surname = parts.slice(1).join(" ") || parts[0];
  const items = order.items.map((i) => ({
    id: i.id,
    name: i.productName,
    category: "El yapımı ürün",
    totalCents: (i.unitPriceCents ?? 0) * i.quantity,
  }));
  if (order.shippingCents > 0) items.push({ id: "KARGO", name: "Kargo", category: "Kargo", totalCents: order.shippingCents });
  const workshopAddress = [business.addressLine, business.district, business.city].filter(Boolean).join(", ") || "Van";

  const { token, paymentPageUrl } = await initializeCheckoutForm({
    orderCode: order.code,
    totalCents: order.totalCents,
    callbackUrl: `${SITE_URL}/api/odeme/iyzico/callback`,
    buyer: {
      id: order.id,
      name,
      surname,
      email: order.email,
      gsmNumber: toGsm(order.phone),
      ip: /^[\d.:a-fA-F]+$/.test(ip) ? ip : "127.0.0.1",
      city: order.city || business.city || "Van",
      address: order.address || workshopAddress,
    },
    items,
  });
  await prisma.order.update({ where: { id: order.id }, data: { paymentToken: token, paymentStatus: "BEKLIYOR", paymentProvider: "iyzico" } });
  return paymentPageUrl;
}

/**
 * Token ile ödeme sonucunu iyzico'dan sorgular, imzayı ve tutarı doğrular, siparişi günceller.
 * markFailure=false iken başarısız/eksik sonuç siparişe yazılmaz (ör. müşteri hâlâ ödeme sayfasındayken).
 */
export async function finalizeIyzicoToken(token: string, { markFailure = true } = {}): Promise<{ code: string } | null> {
  const order = await prisma.order.findFirst({ where: { paymentToken: token } });
  if (!order) return null;
  if (order.paymentStatus === "ODENDI") return { code: order.code };

  const r = await retrieveCheckoutForm(token);
  const note = (text: string) => [order.adminNote, `[${new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}] ${text}`].filter(Boolean).join("\n");

  if (!r.paid) {
    if (markFailure) {
      await prisma.order.updateMany({
        where: { id: order.id, paymentStatus: { not: "ODENDI" } },
        data: { paymentStatus: "BASARISIZ", adminNote: note(`iyzico: ödeme tamamlanmadı${r.errorMessage ? ` (${r.errorMessage})` : ""}`) },
      });
    }
    return { code: order.code };
  }

  const matches =
    r.basketId === order.code &&
    r.conversationId === order.code &&
    r.currency === "TRY" &&
    r.priceCents === order.totalCents &&
    (r.paidPriceCents ?? 0) >= order.totalCents;
  if (!matches) {
    console.error("iyzico sonucu siparişle eşleşmiyor", { code: order.code, r });
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "BEKLIYOR", paymentReference: r.paymentId, adminNote: note("iyzico: ödeme alındı görünüyor ancak tutar/sipariş eşleşmedi — iyzico panelinden kontrol edin.") },
    });
    return { code: order.code };
  }

  const fraud = r.fraudStatus;
  const status = fraud === -1 ? "BASARISIZ" : fraud === 0 ? "BEKLIYOR" : "ODENDI";
  let stockNote = "";
  const changed = await prisma.$transaction(async (tx) => {
    const res = await tx.order.updateMany({
      where: { id: order.id, paymentStatus: { not: "ODENDI" } },
      data: { paymentStatus: status, paymentReference: r.paymentId },
    });
    if (res.count === 0) return false; // aynı anda başka bir istek işledi
    let stockDeducted = order.stockDeducted;
    let orderStatus = order.status;
    // Ödemesi kesinleşen sipariş onaylanır ve stoğu düşülür (stok takibi olan ürünlerde).
    if (status === "ODENDI" && !order.stockDeducted) {
      const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
      for (const item of items) {
        if (!item.productId) continue;
        const p = await tx.product.findUnique({ where: { id: item.productId } });
        if (!p || p.stock === null) continue;
        if (p.stock < item.quantity) stockNote += ` "${p.name}" stoğu yetersizdi (${p.stock}).`;
        await tx.product.update({ where: { id: p.id }, data: { stock: Math.max(0, p.stock - item.quantity) } });
      }
      stockDeducted = true;
      if (orderStatus === "YENI") orderStatus = "ONAYLANDI";
    }
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: orderStatus,
        stockDeducted,
        adminNote:
          fraud === 0
            ? note("iyzico: ödeme alındı, dolandırıcılık incelemesinde. Onaylanmadan kargolamayın.")
            : fraud === -1
              ? note("iyzico: ödeme dolandırıcılık kontrolünde reddedildi.")
              : note(`iyzico: ödeme alındı (paymentId ${r.paymentId}).${stockNote}`),
      },
    });
    return true;
  });
  if (changed && status !== "BASARISIZ") {
    await notifyOwner(`Yeni kartlı sipariş ${order.code} — ${formatPrice(order.totalCents)}`, [
      `Sipariş: ${order.code}`,
      `Durum: ${status === "ODENDI" ? "Ödendi (iyzico onaylı)" : "Ödeme incelemede — kargolamadan önce iyzico panelini kontrol edin"}`,
      `Müşteri: ${order.customerName} · ${order.phone}`,
      `Tutar: ${formatPrice(order.totalCents)}`,
      `Teslimat: ${order.deliveryMethod === "KARGO" ? `Kargo — ${order.city ?? ""} ${order.address ?? ""}` : "Atölyeden teslim"}`,
      ...(stockNote ? [`Stok uyarısı:${stockNote}`] : []),
      "",
      `Yönetim paneli: ${SITE_URL}/yonetim/siparisler`,
    ]);
  }
  return { code: order.code };
}
