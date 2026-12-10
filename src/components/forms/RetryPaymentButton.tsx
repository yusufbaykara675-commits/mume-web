"use client";

import { useState } from "react";
import { retryCardPayment } from "@/actions/public";
import { Spinner } from "./FormBits";
import { useT } from "@/i18n/client";

export function RetryPaymentButton({ code }: { code: string }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        className="btn-primary w-full"
        onClick={async () => {
          setBusy(true);
          setError(null);
          const res = await retryCardPayment(code);
          if (res.ok) {
            window.location.href = res.data.paymentUrl;
            return;
          }
          setError(res.error);
          setBusy(false);
        }}
      >
        {busy ? <><Spinner /> {t("Yönlendiriliyor…")}</> : t("Kartla tekrar öde (iyzico)")}
      </button>
      {error && <p className="field-error mt-2" role="alert">{t(error)}</p>}
    </div>
  );
}
