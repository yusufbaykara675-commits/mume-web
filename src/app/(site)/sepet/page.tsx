import type { Metadata } from "next";
import { CheckoutView } from "@/components/forms/CheckoutView";
import { getSetting } from "@/lib/settings";
import { hasDatabase } from "@/lib/demo";
import { paymentsEnabled, paymentsSandbox } from "@/lib/payments";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sepet"), robots: { index: false, follow: true } };
}

export default async function CartPage() {
  const t = await getT();
  const business = await getSetting("business");
  const shipping = await getSetting("shipping");
  const card = { enabled: paymentsEnabled(), sandbox: paymentsSandbox(), feeCents: shipping.feeCents, freeOverCents: shipping.freeOverCents, percent: shipping.percent, freeFromQty: shipping.freeFromQty };
  return (
    <div className="container-page py-12 md:py-16">
      <h1 className="mb-10 text-5xl">{t("Sepetiniz")}</h1>
      <CheckoutView hasWhatsapp={Boolean(business.whatsapp)} previewMode={!hasDatabase} instagramUrl={business.instagramUrl} card={card} />
    </div>
  );
}
