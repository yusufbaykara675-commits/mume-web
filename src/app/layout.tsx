import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Naskh_Arabic } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { getI18n } from "@/i18n/server";
import { LocaleProvider } from "@/i18n/client";
import { isRtl, ogLocale } from "@/i18n/config";
import { uiMessages } from "@/i18n/messages";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

// Arapça metinler için (yalnızca Arapça karakter içeren sayfalarda indirilir)
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const site = t("MuMê Mum Atölyesi");
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${site} | ${t("El Yapımı Tasarım Mumlar · Van")}`,
      template: `%s | ${site}`,
    },
    description: t(
      "Van'da el yapımı çiçek tasarımlı, dekoratif ve kişiye özel mumlar. Hediyelik mumlar ve mum yapım workshopları — MuMê Mum Atölyesi.",
    ),
    applicationName: site,
    openGraph: {
      type: "website",
      locale: ogLocale[locale],
      siteName: site,
      images: [{ url: "/brand/og.jpg", width: 1200, height: 630, alt: site }],
    },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/" },
    other: { "p:domain_verify": "f1c9a97a98e30d898ce6c684c4782b7b" },
  };
}

export const viewport: Viewport = {
  themeColor: "#6a0a17",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getI18n();
  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      className={`${cormorant.variable} ${manrope.variable} ${naskh.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Kaydırma animasyonları yalnızca JavaScript çalışıyorsa içeriği gizler */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <LocaleProvider locale={locale} messages={uiMessages[locale]}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
