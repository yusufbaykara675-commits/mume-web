import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { hasDatabase } from "@/lib/demo";
import { getCategories, getFeaturedProducts, getUpcomingWorkshops } from "@/lib/catalog";
import { getSettings, mapsEmbedUrl, mapsLink } from "@/lib/settings";
import { toParagraphs } from "@/lib/text";
import { whatsappLink } from "@/lib/whatsapp";
import { ProductCard } from "@/components/site/ProductCard";
import { WorkshopCard } from "@/components/site/WorkshopCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { getI18n } from "@/i18n/server";
import { FaqSection, HowToOrder } from "@/components/site/InfoSections";

export async function generateMetadata(): Promise<Metadata> {
  const [{ seo }, { t }] = await Promise.all([getSettings(["seo"]), getI18n()]);
  return { description: t(seo.homeDescription), alternates: { canonical: "/" } };
}

// Hero'da yükselen ışık zerreleri (sabit değerler: sunucu/istemci aynı çıktıyı üretir)
const EMBERS = [
  { left: "18%", t: "7s", delay: "0s", dx: "18px", size: 5 },
  { left: "32%", t: "9s", delay: "1.6s", dx: "-22px", size: 4 },
  { left: "44%", t: "6.5s", delay: "3.1s", dx: "12px", size: 6 },
  { left: "53%", t: "8s", delay: "0.8s", dx: "-10px", size: 4 },
  { left: "61%", t: "7.5s", delay: "2.4s", dx: "26px", size: 5 },
  { left: "70%", t: "10s", delay: "4s", dx: "-16px", size: 3 },
  { left: "78%", t: "8.5s", delay: "1.1s", dx: "14px", size: 5 },
  { left: "86%", t: "9.5s", delay: "3.6s", dx: "-24px", size: 4 },
];

const MARQUEE = ["Elde dökülür", "Van'da üretilir", "Kişiye özel tasarım", "Hediyeye hazır paket", "Mum yapım workshopları", "WhatsApp ile kolay sipariş"];

// Panelde kategori görseli yüklenmemişse kullanılacak atölye fotoğrafları
const CATEGORY_PHOTOS: Record<string, string> = {
  "cicek-tasarimli-mumlar": "/photos/cicek-bahcesi-kase.webp",
  "dekoratif-mumlar": "/photos/heykel-mumlar.webp",
  "kisiye-ozel-mumlar": "/photos/kalp-mum-seti.webp",
  "hediyelik-mumlar": "/photos/papatya-kase.webp",
  "ozel-gun-ve-organizasyon-mumlari": "/photos/acmis-gul-mum.webp",
  tutsulukler: "/photos/lotus-selale-geri-akis-tutsuluk.webp",
  "tasarim-mumlarimiz": "/photos/gozu-bagli-kadin-mum-uclusu.webp",
};
const FALLBACK_PHOTOS = ["/photos/tarot-gunes.webp", "/photos/deniz-jel-mumlar.webp", "/photos/kaktus-mum.webp", "/photos/kar-tanesi-kase.webp"];

const OCCASIONS = ["Doğum günü", "Öğretmenler Günü", "Söz & nişan", "Yeni ev", "Anneler Günü", "Sevgililer Günü", "Kurumsal hediye", "Baby shower"];

export default async function HomePage() {
  const [settings, products, categories, workshops, testimonials] = await Promise.all([
    getSettings(["home", "business", "hours", "instagram"]),
    getFeaturedProducts(8),
    getCategories(),
    getUpcomingWorkshops(2),
    hasDatabase
      ? prisma.testimonial.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" }, take: 6 })
      : Promise.resolve([]),
  ]);
  const { home, business, hours, instagram } = settings;
  const { t } = await getI18n();
  const wa = whatsappLink(business.whatsapp, "Merhaba MuMê, kişiye özel mum hakkında bilgi almak istiyorum.");
  // Başlık virgülden satırlara bölünür; çeviride kullanılan virgül (ör. Arapça "،") korunur
  const heroTitle = t(home.heroTitle);
  const comma = heroTitle.includes("،") ? "،" : ",";
  const titleParts = heroTitle.split(comma).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      {/* HERO — tam ekran, mum ışığında sinematik açılış */}
      <section className="relative -mt-[72px] flex min-h-[100svh] items-end overflow-hidden bg-night text-ivory">
        <div className="kenburns absolute inset-0">
          <Image src={home.heroImage} alt={t(home.heroImageAlt)} fill priority sizes="100vw" className="object-cover" />
        </div>
        <div aria-hidden className="hero-shade absolute inset-0" />
        {EMBERS.map((e, i) => (
          <span
            key={i}
            aria-hidden
            className="ember"
            style={{
              left: e.left,
              width: e.size,
              height: e.size,
              ["--t" as string]: e.t,
              ["--delay" as string]: e.delay,
              ["--dx" as string]: e.dx,
            }}
          />
        ))}

        <div className="container-page relative grid w-full gap-10 pb-14 pt-36 md:pb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="hero-fade mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-flame" style={{ ["--d" as string]: "0.05s" }}>
              <span className="flicker inline-block h-2 w-2 rounded-full bg-flame shadow-[0_0_14px_5px_rgb(238_208_148/0.7)]" />
              {t(home.heroEyebrow)}
            </p>
            <h1 className="text-[3.1rem] font-medium leading-[0.95] text-ivory sm:text-7xl lg:text-[6.5rem]">
              {titleParts.map((part, i) => (
                <span key={i} className="hero-line" style={{ ["--i" as string]: i }}>
                  <span className={i === titleParts.length - 1 && titleParts.length > 1 ? "italic text-flame" : ""}>
                    {part}
                    {i < titleParts.length - 1 ? comma : ""}
                  </span>
                </span>
              ))}
            </h1>
            <p className="hero-fade mt-7 max-w-xl text-base leading-relaxed text-ivory/80 md:text-lg" style={{ ["--d" as string]: "0.45s" }}>
              {t(home.heroText)}
            </p>
            <div className="hero-fade mt-10 flex flex-col gap-3 sm:flex-row" style={{ ["--d" as string]: "0.65s" }}>
              <Link href="/urunler" className="btn-light">
                {t("Koleksiyonu Keşfet")} <span className="rtl-flip" aria-hidden>→</span>
              </Link>
              <Link href="/workshoplar" className="btn-ghost-light">
                {t("Workshop'a Katıl")}
              </Link>
            </div>
          </div>

          <div className="hero-fade hidden lg:col-span-4 lg:flex lg:flex-col lg:items-end lg:gap-8" style={{ ["--d" as string]: "0.9s" }}>
            <Link
              href="/urunler?kategori=cicek-tasarimli-mumlar"
              className="group flex w-72 items-center gap-4 rounded-2xl border border-ivory/15 bg-ivory/10 p-3 backdrop-blur-md transition hover:-translate-y-1 hover:bg-ivory/15"
            >
              <span className="relative block h-20 w-20 flex-none overflow-hidden rounded-xl">
                <Image src="/photos/cicek-bahcesi-kase.webp" alt="" fill sizes="80px" className="object-cover transition duration-700 group-hover:scale-110" />
              </span>
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-flame">{t("Öne çıkan")}</span>
                <span className="mt-1 block font-serif text-xl leading-tight text-ivory">{t("Çiçekli kase mumlar")}</span>
                <span className="mt-1 block text-xs text-ivory/70 transition group-hover:text-flame">{t("Koleksiyonu gör")} <span className="rtl-flip" aria-hidden>→</span></span>
              </span>
            </Link>
            <div className="flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-ivory/60">
              <span>{t("Kaydır")}</span>
              <span className="scroll-cue" aria-hidden />
            </div>
          </div>
        </div>
      </section>

      {/* KAYAN ŞERİT */}
      <div className="marquee bg-gradient-to-r from-blood via-terracotta to-plum py-4 text-ivory" aria-hidden>
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap text-sm font-semibold uppercase tracking-[0.28em]">
              {t(m)}
              <svg width="14" height="18" viewBox="0 0 14 18" className="text-flame" fill="currentColor"><path d="M7 0c2 4 6 6.5 6 11a6 6 0 01-12 0C1 6.5 5 4 7 0z" /></svg>
            </span>
          ))}
        </div>
      </div>

      {/* KATEGORİLER — fotoğraflı kartlar */}
      {categories.length > 0 && (
        <section aria-labelledby="kategoriler" className="container-page pt-20 md:pt-28">
          <div data-reveal="up" className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow mb-3">{t("Koleksiyonlar")}</p>
              <h2 id="kategoriler" className="text-4xl leading-[1.05] md:text-6xl">
                {t("Işığını")} <span className="italic text-terracotta">{t("seç")}</span>
              </h2>
            </div>
            <p className="max-w-sm text-ink/70">{t("Heykelsi formlardan çiçekli kaselere, tütsülüklerden kişiye özel tasarımlara.")}</p>
          </div>
          <ul
            data-stagger="90"
            data-stagger-type="zoom"
            className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:grid-rows-2 md:overflow-visible md:px-0 md:pb-0 lg:h-[40rem]"
          >
            {categories.slice(0, 5).map((c, i) => (
              <li
                key={c.id}
                className={`w-[72vw] flex-none snap-start sm:w-[45vw] md:w-auto ${i === 0 ? "md:col-span-2 md:row-span-2" : ""}`}
              >
                <Link href={`/urunler?kategori=${c.slug}`} className="cat-tile aspect-[3/4] h-full md:aspect-auto md:min-h-[16rem]">
                  <Image
                    src={c.imageUrl || CATEGORY_PHOTOS[c.slug] || FALLBACK_PHOTOS[i % FALLBACK_PHOTOS.length]}
                    alt=""
                    fill
                    sizes={i === 0 ? "(max-width: 768px) 72vw, 50vw" : "(max-width: 768px) 72vw, 25vw"}
                    className="object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5 md:p-6">
                    <span>
                      <span className={`block font-serif leading-tight text-ivory ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}>{t(c.name)}</span>
                      {i === 0 && c.description && <span className="mt-2 block max-w-sm text-sm text-ivory/75">{t(c.description)}</span>}
                    </span>
                    <span className="cat-arrow rtl-flip flex h-10 w-10 flex-none items-center justify-center rounded-full bg-ivory/90 text-espresso" aria-hidden>
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {categories.length > 5 && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {categories.slice(5).map((c) => (
                <Link key={c.id} href={`/urunler?kategori=${c.slug}`} className="rounded-full border border-beige px-5 py-2.5 text-sm font-medium text-espresso transition hover:border-terracotta hover:text-terracotta">
                  {t(c.name)}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ÖNE ÇIKAN ÜRÜNLER */}
      <section className="container-page py-20 md:py-28">
        <div data-reveal="up">
          <SectionHeading eyebrow={t("Yeni gelenler")} title={t("Atölyeden taze çıkanlar")} text={t("Her biri elde dökülen, birbirinden biraz farklı mumlar.")} action={{ href: "/urunler", label: t("Tümünü Gör") }} />
        </div>
        {products.length ? (
          <div data-stagger="90" className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </div>
        ) : (
          <p className="text-ink/60">{t("Ürünler çok yakında burada.")}</p>
        )}
      </section>

      {/* HEDİYE BANDI */}
      <section className="grain relative overflow-hidden bg-olive text-cream">
        <div aria-hidden className="pointer-events-none absolute -left-32 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(238_208_148/0.35),transparent_65%)]" />
        <div className="container-page relative grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div data-reveal="left">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-flame">{t("Kişiye özel")}</p>
            <h2 className="text-4xl text-cream md:text-5xl">{t(home.giftTitle)}</h2>
            <p className="mt-5 max-w-lg leading-relaxed text-cream/80">{t(home.giftText)}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/urunler?kategori=kisiye-ozel-mumlar" className="btn bg-cream px-6 py-3 text-espresso hover:bg-flame">
                {t("Kişiye Özel Mumlar")}
              </Link>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn border border-cream/40 px-6 py-3 text-cream hover:bg-cream/10">
                  {t("WhatsApp'tan Sor")}
                </a>
              )}
            </div>
          </div>
          <div data-reveal="zoom" className="relative mx-auto w-full max-w-md pb-10 pl-10 sm:pl-16">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)]" data-parallax="0.06">
              <Image src="/photos/papatya-kase.webp" alt={t("Papatya buketi kase mum")} fill sizes="(max-width: 768px) 90vw, 448px" className="object-cover" />
            </div>
            <div className="absolute bottom-0 left-0 aspect-square w-[45%] overflow-hidden rounded-[1.5rem] border-[6px] border-olive shadow-[0_24px_50px_-18px_rgb(0_0_0/0.55)]" data-parallax="-0.04">
              <Image src="/photos/kalp-mum-seti.webp" alt={t("Kalp mum seti")} fill sizes="200px" className="object-cover" />
            </div>
            <span className="absolute -right-2 top-6 rotate-6 rounded-full bg-flame px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-espresso shadow-lg">{t("İsim · Tarih · Not")}</span>
          </div>
        </div>
        <div className="marquee relative border-t border-cream/15 py-5" aria-hidden>
          <div className="marquee-track">
            {[...OCCASIONS, ...OCCASIONS].map((o, i) => (
              <span key={i} className="flex items-center gap-12 whitespace-nowrap font-serif text-2xl italic text-cream/85 md:text-3xl">
                {t(o)} <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              </span>
            ))}
          </div>
        </div>
      </section>

      <HowToOrder />

      {/* WORKSHOPLAR */}
      <section className="container-page py-20 md:py-28">
        <div data-reveal="up">
          <SectionHeading
            eyebrow={t("Mum yapım workshopları")}
            title={t("Kendi mumunu tasarla")}
            text={t("Sıcak bir atölye ortamında, adım adım kendi mumunuzu döküyor ve süslüyorsunuz.")}
            action={{ href: "/workshoplar", label: t("Tüm workshoplar") }}
          />
        </div>
        {workshops.length ? (
          <div className="space-y-8">
            {workshops.map((w) => (
              <div key={w.id} data-reveal="up">
                <WorkshopCard workshop={w} />
              </div>
            ))}
          </div>
        ) : (
          <div data-reveal="up" className="card p-10 text-center">
            <p className="font-serif text-2xl">{t("Yeni workshop tarihleri çok yakında.")}</p>
            <p className="mt-2 text-ink/70">{t("Duyurular için Instagram hesabımızı takip edin.")}</p>
          </div>
        )}
      </section>

      {/* HİKÂYE — gece, mum ışığı */}
      <section className="grain relative overflow-hidden bg-night py-20 text-cream md:py-28">
        <div className="container-page relative grid items-center gap-12 md:grid-cols-2">
          <div data-reveal="zoom" className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_30px_70px_-25px_rgb(0_0_0/0.7)]">
            <div className="absolute -inset-[8%]" data-parallax="0.08">
              <Image src={home.storyImage} alt={t("Mum ışığında MuMê atölyesi")} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
            </div>
          </div>
          <div data-reveal="right">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-flame">{t("Hikâyemiz")}</p>
            <h2 className="text-4xl leading-tight text-cream md:text-5xl">{t(home.storyTitle)}</h2>
            <div className="mt-6 space-y-4 leading-relaxed text-cream/80">
              {toParagraphs(t(home.storyText)).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <Link href="/hakkimizda" className="btn mt-8 border border-cream/35 px-6 py-3 text-cream hover:bg-cream/10">
              {t("Bizi Tanıyın")}
            </Link>
          </div>
        </div>
      </section>

      {/* YORUMLAR — yalnızca yayınlanmış gerçek yorum varsa görünür */}
      {testimonials.length > 0 && (
        <section className="container-page py-20 md:py-28">
          <div data-reveal="up">
            <SectionHeading eyebrow={t("Sizden gelenler")} title={t("Mum ışığında güzel sözler")} align="center" />
          </div>
          <div data-stagger="120" className="grid gap-6 md:grid-cols-3">
            {testimonials.map((tm) => (
              <figure key={tm.id} className="card p-7">
                <blockquote className="font-serif text-xl italic leading-relaxed text-espresso">“{tm.text}”</blockquote>
                <figcaption className="mt-4 text-sm text-ink/70">
                  — {tm.authorName}
                  {tm.source ? <span className="text-ink/45"> · {tm.source}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <FaqSection />

      {/* INSTAGRAM */}
      <section className="container-page py-20 md:py-24">
        <div data-reveal="up">
          <SectionHeading
            eyebrow="Instagram"
            title={business.instagramHandle}
            text={t("Atölyeden kareler, yeni tasarımlar ve workshop anları.")}
            action={{ href: business.instagramUrl, label: t("Instagram'da takip et") }}
          />
        </div>
        {instagram.posts.length ? (
          <div data-stagger="60" data-stagger-type="zoom" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {instagram.posts.slice(0, 12).map((p, i) => (
              <a key={i} href={p.url || business.instagramUrl} target="_blank" rel="noopener noreferrer" className="group relative aspect-square overflow-hidden rounded-2xl bg-sand">
                <Image src={p.image} alt={t(p.alt || "MuMê Instagram gönderisi")} fill sizes="(max-width: 640px) 50vw, 16vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </a>
            ))}
          </div>
        ) : (
          <a
            data-reveal="zoom"
            href={business.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative flex flex-col items-center gap-3 overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-br from-cream via-sand to-[#e7c3cf] p-12 text-center shadow-[var(--shadow-soft)] transition hover:shadow-[var(--shadow-lift)]"
          >
            <span className="font-serif text-4xl italic text-espresso">{business.instagramHandle}</span>
            <span className="text-sm text-ink/70">{t("Son paylaşımlarımızı görmek için Instagram'ı ziyaret edin")} <span className="rtl-flip" aria-hidden>→</span></span>
          </a>
        )}
      </section>

      {/* İLETİŞİM & KONUM */}
      <section className="container-page pb-4">
        <div data-reveal="up" className="card grid overflow-hidden md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="eyebrow mb-4">{t("Atölyeye uğrayın")}</p>
            <h2 className="text-4xl">{t("Van'da, mum kokulu bir köşe")}</h2>
            <address className="mt-6 not-italic leading-relaxed text-ink/80">
              {business.addressLine}
              <br />
              {[business.district, business.city].filter(Boolean).join(" / ")}
            </address>
            <ul className="mt-6 space-y-1 text-sm text-ink/80">
              {hours.days.map((d) => (
                <li key={d.day} className="flex max-w-xs justify-between">
                  <span>{t(d.day)}</span>
                  <span>{d.closed ? t("Kapalı") : `${d.open} – ${d.close}`}</span>
                </li>
              ))}
            </ul>
            {hours.note && <p className="mt-3 text-xs text-ink/55">{t(hours.note)}</p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={mapsLink(business.mapsQuery)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {t("Yol Tarifi")}
              </a>
              <Link href="/iletisim" className="btn-outline">
                {t("İletişim")}
              </Link>
            </div>
          </div>
          <iframe
            title={t("MuMê Mum Atölyesi konumu")}
            src={mapsEmbedUrl(business.mapsQuery)}
            className="h-80 w-full border-0 md:h-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}
