// Toplu eklenen ürünlerin kısa açıklamaları ürün adından üretilmişti
// (prisma/seed.ts → catalog v3). Bu şablonlar onları ürün adının çevirisiyle tamamlar.
type Out = Record<"en" | "de" | "ru" | "ar", (name: string) => string>;

export const productTemplates: { pattern: RegExp; out: Out }[] = [
  {
    pattern: /^MuMê atölyesinde elde dökülen (.+)\.$/,
    out: {
      en: (n) => `${n}, hand-poured in the MuMê atelier.`,
      de: (n) => `${n}, von Hand gegossen im MuMê-Atelier.`,
      ru: (n) => `${n}, отлитая вручную в мастерской MuMê.`,
      ar: (n) => `${n}، مصبوبة يدويًا في مشغل MuMê.`,
    },
  },
  {
    pattern: /^El yapımı (.+); tütsü anlarınıza dekoratif bir dokunuş\.$/,
    out: {
      en: (n) => `Handmade ${n.charAt(0).toLowerCase() + n.slice(1)} — a decorative touch for your incense moments.`,
      de: (n) => `${n}, handgefertigt – ein dekorativer Akzent für Ihre Räuchermomente.`,
      ru: (n) => `${n} ручной работы — декоративный акцент для ваших ароматических ритуалов.`,
      ar: (n) => `${n} مصنوعة يدويًا؛ لمسة زخرفية للحظات البخور لديك.`,
    },
  },
];
