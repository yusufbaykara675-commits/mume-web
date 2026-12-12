import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE, getSecretKey } from "@/lib/session-config";
import { LOCALE_COOKIE, LOCALE_HEADER, isLocale, localeForCountry, type Locale } from "@/i18n/config";
import { CURRENCY_COOKIE, CURRENCY_HEADER, currencyForCountry, isCurrency, type Currency } from "@/lib/currency";

const YEAR = 60 * 60 * 24 * 365;

// Yönetim paneli için ilk savunma hattı: oturumu olmayan ziyaretçiyi giriş sayfasına yönlendirir.
// Asıl yetki kontrolü her sayfada ve sunucu işleminde requireAdmin() ile tekrar yapılır.
async function adminGuard(req: NextRequest): Promise<NextResponse | null> {
  if (req.nextUrl.pathname === "/yonetim/giris") return null;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token && process.env.AUTH_SECRET) {
    try {
      await jwtVerify(token, getSecretKey(), { algorithms: ["HS256"] });
      return null;
    } catch {
      // geçersiz/süresi dolmuş oturum
    }
  }
  const url = req.nextUrl.clone();
  url.pathname = "/yonetim/giris";
  url.search = "";
  return NextResponse.redirect(url);
}

/**
 * Dil seçimi: ?lang=en ile gelen bağlantı → ziyaretçinin seçip sakladığı dil →
 * IP'nin ülkesi (Vercel'in x-vercel-ip-country başlığı) → Türkçe.
 */
function resolveLocale(req: NextRequest): { locale: Locale; remember: boolean } {
  const q = req.nextUrl.searchParams.get("lang");
  if (isLocale(q)) return { locale: q, remember: true };
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return { locale: saved, remember: false };
  return { locale: localeForCountry(req.headers.get("x-vercel-ip-country")), remember: false };
}

/** Para birimi: ?cur=USD bağlantısı → ziyaretçinin seçtiği → IP'nin ülkesi → TL. */
function resolveCurrency(req: NextRequest): { currency: Currency; remember: boolean } {
  const q = req.nextUrl.searchParams.get("cur")?.toUpperCase();
  if (isCurrency(q)) return { currency: q, remember: true };
  const saved = req.cookies.get(CURRENCY_COOKIE)?.value;
  if (isCurrency(saved)) return { currency: saved, remember: false };
  return { currency: currencyForCountry(req.headers.get("x-vercel-ip-country")), remember: false };
}

export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/yonetim")) {
    const redirect = await adminGuard(req);
    if (redirect) return redirect;
  }

  const { locale, remember } = resolveLocale(req);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set(LOCALE_HEADER, locale);
  const cur = resolveCurrency(req);
  requestHeaders.set(CURRENCY_HEADER, cur.currency);
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  if (remember) res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  if (cur.remember) res.cookies.set(CURRENCY_COOKIE, cur.currency, { path: "/", maxAge: YEAR, sameSite: "lax" });
  return res;
}

export const config = {
  // Statik dosyalar, görseller ve API dışındaki tüm sayfalar
  matcher: ["/((?!_next/|api/|media/|brand/|photos/|favicon|icon|apple-icon|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};
