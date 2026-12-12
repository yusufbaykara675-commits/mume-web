import type { Locale } from "./config";
import { productTemplates } from "./templates";

export type Messages = Record<string, string>;
export type Vars = Record<string, string | number>;
export type TFunction = (text: string | null | undefined, vars?: Vars) => string;

const norm = (s: string) => s.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();
const lower = (s: string) => s.toLocaleLowerCase("tr-TR");

// Boşluk ve büyük/küçük harf farkları eşleşmeyi bozmasın diye normalleştirilmiş arama tablosu
const indexes = new WeakMap<Messages, Map<string, string>>();
function index(messages: Messages): Map<string, string> {
  let m = indexes.get(messages);
  if (!m) {
    m = new Map();
    for (const [k, v] of Object.entries(messages)) {
      const key = norm(k);
      m.set(key, v);
      if (!m.has(lower(key))) m.set(lower(key), v);
    }
    indexes.set(messages, m);
  }
  return m;
}

function interpolate(s: string, vars?: Vars): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
}

function lookup(locale: Exclude<Locale, "tr">, messages: Messages, text: string): string | undefined {
  const m = index(messages);
  const key = norm(text);
  const hit = m.get(key) ?? m.get(lower(key));
  if (hit !== undefined) return hit;
  // Ürün adından üretilmiş açıklamalar (ör. "MuMê atölyesinde elde dökülen …")
  for (const tpl of productTemplates) {
    const match = key.match(tpl.pattern);
    if (match) {
      const name = m.get(match[1]) ?? m.get(lower(match[1]));
      if (name) return tpl.out[locale](name);
    }
  }
  // Çok paragraflı metinleri paragraf paragraf çevir
  if (key.includes("\n")) {
    let any = false;
    const out = key.split("\n").map((p) => {
      if (!p.trim()) return p;
      const v = m.get(norm(p));
      if (v !== undefined) any = true;
      return v ?? p;
    });
    if (any) return out.join("\n");
  }
  return undefined;
}

/** Türkçe metni verilen sözlükle çevirir; karşılığı yoksa Türkçe metni döner. */
export function translate(locale: Locale, messages: Messages, text: string | null | undefined, vars?: Vars): string {
  if (text === null || text === undefined) return "";
  if (locale === "tr" || !text.trim()) return interpolate(text, vars);
  return interpolate(lookup(locale, messages, text) ?? text, vars);
}

export function createT(locale: Locale, messages: Messages): TFunction {
  return (text, vars) => translate(locale, messages, text, vars);
}
