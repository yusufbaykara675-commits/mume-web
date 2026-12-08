import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { addAdmin, changePassword, removeAdmin } from "@/actions/admin/auth";
import { AdminForm, ConfirmSubmit, SubmitButton } from "@/components/admin/AdminForm";
import { Input, PageHeader, Panel } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Hesap" };

export default async function AccountPage() {
  const session = await requireAdmin();
  const admins = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, createdAt: true } });
  return (
    <div className="max-w-xl space-y-6">
      <PageHeader title="Hesap" text={session.email} />
      <Panel title="Şifre değiştir">
        <AdminForm action={changePassword} resetOnSuccess>
          <Input label="Mevcut şifre" name="current" type="password" autoComplete="current-password" required />
          <Input label="Yeni şifre" name="next" type="password" autoComplete="new-password" minLength={10} required hint="En az 10 karakter. Harf, rakam ve sembol karışık olması önerilir." />
          <Input label="Yeni şifre (tekrar)" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
          <SubmitButton>Şifreyi güncelle</SubmitButton>
        </AdminForm>
      </Panel>

      <Panel title="Yöneticiler">
        <ul className="divide-y divide-sand">
          {admins.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-semibold">{a.name}{a.id === session.sub && <span className="ml-2 text-xs font-normal text-ink/55">(siz)</span>}</p>
                <p className="text-ink/60">{a.email} · {formatDate(a.createdAt)}</p>
              </div>
              {a.id !== session.sub && admins.length > 1 && (
                <AdminForm action={removeAdmin} className="">
                  <input type="hidden" name="id" value={a.id} />
                  <ConfirmSubmit message={`${a.email} yöneticisi silinsin mi? Oturumu hemen kapanır.`}>Sil</ConfirmSubmit>
                </AdminForm>
              )}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Yeni yönetici ekle">
        <AdminForm action={addAdmin} resetOnSuccess>
          <Input label="Ad" name="name" required maxLength={80} />
          <Input label="E-posta" name="email" type="email" autoComplete="off" required />
          <Input label="Şifre" name="password" type="password" autoComplete="new-password" minLength={10} required hint="En az 10 karakter. Şifreyi kişiye güvenli bir yoldan iletin; ilk girişten sonra Hesap sayfasından değiştirebilir." />
          <SubmitButton>Yönetici ekle</SubmitButton>
        </AdminForm>
        <p className="mt-3 text-xs text-ink/55">Eklenen her yönetici panelin tamamına (siparişler, ürünler, ayarlar, yöneticiler) erişebilir.</p>
      </Panel>
    </div>
  );
}
