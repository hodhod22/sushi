"use client";

import Image from "next/image";
import { cartDiet, filterByDiet } from "@/lib/diet";
import { formatSek, tName } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

export function Upsell({
  drinks,
  sides,
  products,
}: {
  drinks: Product[];
  sides: Product[];
  products: Product[];
}) {
  const { dict, locale } = useLocale();
  const { add, items } = useCart();
  const diet = cartDiet(items, products);
  const shownSides = filterByDiet(sides, diet);
  const shownDrinks = filterByDiet(drinks, diet);

  if (!shownDrinks.length && !shownSides.length) return null;

  return (
    <div className="space-y-5">
      {diet === "vegetarian" ? (
        <p className="text-sm text-muted">{dict.cartDietVegetarian}</p>
      ) : null}
      {diet === "vegan" ? (
        <p className="text-sm text-muted">{dict.cartDietVegan}</p>
      ) : null}
      {shownSides.length ? (
        <section className="space-y-3">
          <h2 className="font-display text-3xl">{dict.bestSides}</h2>
          <p className="text-sm text-muted">{dict.bestSidesHint}</p>
          <div className="grid gap-3">
            {shownSides.slice(0, 6).map((product) => (
              <UpsellRow key={product.id} product={product} onAdd={() => add(product.id)} />
            ))}
          </div>
        </section>
      ) : null}
      {shownDrinks.length ? (
        <section className="space-y-3">
          <h2 className="font-display text-3xl">{dict.bestDrinks}</h2>
          <p className="text-sm text-muted">{dict.bestDrinksHint}</p>
          <div className="grid gap-3">
            {shownDrinks.slice(0, 6).map((product) => (
              <UpsellRow key={product.id} product={product} onAdd={() => add(product.id)} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function UpsellRow({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const { dict, locale } = useLocale();
  return (
    <article className="flex items-center gap-3 rounded-3xl border border-white/10 bg-panel p-3">
      <div className="relative h-16 w-16 overflow-hidden rounded-2xl">
        <Image
          src={product.image}
          alt={tName(product.name, locale)}
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p>{tName(product.name, locale)}</p>
        <p className="text-sm text-gold">{formatSek(product.price, locale)}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="rounded-full bg-gold px-3 py-1.5 text-xs text-ink"
      >
        {dict.add}
      </button>
    </article>
  );
}
