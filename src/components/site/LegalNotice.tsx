import { getI18n } from "@/i18n/server";

/** Yasal metinler Türkçe geçerlidir; diğer dillerde bunu belirten kısa not. */
export async function LegalNotice() {
  const { locale, t } = await getI18n();
  if (locale === "tr") return null;
  return (
    <p className="mt-6 rounded-xl border border-sand bg-cream/60 px-4 py-3 text-sm leading-relaxed text-ink/80">
      {t("Bu yasal metin Türkiye mevzuatına tabidir ve yalnızca Türkçe olarak geçerlidir. Sorularınız için bize her dilde yazabilirsiniz.")}
    </p>
  );
}
