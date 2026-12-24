"use client";

import Image from "next/image";
import Link from "next/link";
import { HiOutlineMapPin, HiOutlineClock, HiOutlineSparkles } from "react-icons/hi2";
import { sortMenuGroups } from "@/lib/diet";
import { formatSek, tName } from "@/lib/i18n";
import { formatHours, todayHours } from "@/lib/hours";
import type { OpeningHours, Product, StoreSettings } from "@/lib/types";
import { useCart, useLocale } from "./providers";
import { StatusPill } from "./status-pill";

export function HomeView({
  settings,
  hours,
  products,
  open,
}: {
  settings: StoreSettings;
  hours: OpeningHours;
  products: Product[];
  open: boolean;
}) {
  const { dict, locale } = useLocale();
  const { add } = useCart();
  const featured = sortMenuGroups(
    products.filter((product) => product.featured && product.available),
  );
  const today = todayHours(hours);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10">
        <div className="relative h-72 sm:h-96">
          <Image src="/hero.jpg" alt="Koyo" fill sizes="(max-width: 1024px) 100vw, 900px" className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
          <StatusPill open={open && !settings.ordersPaused} />
          {settings.ordersPaused ? (
            <p className="mt-2 text-sm text-rose-200">
              {tName(settings.pauseMessage || { sv: dict.kitchenPaused, en: dict.kitchenPaused }, locale)}
            </p>
          ) : (
            <p className="mt-2 text-sm text-cream/80">
              {dict.waitTime}: {settings.estimatedWaitMinutes || 35} {dict.minutes}
            </p>
          )}
          <h1 className="mt-3 font-display text-5xl tracking-wide sm:text-6xl">Koyo</h1>
          <p className="mt-2 max-w-xl text-sm text-cream/80 sm:text-base">{dict.heroCopy}</p>
          <Link
            href="/menu"
            className="mt-5 inline-flex rounded-full bg-gold px-5 py-3 text-sm font-medium text-ink"
          >
            {dict.orderNow}
          </Link>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-panel p-4">
          <HiOutlineMapPin className="text-2xl text-gold" />
          <p className="mt-3 text-sm">{dict.deliveryZone}</p>
          <p className="mt-1 text-xs text-muted">
            {settings.address}, {settings.city}
          </p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-4">
          <HiOutlineClock className="text-2xl text-gold" />
          <p className="mt-3 text-sm">
            {dict.today}: {formatHours(today, locale)}
          </p>
          <p className="mt-1 text-xs text-muted">{dict.pickupInfo}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-4">
          <HiOutlineSparkles className="text-2xl text-gold" />
          <p className="mt-3 text-sm">{tName(settings.tagline, locale)}</p>
          <p className="mt-1 text-xs text-muted">{settings.phone}</p>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-3xl">{dict.featured}</h2>
          <Link href="/menu" className="text-sm text-gold">
            {dict.menu}
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {featured.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-3xl border border-white/10 bg-panel"
            >
              <Link href={`/menu/${product.id}`} className="relative block h-44">
                <Image src={product.image} alt={tName(product.name, locale)} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
              </Link>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium">
                      <Link href={`/menu/${product.id}`}>{tName(product.name, locale)}</Link>
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {tName(product.description, locale)}
                    </p>
                  </div>
                  <p className="text-gold">{formatSek(product.price, locale)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => add(product.id)}
                  className="mt-4 w-full rounded-full bg-gold py-2 text-sm text-ink"
                >
                  {dict.add}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
