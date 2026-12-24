"use client";

import Image from "next/image";
import Link from "next/link";
import { isAlcoholProduct } from "@/lib/allergens";
import { cartLineTotal, unitPrice } from "@/lib/cart";
import { formatSek, tName } from "@/lib/i18n";
import type { Product, StoreSettings } from "@/lib/types";
import { SurplusPicker } from "./surplus-picker";
import { Upsell } from "./upsell";
import { useCart, useLocale } from "./providers";

export function CartView({
  products,
  settings,
  drinks = [],
  sides = [],
}: {
  products: Product[];
  settings: StoreSettings;
  drinks?: Product[];
  sides?: Product[];
}) {
  const { dict, locale } = useLocale();
  const { items, setQty, hydrated } = useCart();

  const lines = items
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((item) => item !== null);

  const subtotal = lines.reduce(
    (sum, line) => sum + cartLineTotal(line.product, line),
    0,
  );

  if (!hydrated) {
    return <div className="h-40 animate-pulse rounded-3xl bg-panel" />;
  }

  if (!lines.length) {
    return (
      <div className="rounded-3xl border border-white/10 bg-panel p-8 text-center">
        <h1 className="font-display text-4xl">{dict.cart}</h1>
        <p className="mt-3 text-muted">{dict.emptyCart}</p>
        <Link href="/menu" className="mt-6 inline-flex rounded-full bg-gold px-5 py-3 text-ink">
          {dict.browseMenu}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl">{dict.cart}</h1>
      {lines.some((line) => isAlcoholProduct(line.product)) ? (
        <p className="text-sm text-gold">{dict.ageConfirm}</p>
      ) : null}
      <div className="space-y-3">
        {lines.map((line) => (
          <article
            key={`${line.productId}-${line.pieces || ""}`}
            className="flex gap-3 rounded-3xl border border-white/10 bg-panel p-3"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl">
              <Image
                src={line.product.image}
                alt={tName(line.product.name, locale)}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-2">
                <h2>{tName(line.product.name, locale)}</h2>
                {line.pieces ? (
                  <p className="text-xs text-muted">
                    {line.pieces} {dict.pieces}
                  </p>
                ) : null}
                <p className="text-gold">
                  {formatSek(unitPrice(line.product, line.pieces) * line.quantity, locale)}
                </p>
              </div>
              <div className="mt-auto flex items-center gap-3">
                <button
                  type="button"
                  className="h-8 w-8 rounded-full border border-white/15"
                  onClick={() => setQty(line.productId, line.quantity - 1, line.pieces)}
                >
                  −
                </button>
                <span>{line.quantity}</span>
                <button
                  type="button"
                  className="h-8 w-8 rounded-full border border-white/15"
                  onClick={() => setQty(line.productId, line.quantity + 1, line.pieces)}
                >
                  +
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="rounded-3xl border border-white/10 bg-panel p-4">
        <div className="flex justify-between text-sm">
          <span>{dict.subtotal}</span>
          <span>{formatSek(subtotal, locale)}</span>
        </div>
        <p className="mt-2 text-xs text-muted">
          {dict.minOrder}: {formatSek(settings.minOrder, locale)}
        </p>
        <Link
          href="/checkout"
          className="mt-4 flex justify-center rounded-full bg-gold py-3 text-ink"
        >
          {dict.checkout}
        </Link>
      </div>
      <SurplusPicker products={products} />
      <Upsell drinks={drinks} sides={sides} products={products} />
    </div>
  );
}
