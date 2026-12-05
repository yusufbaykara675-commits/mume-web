# Online ödeme (iyzico)

Kartla ödeme iyzico **Ortak Ödeme Sayfası (Checkout Form)** ile yapılır; kart bilgisi sitemize hiç gelmez.

## Akış
1. Sepette "Kartla öde" seçilir → `createOrder` siparişi `BEKLIYOR` olarak kaydeder, tutarı (ürünler + kargo) sunucuda hesaplar.
2. `initializeCheckoutForm` iyzico'dan ödeme sayfası adresi alır, müşteri oraya yönlendirilir.
3. iyzico müşteriyi `/api/odeme/iyzico/callback` adresine `token` ile POST eder.
4. `finalizeIyzicoToken` sonucu iyzico'dan sorgular, **yanıt imzasını**, sipariş kodunu, para birimini ve tutarı doğrular.
   Yalnızca bundan sonra sipariş `ODENDI` olur. Dolandırıcılık incelemesindeki ödeme `BEKLIYOR` kalır.
5. Müşteri `/siparis/[kod]` sayfasında sonucu görür; başarısızsa tekrar deneyebilir.

## Ortam değişkenleri (Vercel)
| Değişken | Değer |
|---|---|
| `PAYMENT_PROVIDER` | `iyzico` (yoksa kartla ödeme kapalı) |
| `IYZICO_API_KEY` | iyzico panelinden |
| `IYZICO_SECRET_KEY` | iyzico panelinden (gizli) |
| `IYZICO_BASE_URL` | Test: `https://sandbox-api.iyzipay.com` · Canlı: `https://api.iyzipay.com` |

Kargolu siparişlerde kartla ödeme için yönetim panelinde kargo ücreti girilmelidir (İçerik → Yasal metinler & iyzico).
