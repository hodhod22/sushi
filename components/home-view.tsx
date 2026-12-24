"use client";

import Image from "next/image";
import Link from "next/link";
import { formatSek, tName } from "@/lib/i18n";
import { formatHours, todayHours } from "@/lib/hours";
import type { OpeningHours, Product, StoreSettings } from "@/lib/types";
import { useCart, useLocale } from "./providers";
import { StatusPill } from "./status-pill";

export type PublicReview = {
  id: string;
  name: string;
  rating: number;
  review: string;
};

export function HomeView({
  settings,
  hours,
  products,
  open,
  reviews,
}: {
  settings: StoreSettings;
  hours: OpeningHours;
  products: Product[];
  open: boolean;
  reviews: PublicReview[];
}) {
  const { dict, locale } = useLocale();
  const { add } = useCart();
  const signatures = products.filter(
    (product) =>
      product.available &&
      (product.categoryId === "signature" || product.chefPick) &&
      product.categoryId !== "sides" &&
      !product.categoryId.startsWith("drinks"),
  );
  const today = todayHours(hours);

  return (
    <div className="space-y-14">
      <section className="relative -mx-4 overflow-hidden lg:-mx-8">
        <div className="relative h-[78vh] min-h-[32rem]">
          <Image
            src="/hero.jpg"
            alt="Koyo sushi"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/20" />
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-10 sm:px-10">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">{dict.tagline}</p>
          <h1 className="mt-4 font-display text-6xl tracking-[0.18em] sm:text-7xl">KOYO</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-cream/85 sm:text-base">
            {dict.heroCopy}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/menu"
              className="inline-flex rounded-full bg-gold px-6 py-3 text-sm font-medium text-ink"
            >
              {dict.orderNow}
            </Link>
            <Link href="/about" className="text-sm text-cream/80 underline-offset-4 hover:underline">
              {dict.about}
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">{dict.about}</p>
          <h2 className="mt-3 font-display text-4xl">{dict.storyTitle}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{dict.storyBody}</p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-panel p-5">
          <StatusPill open={open && !settings.ordersPaused} />
          <p className="mt-4 text-sm">
            {dict.today}: {formatHours(today, locale)}
          </p>
          <p className="mt-2 text-sm text-muted">{dict.pickupInfo}</p>
          <p className="mt-2 text-sm text-muted">{settings.phone}</p>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-4xl">{dict.featured}</h2>
          <Link href="/menu" className="text-sm text-gold">
            {dict.menu}
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {signatures.slice(0, 4).map((product) => (
            <article key={product.id} className="overflow-hidden rounded-[2rem] border border-white/10 bg-panel">
              <Link href={`/menu/${product.id}`} className="relative block h-56">
                <Image
                  src={product.image}
                  alt={tName(product.name, locale)}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </Link>
              <div className="p-5">
                {product.chefPick ? (
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{dict.chefPick}</p>
                ) : null}
                <div className="mt-2 flex items-start justify-between gap-3">
                  <h3 className="font-display text-3xl">
                    <Link href={`/menu/${product.id}`}>{tName(product.name, locale)}</Link>
                  </h3>
                  <p className="text-gold">{formatSek(product.price, locale)}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {tName(product.taste || product.description, locale)}
                </p>
                <button
                  type="button"
                  onClick={() => add(product.id, product.pieces && product.pieceOptions ? product.pieces : undefined)}
                  className="mt-4 rounded-full bg-gold px-4 py-2 text-sm text-ink"
                >
                  {dict.add}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="relative min-h-72 overflow-hidden rounded-[2rem]">
          <Image src="/kitchen.jpg" alt={dict.chefTitle} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">{dict.chef}</p>
          <h2 className="mt-3 font-display text-4xl">{dict.chefTitle}</h2>
          <p className="mt-4 text-sm leading-7 text-muted">{dict.chefBody}</p>
          <Link href="/about" className="mt-5 text-sm text-gold">
            {dict.about}
          </Link>
        </div>
      </section>

      <section>
        <h2 className="font-display text-4xl">{dict.reviewsTitle}</h2>
        {reviews.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {reviews.map((entry) => (
              <blockquote key={entry.id} className="rounded-[2rem] border border-white/10 bg-panel p-5">
                <p className="text-gold">{entry.rating}/5</p>
                <p className="mt-3 text-sm leading-6 text-cream/90">{entry.review}</p>
                <footer className="mt-3 text-xs text-muted">{entry.name}</footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">{dict.noReviews}</p>
        )}
      </section>
    </div>
  );
}
