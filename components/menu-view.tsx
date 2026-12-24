"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  HiOutlineBeaker,
  HiOutlineCake,
  HiOutlineExclamationTriangle,
  HiOutlineFire,
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
  HiOutlineUserGroup,
  HiOutlineViewColumns,
} from "react-icons/hi2";
import { LuFish, LuSoup } from "react-icons/lu";
import { ALLERGENS, ALLERGEN_LABELS, isAlcoholProduct } from "@/lib/allergens";
import {
  DIET_CATEGORY_IDS,
  DRINKS_MENU_ID,
  extrasGroupRank,
  isVeganProduct,
  menuGroupRank,
  productMatchesMenuCategory,
  SIDES_CATEGORY_ID,
  sortMenuForCategory,
} from "@/lib/diet";
import { formatSek, tName } from "@/lib/i18n";
import type { Allergen, Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

const INITIAL_VISIBLE = 10;
const ROWS_PER_LOAD = 4;

function gridColumnCount(grid: HTMLDivElement | null) {
  if (!grid) return 1;
  const columns = getComputedStyle(grid)
    .gridTemplateColumns.split(" ")
    .filter(Boolean).length;
  return Math.max(1, columns);
}

function menuIcons(dict: {
  all: string;
  catSignature: string;
  catOmakase: string;
  catSharing: string;
  catNigiri: string;
  catSashimi: string;
  catMaki: string;
  sides: string;
  drinks: string;
}) {
  return [
    { id: "all", label: dict.all, icon: HiOutlineSquares2X2 },
    { id: "signature", label: dict.catSignature, icon: HiOutlineSparkles },
    { id: "omakase", label: dict.catOmakase, icon: HiOutlineFire },
    { id: "sharing", label: dict.catSharing, icon: HiOutlineUserGroup },
    { id: "nigiri", label: dict.catNigiri, icon: LuFish },
    { id: "sashimi", label: dict.catSashimi, icon: LuSoup },
    { id: "maki", label: dict.catMaki, icon: HiOutlineViewColumns },
    { id: SIDES_CATEGORY_ID, label: dict.sides, icon: HiOutlineCake },
    { id: DRINKS_MENU_ID, label: dict.drinks, icon: HiOutlineBeaker },
  ];
}

export function MenuView({
  products,
  sales = {},
}: {
  products: Product[];
  sales?: Record<string, number>;
}) {
  const { dict, locale } = useLocale();
  const { add, favorites, toggleFavorite } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [hiddenAllergens, setHiddenAllergens] = useState<Allergen[]>([]);
  const [allergenOpen, setAllergenOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const gridRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const filterKey = `${category}|${query}|${hiddenAllergens.join(",")}`;
  const [seenFilter, setSeenFilter] = useState(filterKey);

  const filterChanged = filterKey !== seenFilter;
  if (filterChanged) {
    setSeenFilter(filterKey);
    setVisibleCount(INITIAL_VISIBLE);
  }
  const shownCount = filterChanged ? INITIAL_VISIBLE : visibleCount;

  const extrasView = category === SIDES_CATEGORY_ID || category === DRINKS_MENU_ID;
  const filtered = useMemo(() => {
    return sortMenuForCategory(
      products.filter((product) => {
        const matchesCategory = productMatchesMenuCategory(product, category);
        const haystack = `${product.name.sv} ${product.name.en} ${product.description.sv} ${product.description.en}`.toLowerCase();
        const hidden = hiddenAllergens.some((allergen) =>
          (product.allergens || []).includes(allergen),
        );
        return matchesCategory && haystack.includes(query.toLowerCase()) && !hidden;
      }),
      category,
    );
  }, [products, category, query, hiddenAllergens]);
  const groupRank = (product: Product) =>
    extrasView ? extrasGroupRank(product, category) : menuGroupRank(product);
  const showGroupHeadings = new Set(filtered.map(groupRank)).size > 1;

  const visible = filtered.slice(0, shownCount);
  const hasMore = shownCount < filtered.length;

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const loadMore = () => {
      setVisibleCount((count) =>
        Math.min(
          filtered.length,
          count + ROWS_PER_LOAD * gridColumnCount(gridRef.current),
        ),
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(sentinel);

    const rect = sentinel.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 240) loadMore();

    return () => observer.disconnect();
  }, [filtered.length, hasMore, visibleCount]);

  return (
    <div className="space-y-5">
      <h1 className="sr-only">{dict.menu}</h1>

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
        {menuIcons(dict).map((entry) => {
          const Icon = entry.icon;
          const active = category === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={`flex min-w-[4.4rem] flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] ${
                active ? "bg-gold text-ink" : "bg-panel text-cream/80"
              }`}
            >
              <Icon className="text-xl" />
              {entry.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {DIET_CATEGORY_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            className={`rounded-full px-4 py-2 text-sm ${
              category === id ? "bg-gold text-ink" : "bg-panel text-cream/80"
            }`}
          >
            {id === "vegan" ? dict.vegan : dict.vegetarian}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAllergenOpen((open) => !open)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
            allergenOpen || hiddenAllergens.length
              ? "bg-rose-400 text-ink"
              : "bg-panel text-cream/80"
          }`}
        >
          <HiOutlineExclamationTriangle className="text-lg" />
          {dict.allergenFilter}
          {hiddenAllergens.length ? ` · ${hiddenAllergens.length}` : ""}
        </button>
      </div>

      {allergenOpen ? (
        <div className="rounded-[1.5rem] border border-white/10 bg-panel p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm text-muted">{dict.allergenFilterHint}</p>
            <button
              type="button"
              onClick={() => setAllergenOpen(false)}
              className="text-xs text-gold"
            >
              {dict.closeAllergens}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((allergen) => {
              const active = hiddenAllergens.includes(allergen);
              return (
                <button
                  key={allergen}
                  type="button"
                  onClick={() =>
                    setHiddenAllergens((current) =>
                      current.includes(allergen)
                        ? current.filter((entry) => entry !== allergen)
                        : [...current, allergen],
                    )
                  }
                  className={`rounded-full px-3 py-1 text-xs ${
                    active ? "bg-rose-400 text-ink" : "bg-ink text-cream/80"
                  }`}
                >
                  {dict.hideAllergen} {tName(ALLERGEN_LABELS[allergen], locale)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div ref={gridRef} className="grid gap-3">
        {visible.map((product, index) => {
          const group = groupRank(product);
          const previousGroup = index === 0 ? null : groupRank(visible[index - 1]);
          const extrasHeading =
            category === DRINKS_MENU_ID
              ? group === 0
                ? dict.drinks
                : dict.sides
              : group === 0
                ? dict.sides
                : dict.drinks;
          const heading =
            showGroupHeadings && group !== previousGroup && (extrasView || group > 0)
              ? extrasView
                ? extrasHeading
                : group === 1
                  ? dict.sides
                  : dict.drinks
              : null;
          return (
            <div key={product.id} className="space-y-3">
              {heading ? (
                <h2 className="pt-2 font-display text-3xl">{heading}</h2>
              ) : null}
              <article className="overflow-hidden rounded-[2rem] border border-white/10 bg-panel">
            <Link href={`/menu/${product.id}`} className="relative block h-48">
              <Image
                src={product.image}
                alt={tName(product.name, locale)}
                fill
                sizes="(max-width: 1024px) 100vw, 700px"
                className="object-cover"
              />
            </Link>
            <div className="flex gap-3 p-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium">
                  <Link href={`/menu/${product.id}`} className="hover:text-gold">
                    {tName(product.name, locale)}
                  </Link>
                  {sales[product.id] ? (
                    <span className="ml-2 text-xs text-gold">
                      {sales[product.id]} {dict.soldCount}
                    </span>
                  ) : null}
                  {isAlcoholProduct(product) ? (
                    <span className="ml-2 text-xs text-gold">{dict.alcohol}</span>
                  ) : null}
                </h2>
                <p className="text-gold">{formatSek(product.price, locale)}</p>
              </div>
              {product.chefPick ? (
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-gold">{dict.chefPick}</p>
              ) : null}
              <p className="mt-1 line-clamp-2 text-sm text-muted">
                {tName(product.taste || product.description, locale)}
              </p>
              {product.origin ? (
                <p className="mt-1 text-[11px] text-muted">
                  {dict.originLabel}: {tName(product.origin, locale)}
                </p>
              ) : null}
              {(product.allergens || []).length ? (
                <p className="mt-1 text-[11px] text-muted">
                  {(product.allergens || [])
                    .map((allergen) => tName(ALLERGEN_LABELS[allergen], locale))
                    .join(", ")}
                </p>
              ) : null}
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex gap-2 text-[11px] text-gold">
                  {isVeganProduct(product) ? (
                    <span>{dict.vegan}</span>
                  ) : product.vegetarian ? (
                    <span>{dict.vegetarian}</span>
                  ) : null}
                  {product.spicy ? <span>{dict.spicy}</span> : null}
                  {!product.available ? <span>{dict.unavailable}</span> : null}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    className="rounded-full border border-white/15 px-2 py-1 text-xs text-gold"
                  >
                    {favorites.includes(product.id) ? dict.savedFavorite : dict.saveFavorite}
                  </button>
                  <button
                    type="button"
                    disabled={!product.available}
                    onClick={() =>
                      add(product.id, product.pieceOptions ? product.pieces : undefined)
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1.5 text-xs text-ink disabled:opacity-40"
                  >
                    <HiOutlinePlus />
                    {dict.add}
                  </button>
                </div>
              </div>
            </div>
            </div>
              </article>
            </div>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <p className="text-center text-xs text-muted">
          {dict.menuShowing
            .replace("{shown}", String(visible.length))
            .replace("{total}", String(filtered.length))}
          {hasMore ? ` · ${dict.menuScrollMore}` : ""}
        </p>
      ) : null}

      {hasMore ? <div ref={sentinelRef} className="h-8" aria-hidden="true" /> : null}
    </div>
  );
}
