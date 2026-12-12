"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { QuantityInput } from "./QuantityInput";
import type { StockInfo } from "@/lib/stock";
import { useT } from "@/i18n/client";
import { fragranceSurchargeCents, SCENT_SURCHARGE_CENTS, UNSCENTED } from "@/lib/fragrance";
import { useMoney } from "@/components/currency/CurrencyProvider";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    image: string | null;
    priceCents: number | null;
    colors: string[];
    fragrances: string[];
  };
  stock: StockInfo;
};

function OptionGroup({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 text-sm font-medium text-espresso">
        {label}: <span className="font-normal text-ink/70">{t(value)}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type="radio" className="peer sr-only" name={label} value={o} checked={value === o} onChange={() => onChange(o)} />
            <span className="block rounded-full border border-beige px-4 py-2 text-sm transition peer-checked:border-espresso peer-checked:bg-night peer-checked:text-ivory peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta hover:border-espresso">
              {t(o)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function AddToCart({ product, stock }: Props) {
  const t = useT();
  const { format: formatPrice } = useMoney();
  const { add } = useCart();
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [fragrance, setFragrance] = useState(product.fragrances[0] ?? "");
  const [qty, setQty] = useState(1);
  const unitPriceCents = product.priceCents === null ? null : product.priceCents + fragranceSurchargeCents(fragrance || null);
  const [added, setAdded] = useState(false);

  if (!stock.purchasable) {
    return (
      <button className="btn-primary w-full" disabled>
        {t("Tükendi")}
      </button>
    );
  }

  return (
    <div>
      {product.colors.length > 0 && <OptionGroup label={t("Renk")} options={product.colors} value={color} onChange={setColor} />}
      {product.fragrances.length > 8 ? (
        <div className="mb-5">
          <label htmlFor="fragrance" className="mb-2 block text-sm font-medium text-espresso">
            {t("Koku")}
            {product.fragrances.includes(UNSCENTED) && (
              <span className="font-normal text-ink/60"> — {t("kokulu seçimde +{price}", { price: formatPrice(SCENT_SURCHARGE_CENTS) })}</span>
            )}
          </label>
          <select
            id="fragrance"
            className="w-full rounded-full border border-beige bg-ivory px-4 py-2.5 text-sm focus:border-espresso focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
            value={fragrance}
            onChange={(e) => setFragrance(e.target.value)}
          >
            {product.fragrances.map((o) => (
              <option key={o} value={o}>
                {t(o)}
              </option>
            ))}
          </select>
          {product.priceCents !== null && fragranceSurchargeCents(fragrance) > 0 && (
            <p className="mt-2 text-sm text-ink/70">{t("Bu seçimle fiyat: {price}", { price: formatPrice(unitPriceCents) })}</p>
          )}
        </div>
      ) : (
        product.fragrances.length > 0 && (
          <OptionGroup label={t("Koku")} options={product.fragrances} value={fragrance} onChange={setFragrance} />
        )
      )}
      <div className="flex gap-3">
        <QuantityInput value={qty} max={stock.max} onChange={(v) => setQty(Math.max(1, Math.min(stock.max, v)))} />
        <button
          type="button"
          className="btn-primary flex-1"
          onClick={() => {
            add({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              image: product.image,
              unitPriceCents,
              color: color || null,
              fragrance: fragrance || null,
              quantity: qty,
              max: stock.max,
            });
            setAdded(true);
            setTimeout(() => setAdded(false), 2200);
          }}
        >
          {added ? `✓ ${t("Sepete eklendi")}` : t("Sepete Ekle")}
        </button>
      </div>
    </div>
  );
}
