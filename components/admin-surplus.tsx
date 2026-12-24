"use client";

import { useRouter } from "next/navigation";
import { saveSurplusStockAction } from "@/app/actions/admin";
import { isSurplusFood, surplusStockOf } from "@/lib/surplus";
import { tName } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useLocale } from "./providers";

export function AdminSurplus({ products }: { products: Product[] }) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const food = products.filter((product) => isSurplusFood(product));

  return (
    <form
      action={async (formData) => {
        await saveSurplusStockAction(formData);
        router.refresh();
      }}
      className="space-y-5"
    >
      <div>
        <h1 className="font-display text-4xl">{dict.surplus}</h1>
        <p className="mt-2 text-sm text-muted">{dict.surplusHint}</p>
      </div>
      <div className="space-y-3">
        {food.map((product) => (
          <label
            key={product.id}
            className="flex items-center justify-between gap-3 rounded-3xl border border-white/10 bg-panel p-4"
          >
            <span>{tName(product.name, locale)}</span>
            <input
              type="number"
              min={0}
              name={`surplus-${product.id}`}
              defaultValue={surplusStockOf(product)}
              className="w-24 rounded-2xl border border-white/10 bg-ink px-3 py-2 text-right"
              aria-label={`${dict.surplusStock}: ${tName(product.name, locale)}`}
            />
          </label>
        ))}
      </div>
      <button className="rounded-full bg-gold px-5 py-3 text-ink">{dict.save}</button>
    </form>
  );
}
