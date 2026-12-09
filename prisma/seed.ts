/**
 * Örnek içerik ve ilk yönetici hesabı.
 * Çalıştırma: npm run db:seed
 *
 * Tüm örnek ürün ve workshoplar "isSample" olarak işaretlenir; fiyatları boş bırakılmıştır
 * (sitede "Fiyat için yazın" görünür). Yönetim panelinden gerçek bilgilerle güncelleyin veya silin.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { catalogV3 } from "./catalog-v3";

const prisma = new PrismaClient();

const categories = [
  { name: "Çiçek Tasarımlı Mumlar", slug: "cicek-tasarimli-mumlar", description: "Kurutulmuş ve doğal çiçeklerle bezenmiş el yapımı mumlar." },
  { name: "Dekoratif Mumlar", slug: "dekoratif-mumlar", description: "Evinize sıcaklık katan heykelsi formlar ve dokular." },
  { name: "Kişiye Özel Mumlar", slug: "kisiye-ozel-mumlar", description: "İsim, tarih ve notla kişiselleştirilen mumlar." },
  { name: "Hediyelik Mumlar", slug: "hediyelik-mumlar", description: "Sevdiklerinize armağan edilmeye hazır şık paketler." },
  { name: "Özel Gün ve Organizasyon Mumları", slug: "ozel-gun-ve-organizasyon-mumlari", description: "Söz, nişan, doğum günü ve kurumsal organizasyonlar için." },
];

// Atölyenin gerçek ürün fotoğraflarından hazırlanan katalog (fiyatlar panelden girilir).
// cat: 0 Çiçek Tasarımlı, 1 Dekoratif, 2 Kişiye Özel, 3 Hediyelik, 4 Özel Gün
const products: {
  name: string;
  cat: number;
  imgs: string[];
  featured: boolean;
  colors: string[];
  short: string;
  desc: string;
}[] = [
  {
    name: "Kuş Figürlü Kabartma Mum",
    cat: 1,
    imgs: ["kus-mumlar"],
    featured: true,
    colors: ["Bordo", "Pudra pembe", "Zümrüt yeşili"],
    short: "Gövdesi kabartma çiçek desenleriyle bezenmiş, kuş formunda el yapımı dekoratif mum.",
    desc: "Kuş formunda dökülen bu mum, gövdesindeki ince kabartma çiçek ve kıvrım desenleriyle raflarınıza ve sofralarınıza zarif bir dokunuş katar.\n\nFotoğrafta bordo, pudra pembe ve zümrüt yeşili renkleri görüyorsunuz; farklı renk istekleriniz için bize yazabilirsiniz.",
  },
  {
    name: "Gözü Bağlı Kadın Heykel Mum",
    cat: 1,
    imgs: ["heykel-mumlar"],
    featured: true,
    colors: ["Gri", "Lila", "Bakır"],
    short: "Dalgalı saçları ve renkli göz bandıyla heykelsi, el yapımı dekoratif mum.",
    desc: "Dalgalı saç kıvrımları ve renkli göz bandıyla heykel görünümlü bu mum, hem dekoratif bir obje hem de özel günler için anlamlı bir hediye.\n\nFotoğrafta gri, lila ve bakır tonları yer alıyor.",
  },
  {
    name: "Kurutulmuş Çiçekli Sütun Mum",
    cat: 0,
    imgs: ["kuru-cicekli-sutun"],
    featured: true,
    colors: [],
    short: "Renkli kurutulmuş çiçek ve yapraklarla bezenmiş beyaz sütun mum.",
    desc: "Beyaz gövdesine yerleştirilen renk renk kurutulmuş çiçek ve yapraklar sayesinde her biri birbirinden farklı görünür. El yapımı olduğu için çiçeklerin dağılımı her mumda benzersizdir.",
  },
  {
    name: "Çiçek Bahçesi Kase Mum",
    cat: 0,
    imgs: ["cicek-bahcesi-kase"],
    featured: true,
    colors: [],
    short: "Cam kase içinde gül, şakayık ve papatya figürleriyle bezenmiş mum.",
    desc: "Cam kasenin içinde, mumdan şekillendirilmiş gül, şakayık ve papatyalarla oluşturulmuş bir çiçek bahçesi. Sofranızda ya da masanızda göz alıcı bir dekor; sevdiklerinize şık bir hediye.",
  },
  {
    name: "Papatya Buketi Kase Mum",
    cat: 0,
    imgs: ["papatya-kase"],
    featured: false,
    colors: [],
    short: "Kabartmalı cam kase içinde papatya ve çiçek figürlü mum.",
    desc: "Kabartmalı cam kase içinde, mumdan yapılmış papatya ve çiçek figürleriyle süslenmiş el yapımı mum. Hediye olarak da sevilen tasarımlarımızdan.",
  },
  {
    name: "Kar Tanesi ve Deniz Kabuğu Kase Mum",
    cat: 3,
    imgs: ["kar-tanesi-kase"],
    featured: false,
    colors: [],
    short: "Kar tanesi ve deniz kabuğu figürleriyle süslenmiş cam kase mum.",
    desc: "Cam kase içinde, kar tanesi ve deniz kabuğu figürleriyle süslenmiş el yapımı mum. Yılbaşı ve kış hediyeleri için özel bir seçenek.",
  },
  {
    name: "Işıltılı Burgu Sütun Mum",
    cat: 1,
    imgs: ["isiltili-burgu"],
    featured: false,
    colors: [],
    short: "Mavi, mor ve altın tonlarında ışıltılı, burgu desenli sütun mum.",
    desc: "Burgu desenli gövdesi mavi, mor ve altın tonlarında ışıltılı bir yüzeyle tamamlanmış dekoratif sütun mum. Işıltı sevenler için.",
  },
  {
    name: "Burgulu Kaktüs Mum",
    cat: 1,
    imgs: ["kaktus-mum"],
    featured: false,
    colors: [],
    short: "Yeşil, burgulu formuyla kaktüs görünümlü dekoratif mum.",
    desc: "Yeşilin dinlendirici tonunda, burgulu dilimleriyle kaktüs görünümlü el yapımı dekoratif mum.",
  },
  {
    name: "Deniz Temalı Jel Mum",
    cat: 3,
    imgs: ["deniz-jel-mumlar"],
    featured: false,
    colors: [],
    short: "Cam kavanozda taşlar, deniz kabukları ve kuru dallarla deniz temalı jel mum.",
    desc: "Şeffaf jel mumun içinde taşlar, deniz kabukları ve kuru dallarla küçük bir deniz dünyası. Cam kavanozda hazırlanır; hediye olarak sevilir.",
  },
  {
    name: "Tarçınlı Jel Kavanoz Mum",
    cat: 3,
    imgs: ["tarcinli-jel-1", "tarcinli-jel-2"],
    featured: false,
    colors: [],
    short: "Tarçın çubukları ve kurutulmuş çiçeklerle süslenmiş, ip sargılı jel kavanoz mum.",
    desc: "Şeffaf jel mumun içinde tarçın çubukları ve çiçek yaprakları; kavanozun ağzı jüt iple sarılıp kurutulmuş çiçekle tamamlanır.",
  },
  {
    name: "El Boyaması Tarot Mum — Güneş",
    cat: 2,
    imgs: ["tarot-gunes"],
    featured: false,
    colors: [],
    short: "Güneş kartı tasarımıyla elde boyanmış dekoratif mum.",
    desc: "Güneş tarot kartından ilham alınarak tek tek elde boyanan dekoratif mum. El işçiliği olduğu için her biri biraz farklıdır.",
  },
];

function slugify(s: string) {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u", "&": "ve" };
  return s
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  // 1) Yönetici
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) {
      console.warn("! ADMIN_PASSWORD en az 10 karakter olmalı — yönetici oluşturulmadı.");
    } else {
    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (!exists) {
      await prisma.adminUser.create({ data: { email, name: "MuMê Yönetici", passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`✔ Yönetici oluşturuldu: ${email}`);
    } else if (process.env.ADMIN_PASSWORD_RESET === "evet") {
      // Şifre unutulduğunda: Vercel'de ADMIN_PASSWORD'u yeni şifreyle güncelleyip ADMIN_PASSWORD_RESET=evet ekleyin,
      // yeniden yayınlayın, giriş yaptıktan sonra ADMIN_PASSWORD_RESET değişkenini silin.
      await prisma.adminUser.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, 12) } });
      await prisma.rateLimit.deleteMany({ where: { key: { startsWith: "login:" } } }).catch(() => undefined);
      console.log(`✔ Yönetici şifresi ortam değişkeninden sıfırlandı: ${email}`);
    } else {
      console.log(`• Yönetici zaten var: ${email}`);
    }
    }
  } else {
    console.warn("! ADMIN_EMAIL / ADMIN_PASSWORD tanımlı değil — yönetici oluşturulmadı.");
  }

  // 2) Kategoriler
  const catIds: string[] = [];
  for (const [i, c] of categories.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      create: { ...c, sortOrder: i },
      update: {},
    });
    catIds.push(row.id);
  }
  console.log(`✔ ${categories.length} kategori hazır`);

  // 3) Ürünler — örnek ürünler varsa (veya hiç ürün yoksa) gerçek fotoğraflı katalogla değiştirilir.
  //    Panelden düzenlenmiş ürünlere dokunulmaz (kaydedilen ürünün örnek işareti kalkar).
  const catalogFlag = await prisma.siteSetting.findUnique({ where: { key: "migration_catalog_v2" } });
  if (!catalogFlag) {
    const removed = await prisma.product.deleteMany({ where: { isSample: true } });
    const remaining = await prisma.product.count();
    if (removed.count > 0 || remaining === 0) {
      for (const p of products) {
        const slug = slugify(p.name);
        if (await prisma.product.findUnique({ where: { slug } })) continue;
        await prisma.product.create({
          data: {
            name: p.name,
            slug,
            shortDescription: p.short,
            description: p.desc,
            priceCents: null,
            stock: null,
            colors: p.colors,
            fragrances: [],
            isFeatured: p.featured,
            isSample: false,
            categoryId: catIds[p.cat],
            images: { create: p.imgs.map((img, i) => ({ url: `/photos/${img}.webp`, alt: p.name, sortOrder: i })) },
          },
        });
      }
      console.log(`✔ Fotoğraflı katalog oluşturuldu (${products.length} ürün)`);
    }
    // Örnek workshop görsellerini gerçek fotoğraflarla değiştir
    await prisma.workshop.updateMany({
      where: { isSample: true },
      data: { coverImageUrl: "/photos/tarot-gunes.webp", gallery: ["/photos/atolye-deniz-kizi.webp", "/photos/kuru-cicekli-sutun.webp"] },
    });
    // Ana sayfa ayarları kaydedilmişse ve hâlâ çizim görseller kullanılıyorsa fotoğraflarla değiştir
    const home = await prisma.siteSetting.findUnique({ where: { key: "home" } });
    if (home && typeof home.value === "object" && home.value) {
      const v = { ...(home.value as Record<string, unknown>) };
      if (String(v.heroImage ?? "").startsWith("/art/")) v.heroImage = "/photos/kus-mumlar.webp";
      if (String(v.storyImage ?? "").startsWith("/art/")) v.storyImage = "/photos/atolye-deniz-kizi.webp";
      await prisma.siteSetting.update({ where: { key: "home" }, data: { value: v as unknown as import("@prisma/client").Prisma.InputJsonValue } });
    }
    await prisma.siteSetting.create({ data: { key: "migration_catalog_v2", value: { at: new Date().toISOString() } } });
  }

  // 4) Örnek workshop (oturumları kapalı — tarih eklenince yayına alınır)
  if ((await prisma.workshop.count()) === 0) {
    const nextSat = new Date();
    nextSat.setUTCDate(nextSat.getUTCDate() + ((6 - nextSat.getUTCDay() + 7) % 7 || 7));
    nextSat.setUTCHours(11, 0, 0, 0); // 14:00 Türkiye saati
    await prisma.workshop.create({
      data: {
        title: "Çiçekli Mum Tasarım Workshop'u",
        slug: "cicekli-mum-tasarim-workshopu",
        shortDescription: "Kendi çiçekli mumunuzu tasarlayıp döktüğünüz keyifli bir atölye deneyimi.",
        description:
          "Bu bir örnek workshop açıklamasıdır. Yönetim panelinden içeriği, süreyi, kişi başı ücreti ve dahil olanları güncelleyin.\n\nWorkshop boyunca mum yapımının temel adımlarını öğrenir, renk ve çiçek seçimiyle kendi tasarımınızı oluşturursunuz.",
        durationMinutes: 120,
        priceCents: null,
        includes: ["Örnek madde: Tüm malzemeler atölye tarafından sağlanır", "Örnek madde: Yaptığınız mumu yanınızda götürürsünüz"],
        coverImageUrl: "/photos/tarot-gunes.webp",
        gallery: ["/photos/atolye-deniz-kizi.webp", "/photos/kuru-cicekli-sutun.webp"],
        isSample: true,
        sessions: {
          create: [
            { startsAt: nextSat, capacity: 8, isActive: false, note: "Örnek oturum — tarihi düzenleyip yayına alın" },
            {
              startsAt: new Date(nextSat.getTime() + 7 * 86400000),
              capacity: 8,
              isActive: false,
              note: "Örnek oturum — tarihi düzenleyip yayına alın",
            },
          ],
        },
      },
    });
    console.log("✔ Örnek workshop eklendi (oturumlar kapalı)");
  }

  // 5) Geçici fiyatlar — işletme sahibinin isteğiyle fiyatı boş ürünlere 400–900 TL arası (50'nin katı)
  //    rastgele fiyat verilir. Bir kez çalışır; panelden girilen fiyatlara dokunmaz.
  const priceFlag = await prisma.siteSetting.findUnique({ where: { key: "migration_prices_v1" } });
  if (!priceFlag) {
    const unpriced = await prisma.product.findMany({ where: { priceCents: null }, select: { id: true } });
    for (const p of unpriced) {
      const lira = 400 + 50 * Math.floor(Math.random() * 11); // 400, 450, …, 900
      await prisma.product.update({ where: { id: p.id }, data: { priceCents: lira * 100 } });
    }
    await prisma.siteSetting.create({ data: { key: "migration_prices_v1", value: { at: new Date().toISOString(), count: unpriced.length } } });
    console.log(`✔ ${unpriced.length} ürüne geçici fiyat verildi (400–900 TL)`);
  }

  // 6) Tütsülükler ve Tasarım Mumlarımız — yeni fotoğraflarla iki kategori ve ürünleri (bir kez çalışır).
  //    Fiyatlar işletme sahibinin isteğiyle geçici olarak 400–900 TL arası rastgele verilir.
  const v3Flag = await prisma.siteSetting.findUnique({ where: { key: "migration_catalog_v3" } });
  if (!v3Flag) {
    const v3Cats = {
      t: { name: "Tütsülükler", slug: "tutsulukler", description: "Geri akış, çubuk ve konik tütsüler için el yapımı ve ahşap tütsülükler.", sortOrder: 10 },
      c: { name: "Tasarım Mumlarımız", slug: "tasarim-mumlarimiz", description: "Heykel, figür ve dokulu formlarda el yapımı tasarım mumlar.", sortOrder: 11 },
    } as const;
    const ids: Record<"t" | "c", string> = { t: "", c: "" };
    for (const k of ["t", "c"] as const) {
      const c = v3Cats[k];
      const row = await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
      ids[k] = row.id;
    }
    let created = 0;
    for (const p of catalogV3) {
      const slug = slugify(p.name);
      if (await prisma.product.findUnique({ where: { slug } })) continue;
      const isIncense = p.cat === "t";
      await prisma.product.create({
        data: {
          name: p.name,
          slug,
          shortDescription: isIncense
            ? `El yapımı ${p.name.toLocaleLowerCase("tr-TR")}; tütsü anlarınıza dekoratif bir dokunuş.`
            : `MuMê atölyesinde elde dökülen ${p.name.toLocaleLowerCase("tr-TR")}.`,
          description: isIncense
            ? "Evinizin köşesine sıcak bir hava katan bu tütsülük, MuMê koleksiyonunun bir parçasıdır.\n\nFotoğraftaki renk ve desenler örnektir; renk seçenekleri ve stok durumu için bize yazabilirsiniz."
            : "Atölyemizde tek tek elde dökülen bu tasarım mum, hem dekor hem de hediye olarak sevdiklerinize sıcaklık taşır.\n\nEl yapımı olduğu için her mum fotoğraftakinden küçük farklılıklar gösterebilir. Farklı renk istekleriniz için bize yazabilirsiniz.",
          priceCents: (400 + 50 * Math.floor(Math.random() * 11)) * 100,
          stock: null,
          colors: p.colors,
          fragrances: [],
          isFeatured: false,
          isSample: false,
          categoryId: ids[p.cat],
          images: { create: p.imgs.map((img, i) => ({ url: `/photos/${img}.webp`, alt: p.name, sortOrder: i })) },
        },
      });
      created++;
    }
    await prisma.siteSetting.create({ data: { key: "migration_catalog_v3", value: { at: new Date().toISOString(), created } } });
    console.log(`✔ Tütsülükler ve Tasarım Mumlarımız: ${created} ürün eklendi`);
  }

  // 7) Aynı tasarımın farklı fotoğraflarla ayrı ürün olarak eklenmiş hâllerini tek üründe birleştir.
  //    İlk ürün (ve fiyatı) korunur; diğerlerinin fotoğrafları ve renkleri ona taşınır, kendileri silinir.
  const mergeFlag = await prisma.siteSetting.findUnique({ where: { key: "migration_merge_v1" } });
  if (!mergeFlag) {
    const groups: { keep: string; from: string[]; rename?: string }[] = [
      { keep: "kus-figurlu-kabartma-mum", from: ["armut-formlu-kabartma-mum"] },
      { keep: "gozu-bagli-kadin-heykel-mum", from: ["gozu-bagli-kadin-mum-uclusu", "gozu-bagli-kadin-sutun-mum"] },
      { keep: "orgu-desenli-kure-mum", from: ["orgu-desenli-sutun-mum"], rename: "Örgü Desenli Mum" },
      { keep: "beyaz-hayalet-tutsuluk", from: ["siyah-hayalet-tutsuluk"], rename: "Hayalet Tütsülük" },
      { keep: "maske-ve-el-tutsuluk-seti", from: ["mor-maske-ve-el-tutsuluk"], rename: "Maske ve El Tütsülük" },
      { keep: "mermer-desenli-somine-tutsuluk", from: ["tugla-somine-tutsuluk"], rename: "Şömine Tütsülük" },
    ];
    let merged = 0;
    for (const g of groups) {
      const keep = await prisma.product.findUnique({ where: { slug: g.keep }, include: { images: true } });
      if (!keep) continue;
      const colors = [...keep.colors];
      let order = keep.images.length;
      for (const slug of g.from) {
        const src = await prisma.product.findUnique({ where: { slug }, include: { images: { orderBy: { sortOrder: "asc" } } } });
        if (!src) continue;
        for (const img of src.images) {
          await prisma.productImage.update({ where: { id: img.id }, data: { productId: keep.id, sortOrder: order++, alt: g.rename ?? keep.name } });
        }
        for (const c of src.colors) if (!colors.includes(c)) colors.push(c);
        await prisma.product.delete({ where: { id: src.id } }); // sipariş kayıtları ürün adını ayrıca sakladığı için korunur
        merged++;
      }
      const data: { colors: string[]; name?: string; slug?: string } = { colors };
      if (g.rename) {
        data.name = g.rename;
        const newSlug = slugify(g.rename);
        if (!(await prisma.product.findUnique({ where: { slug: newSlug } }))) data.slug = newSlug;
      }
      await prisma.product.update({ where: { id: keep.id }, data });
    }
    await prisma.siteSetting.create({ data: { key: "migration_merge_v1", value: { at: new Date().toISOString(), merged } } });
    console.log(`✔ ${merged} tekrar eden ürün birleştirildi`);
  }

  // 8) Kargo: işletme sahibinin kararıyla ürün tutarının %10'u (panelden değiştirilebilir).
  const shipFlag = await prisma.siteSetting.findUnique({ where: { key: "migration_shipping_v1" } });
  if (!shipFlag) {
    const cur = await prisma.siteSetting.findUnique({ where: { key: "shipping" } });
    const value = { ...((cur?.value as Record<string, unknown> | null) ?? {}), percent: 10 };
    await prisma.siteSetting.upsert({ where: { key: "shipping" }, update: { value }, create: { key: "shipping", value } });
    await prisma.siteSetting.create({ data: { key: "migration_shipping_v1", value: { at: new Date().toISOString() } } });
    console.log("✔ Kargo ücreti ürün tutarının %10'u olarak ayarlandı");
  }

  // 9) Kargo (işletme sahibinin yeni kararı): sabit 150 TL, 2 ve üzeri üründe ücretsiz.
  const shipFlag2 = await prisma.siteSetting.findUnique({ where: { key: "migration_shipping_v2" } });
  if (!shipFlag2) {
    const cur = await prisma.siteSetting.findUnique({ where: { key: "shipping" } });
    const value = { ...((cur?.value as Record<string, unknown> | null) ?? {}), percent: null, feeCents: 15000, freeFromQty: 2 };
    await prisma.siteSetting.upsert({ where: { key: "shipping" }, update: { value }, create: { key: "shipping", value } });
    await prisma.siteSetting.create({ data: { key: "migration_shipping_v2", value: { at: new Date().toISOString() } } });
    console.log("✔ Kargo: 150 TL, 2 ve üzeri üründe ücretsiz");
  }
  // 10) Kargo ücretsiz + fiyat revizyonu (işletme sahibinin 9 Aralık 2026 kararı). Bir kez çalışır.
  const revFlag = await prisma.siteSetting.findUnique({ where: { key: "migration_revizyon_v1" } });
  if (!revFlag) {
    const cur = await prisma.siteSetting.findUnique({ where: { key: "shipping" } });
    const value = { ...((cur?.value as Record<string, unknown> | null) ?? {}), percent: null, feeCents: 0, freeFromQty: null, freeOverCents: null };
    await prisma.siteSetting.upsert({ where: { key: "shipping" }, update: { value }, create: { key: "shipping", value } });

    const prices: [string, number][] = [
      ["Renkli Jel Kavanoz Mum", 600],
      ["Mantar Ev Mum", 650],
      ["Kavanoz Mum", 600],
      ["Yılbaşı Ağacı Kabartma Sütun Mum", 750],
      ["Hamsa Eli Mum", 600],
      ["Ayıcık Mum", 650],
      ["Doğa Kadını Sütun Mum", 500],
      ["Kabarcık Küp Mum", 500],
      ["Örgü Desenli Küre Mum", 400],
      ["Örgü Desenli Sütun Mum", 400],
      ["Balkabağı Mum", 400],
      ["Deniz Kabuğu Mum", 500],
      ["El Boyaması Çiçekli Çubuk Tütsülük", 500],
      ["El Boyaması Tüy Formlu Tütsülük", 300],
      ["Renkli Desenli Ahşap Çubuk Tütsülük", 300],
      ["Mermer Desenli Taş Geri Akış Tütsülük", 400],
      ["Yaprak Formlu Ahşap Çubuk Tütsülük", 700],
      ["Yaprak Formlu Konik Tütsülük", 700],
      ["Lotus Şelale Geri Akış Tütsülük", 600],
    ];
    const missing: string[] = [];
    for (const [name, lira] of prices) {
      const r = await prisma.product.updateMany({ where: { name }, data: { priceCents: lira * 100 } });
      if (r.count === 0) missing.push(name);
    }
    const hidden = await prisma.product.updateMany({ where: { name: "Kabartma Desenli Küp Mum" }, data: { isActive: false } });
    if (hidden.count === 0) missing.push("Kabartma Desenli Küp Mum");

    await prisma.siteSetting.create({ data: { key: "migration_revizyon_v1", value: { at: new Date().toISOString(), missing } } });
    console.log(`✔ Kargo ücretsiz; fiyatlar güncellendi${missing.length ? ` — bulunamayan: ${missing.join(", ")}` : ""}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
