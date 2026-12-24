"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { HiOutlineMagnifyingGlass, HiOutlinePlus } from "react-icons/hi2";
import { formatSek, tName } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

export function MenuView({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const { dict, locale } = useLocale();
  const { add } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = category === "all" || product.categoryId === category;
      const haystack = `${product.name.sv} ${product.name.en} ${product.description.sv} ${product.description.en}`.toLowerCase();
      return matchesCategory && haystack.includes(query.toLowerCase());
    });
  }, [products, category, query]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl">{dict.menu}</h1>
        <p className="mt-1 text-sm text-muted">{dict.liveMenu}</p>
      </div>

      <label className="flex items-center gap-2 rounded-full border border-white/10 bg-panel px-4 py-3">
        <HiOutlineMagnifyingGlass className="text-gold" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={dict.search}
          className="w-full bg-transparent text-sm outline-none"
        />
      </label>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`rounded-full px-4 py-2 text-sm ${
            category === "all" ? "bg-gold text-ink" : "bg-panel text-cream/80"
          }`}
        >
          {dict.all}
        </button>
        {categories
          .slice()
          .sort((a, b) => a.sort - b.sort)
          .map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
                category === entry.id ? "bg-gold text-ink" : "bg-panel text-cream/80"
              }`}
            >
              {tName(entry.name, locale)}
            </button>
          ))}
      </div>

      <div className="grid gap-3">
        {filtered.map((product) => (
          <article
            key={product.id}
            className="flex gap-3 rounded-3xl border border-white/10 bg-panel p-3"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
              <Image
                src={product.image}
                alt={tName(product.name, locale)}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium">{tName(product.name, locale)}</h2>
                <p className="text-gold">{formatSek(product.price, locale)}</p>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted">
                {tName(product.description, locale)}
              </p>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex gap-2 text-[11px] text-gold">
                  {product.vegetarian ? <span>{dict.vegetarian}</span> : null}
                  {product.spicy ? <span>{dict.spicy}</span> : null}
                  {!product.available ? <span>{dict.unavailable}</span> : null}
                </div>
                <button
                  type="button"
                  disabled={!product.available}
                  onClick={() => add(product.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1.5 text-xs text-ink disabled:opacity-40"
                >
                  <HiOutlinePlus />
                  {dict.add}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
