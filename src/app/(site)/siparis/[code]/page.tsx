import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { hasDatabase } from "@/lib/demo";
import { formatPrice } from "@/lib/format";
import { getSetting } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";
import { paymentsEnabled } from "@/lib/payments";
import { finalizeIyzicoToken } from "@/lib/payments/checkout";
import { RetryPaymentButton } from "@/components/forms/RetryPaymentButton";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sipariş Durumu"), robots: { index: false, follow: false } };
}

export default async function OrderStatusPage({ params }: { params: Promise<{ code: string }> }) {
  if (!hasDatabase) notFound();
  const { code } = await params;
  let order = await prisma.order.findUnique({ where: { code: code.slice(0, 20) }, include: { items: true } });
  if (!order) notFound();

  // Dönüş bildirimi kaçtıysa sonucu iyzico'dan bir kez daha sorgula (başarısızlık yazılmaz).
  if (order.paymentMethod === "KART" && order.paymentStatus === "BEKLIYOR" && order.paymentToken && paymentsEnabled()) {
    try {
      await finalizeIyzicoToken(order.paymentToken, { markFailure: false });
      order = (await prisma.order.findUnique({ where: { id: order.id }, include: { items: true } }))!;
    } catch (err) {
      console.error("Sipariş sayfasında iyzico sorgusu başarısız", err);
    }
  }

  const [business, t] = await Promise.all([getSetting("business"), getT()]);
  const wa = whatsappLink(business.whatsapp, `Merhaba, ${order.code} numaralı siparişim hakkında yazıyorum.`);
  const paid = order.paymentStatus === "ODENDI";
  const failed = order.paymentStatus === "BASARISIZ";
  const pending = order.paymentStatus === "BEKLIYOR";
  const isCard = order.paymentMethod === "KART";

  return (
    <div className="container-page max-w-2xl py-12 md:py-16">
      <div className="card p-6 text-center md:p-10">
        <p className="font-serif text-5xl" aria-hidden>{paid ? "🕯️" : failed ? "⚠️" : "⏳"}</p>
        <h1 className="mt-4 text-3xl md:text-4xl">
          {t(!isCard ? "Siparişiniz alındı" : paid ? "Ödemeniz alındı, teşekkürler!" : failed ? "Ödeme tamamlanamadı" : "Ödemeniz kontrol ediliyor")}
        </h1>
        <p className="mt-3 text-ink/70">
          {t("Sipariş numaranız:")} <strong className="tracking-wider text-espresso">{order.code}</strong>
        </p>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          {t(!isCard
            ? "Siparişiniz WhatsApp üzerinden teyit edildikten sonra hazırlanır."
            : paid
              ? "Ödemeniz iyzico tarafından onaylandı. Siparişinizi özenle hazırlayıp sizinle iletişime geçeceğiz."
              : failed
                ? "Kartınızdan çekim yapılmadı. Tekrar deneyebilir veya WhatsApp üzerinden bize ulaşabilirsiniz."
                : "Ödeme sonucunuz henüz kesinleşmedi. Birkaç dakika içinde bu sayfayı yenileyebilirsiniz; kesinleşmeden siparişiniz hazırlanmaz.")}
        </p>

        <ul className="mx-auto mt-6 max-w-sm space-y-1 text-start text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4">
              <span>{i.quantity} × {t(i.productName)}</span>
              <span>{i.unitPriceCents !== null ? formatPrice(i.unitPriceCents * i.quantity) : "—"}</span>
            </li>
          ))}
          {order.shippingCents > 0 && (
            <li className="flex justify-between gap-4"><span>{t("Kargo")}</span><span>{formatPrice(order.shippingCents)}</span></li>
          )}
          <li className="flex justify-between gap-4 border-t border-sand pt-2 font-semibold">
            <span>{t("Toplam")}</span><span>{formatPrice(order.totalCents)}</span>
          </li>
        </ul>

        <div className="mt-8 flex flex-col gap-3">
          {isCard && (failed || pending) && paymentsEnabled() && <RetryPaymentButton code={order.code} />}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">{t("WhatsApp ile bize yazın")}</a>
          )}
          <Link href="/urunler" className="btn-outline w-full">{t("Alışverişe devam et")}</Link>
        </div>
      </div>
    </div>
  );
}
