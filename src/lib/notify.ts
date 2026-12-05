import "server-only";

/**
 * Yeni sipariş bildirimi (isteğe bağlı). Vercel'de RESEND_API_KEY ve ORDER_NOTIFY_EMAIL tanımlıysa
 * işletme sahibine e-posta gönderir; tanımlı değilse sessizce hiçbir şey yapmaz.
 * Gönderen adresi: NOTIFY_FROM (yoksa Resend'in test göndericisi).
 */
export async function notifyOwner(subject: string, lines: string[]): Promise<void> {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.ORDER_NOTIFY_EMAIL?.trim();
  if (!key || !to) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM?.trim() || "MuMê Site <onboarding@resend.dev>",
        to: to.split(",").map((s) => s.trim()).filter(Boolean),
        subject,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Bildirim e-postası gönderilemedi", res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error("Bildirim e-postası gönderilemedi", err);
  }
}
