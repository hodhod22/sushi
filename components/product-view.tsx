"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HiOutlineHeart, HiHeart } from "react-icons/hi2";
import { ALLERGEN_LABELS, isAlcoholProduct } from "@/lib/allergens";
import { unitPrice } from "@/lib/cart";
import { formatSek, tName } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

export function ProductView({ product }: { product: Product }) {
  const { dict, locale } = useLocale();
  const { add, favorites, toggleFavorite } = useCart();
  const options = product.pieceOptions || [];
  const [pieces, setPieces] = useState(product.pieces || options[0] || 0);
  const saved = favorites.includes(product.id);
  const price = unitPrice(product, options.length ? pieces : undefined);

  return (
    <article className="space-y-5">
      <Link href="/menu" className="text-sm text-gold">
        {dict.menu}
      </Link>
      <div className="relative h-80 overflow-hidden rounded-[2rem] sm:h-[28rem]">
        <Image
          src={product.image}
          alt={tName(product.name, locale)}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          {product.chefPick ? (
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{dict.chefPick}</p>
          ) : null}
          <h1 className="font-display text-5xl">{tName(product.name, locale)}</h1>
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          className="rounded-full border border-white/15 p-3 text-gold"
          aria-label={saved ? dict.savedFavorite : dict.saveFavorite}
        >
          {saved ? <HiHeart /> : <HiOutlineHeart />}
        </button>
      </div>
      <p className="text-gold">{formatSek(price, locale)}</p>
      {product.taste?.sv || product.taste?.en ? (
        <p className="text-base leading-7 text-cream/90">
          <span className="text-gold">{dict.tasteLabel}: </span>
          {tName(product.taste, locale)}
        </p>
      ) : null}
      <p className="leading-7 text-muted">{tName(product.description, locale)}</p>
      {product.origin?.sv || product.origin?.en ? (
        <p className="text-sm">
          {dict.originLabel}: {tName(product.origin, locale)}
        </p>
      ) : null}
      <p className="text-sm">
        {dict.ingredients}: {tName(product.ingredients || product.description, locale)}
      </p>
      <p className="text-sm text-muted">
        {dict.allergensPage}:{" "}
        {(product.allergens || []).length
          ? (product.allergens || []).map((allergen) => tName(ALLERGEN_LABELS[allergen], locale)).join(", ")
          : dict.noAllergens}
      </p>
      {product.vegan ? (
        <p className="text-sm text-gold">{dict.vegan}</p>
      ) : product.vegetarian ? (
        <p className="text-sm text-gold">{dict.vegetarian}</p>
      ) : null}
      {isAlcoholProduct(product) ? <p className="text-sm text-gold">{dict.alcohol}</p> : null}
      {options.length ? (
        <div>
          <p className="text-sm text-muted">{dict.choosePieces}</p>
          <div className="mt-2 flex gap-2">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setPieces(option)}
                className={`rounded-full px-4 py-2 text-sm ${
                  pieces === option ? "bg-gold text-ink" : "bg-panel"
                }`}
              >
                {option} {dict.pieces}
              </button>
            ))}
          </div>
        </div>
      ) : product.pieces ? (
        <p className="text-sm text-muted">
          {product.pieces} {dict.pieces}
        </p>
      ) : null}
      <button
        type="button"
        disabled={!product.available}
        onClick={() => add(product.id, options.length ? pieces : undefined)}
        className="rounded-full bg-gold px-5 py-3 text-ink disabled:opacity-40"
      >
        {dict.add}
      </button>
    </article>
  );
}
