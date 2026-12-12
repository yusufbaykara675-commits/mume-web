import type { Metadata } from "next";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Çerez Politikası"), alternates: { canonical: "/cerez-politikasi" } };
}

export default async function CookiePolicyPage() {
  const t = await getT();
  return (
    <article className="container-page max-w-3xl py-12 md:py-16">
      <h1 className="text-5xl">{t("Çerez Politikası")}</h1>
      <div className="prose-mume mt-8">
        <p>
          {t(
            "Sitemiz reklam, profil oluşturma veya üçüncü taraf takip çerezi kullanmaz. Yalnızca sitenin çalışması için zorunlu olan teknik depolama kullanılır:",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Sepet bilgisi")}</strong> —{" "}
            {t("tarayıcınızın yerel depolamasında (localStorage) tutulur, sunucuya yalnızca siparişi gönderdiğinizde iletilir.")}
          </li>
          <li>
            <strong>{t("Bilgilendirme tercihi")}</strong> — {t("çerez bildirimini kapattığınızı hatırlamak için yerel depolamada tutulur.")}
          </li>
          <li>
            <strong>{t("Dil tercihi")}</strong> —{" "}
            {t("dil seçiciden bir dil seçerseniz, tercihiniz bir yıl boyunca bir çerezde saklanır. Seçim yapmazsanız dil, bağlandığınız ülkeye göre otomatik belirlenir; IP adresiniz bu amaçla saklanmaz.")}
          </li>
          <li>
            <strong>{t("Yönetici oturum çerezi")}</strong> — {t("yalnızca yönetim paneline giriş yapan site yöneticileri için kullanılır.")}
          </li>
        </ul>
        <p>
          {t(
            "İletişim ve ana sayfadaki harita, Google Haritalar tarafından sağlanır ve Google'ın kendi çerez politikalarına tabidir. Tarayıcı ayarlarınızdan yerel depolamayı dilediğiniz zaman temizleyebilirsiniz.",
          )}
        </p>
        <p>
          {t(
            "İleride ziyaretçi istatistiği gibi zorunlu olmayan çerezler eklenirse, bu çerezler yalnızca açık onayınız alındıktan sonra çalıştırılacaktır.",
          )}
        </p>
      </div>
    </article>
  );
}
