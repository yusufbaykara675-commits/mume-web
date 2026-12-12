"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CartButton } from "@/components/cart/CartButton";
import { useT } from "@/i18n/client";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CurrencySwitcher } from "@/components/currency/CurrencySwitcher";

const links = [
  { href: "/urunler?kategori=tutsulukler", label: "Tütsülükler" },
  { href: "/urunler?kategori=tasarim-mumlarimiz", label: "Tasarım Mumlarımız" },
  { href: "/urunler", label: "Koleksiyon" },
  { href: "/workshoplar", label: "Workshoplar" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export function Header({ announcement }: { announcement?: string }) {
  const t = useT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ana sayfanın en üstünde menü, tam ekran fotoğrafın üzerinde şeffaf durur
  const overHero = pathname === "/" && !scrolled && !open;

  return (
    <>
      {announcement && (
        <div className="bg-olive px-4 py-2 text-center text-xs font-medium tracking-wide text-cream">{t(announcement)}</div>
      )}
      <header
        data-over-hero={overHero ? "" : undefined}
        className={`sticky top-0 z-40 transition-all duration-500 ${
          open
            ? "bg-ivory"
            : overHero
              ? "header-over-hero bg-transparent"
              : scrolled
                ? "header-over-hero bg-wine/90 shadow-[0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-md"
                : "header-over-hero bg-wine"
        }`}
      >
        <a href="#icerik" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-night focus:px-4 focus:py-2 focus:text-ivory">
          {t("İçeriğe geç")}
        </a>
        <div className="hdr-bar container-page flex h-[72px] items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3" aria-label={t("MuMê Mum Atölyesi ana sayfa")}>
            <Image src="/brand/logo-small.jpg" alt="" width={40} height={52} className="h-12 w-auto rounded-md shadow-sm" priority />
            <span className="whitespace-nowrap leading-none">
              <span className="hdr-logo block font-serif text-2xl font-semibold italic text-espresso">MuMê</span>
              <span className="hdr-sub block text-[10px] font-semibold uppercase tracking-[0.3em] text-sage">{t("Mum Atölyesi")}</span>
            </span>
          </Link>

          <nav aria-label={t("Ana menü")} className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-7">
              {links.map((l) => {
                const active = !l.href.includes("?") && (pathname === l.href || pathname.startsWith(l.href + "/"));
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className={`relative whitespace-nowrap text-sm font-medium transition hover:text-terracotta ${active ? "text-terracotta" : "text-espresso"}`}
                      aria-current={active ? "page" : undefined}
                    >
                      {t(l.label)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <Link href="/workshoplar" className="btn-accent hidden whitespace-nowrap px-5! py-2.5! xl:inline-flex">
              {t("Workshop'a Katıl")}
            </Link>
            <LanguageSwitcher />
            <div className="hidden sm:block">
              <CurrencySwitcher />
            </div>
            <CartButton />
            <button
              className="rounded-full p-2.5 text-espresso hover:bg-sand lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobil-menu"
              aria-label={open ? t("Kapat") : t("Menü")}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        <div
          id="mobil-menu"
          className={`overflow-hidden bg-ivory transition-[max-height] duration-300 lg:hidden ${open ? "max-h-[40rem] border-t border-sand" : "max-h-0"}`}
        >
          <nav aria-label={t("Mobil menü")} className="container-page py-4">
            <ul className="space-y-1">
              {[{ href: "/", label: "Ana Sayfa" }, ...links].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 font-serif text-xl text-espresso hover:bg-sand">
                    {t(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/workshoplar" onClick={() => setOpen(false)} className="btn-accent mt-3 w-full">
              {t("Workshop'a Katıl")}
            </Link>
            <div className="mt-5 border-t border-sand pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink/55">{t("Dil")}</p>
              <LanguageSwitcher variant="list" />
              <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink/55">{t("Para birimi")}</p>
              <CurrencySwitcher variant="list" />
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
