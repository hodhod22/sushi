"use client";

import Image from "next/image";
import Link from "next/link";
import { formatSek, tName } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

export function FavoritesView({ products }: { products: Product[] }) {
  const { dict, locale } = useLocale();
  const { favorites, add, hydrated } = useCart();
  const saved = products.filter((product) => favorites.includes(product.id));

  if (!hydrated) return <div className="h-40 animate-pulse rounded-3xl bg-panel" />;

  return (
    <div className="space-y-5">
      <h1 className="font-display text-5xl">{dict.favorites}</h1>
      {!saved.length ? <p className="text-muted">{dict.emptyFavorites}</p> : null}
      {saved.map((product) => (
        <article key={product.id} className="flex gap-4 rounded-[2rem] border border-white/10 bg-panel p-3">
          <Link href={`/menu/${product.id}`} className="relative h-24 w-24 overflow-hidden rounded-2xl">
            <Image src={product.image} alt={tName(product.name, locale)} fill sizes="96px" className="object-cover" />
          </Link>
          <div className="flex flex-1 flex-col">
            <Link href={`/menu/${product.id}`}>{tName(product.name, locale)}</Link>
            <p className="text-gold">{formatSek(product.price, locale)}</p>
            <button
              type="button"
              onClick={() => add(product.id, product.pieceOptions ? product.pieces : undefined)}
              className="mt-auto self-start rounded-full bg-gold px-3 py-1.5 text-xs text-ink"
            >
              {dict.add}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
