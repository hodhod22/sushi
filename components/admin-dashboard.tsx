"use client";

import { useMemo, useState } from "react";
import { formatSek, tName } from "@/lib/i18n";
import {
  categoryRevenue,
  ordersInPeriod,
  productSales,
  revenueFor,
  revenueSeries,
  type SalesPeriod,
} from "@/lib/sales";
import type { Category, Order, Product } from "@/lib/types";
import { BarChart, PieChart } from "./charts";
import { useLocale } from "./providers";

export function AdminDashboard({
  orders,
  products,
  categories,
  customers,
  openOrders,
}: {
  orders: Order[];
  products: Product[];
  categories: Category[];
  customers: number;
  openOrders: number;
}) {
  const { dict, locale } = useLocale();
  const [period, setPeriod] = useState<SalesPeriod>("day");

  const dayRevenue = revenueFor(orders, "day");
  const weekRevenue = revenueFor(orders, "week");
  const yearRevenue = revenueFor(orders, "year");
  const series = revenueSeries(orders, period, locale);
  const categorySlices = categoryRevenue(orders, products, categories, period).map((entry) => ({
    key: entry.key,
    label: tName(entry.name, locale),
    value: entry.value,
  }));

  const ranked = useMemo(() => {
    const periodOrders = ordersInPeriod(orders, period);
    return productSales(periodOrders, products).filter((entry) => entry.quantity > 0);
  }, [orders, period, products]);

  const productBars = ranked.slice(0, 8).map((entry) => ({
    key: entry.productId,
    label: tName(entry.name, locale),
    value: entry.quantity,
  }));
  const productPie = ranked.slice(0, 6).map((entry) => ({
    key: entry.productId,
    label: tName(entry.name, locale),
    value: entry.quantity,
  }));
  const otherQty = ranked.slice(6).reduce((sum, entry) => sum + entry.quantity, 0);
  if (otherQty) {
    productPie.push({ key: "other", label: dict.otherItems, value: otherQty });
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl">Koyo Admin</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">{dict.revenueDay}</p>
          <p className="mt-2 font-display text-3xl text-gold">{formatSek(dayRevenue, locale)}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">{dict.revenueWeek}</p>
          <p className="mt-2 font-display text-3xl text-gold">{formatSek(weekRevenue, locale)}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">{dict.revenueYear}</p>
          <p className="mt-2 font-display text-3xl text-gold">{formatSek(yearRevenue, locale)}</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">{dict.openOrders}</p>
          <p className="mt-2 font-display text-3xl">{openOrders}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">{dict.customers}</p>
          <p className="mt-2 font-display text-3xl">{customers}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {(["day", "week", "year"] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setPeriod(entry)}
            className={`rounded-full px-4 py-2 text-sm ${
              period === entry ? "bg-gold text-ink" : "bg-panel"
            }`}
          >
            {entry === "day" ? dict.periodDay : entry === "week" ? dict.periodWeek : dict.periodYear}
          </button>
        ))}
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <h2 className="font-display text-2xl">{dict.revenueBars}</h2>
          <div className="mt-4">
            <BarChart points={series} formatValue={(value) => formatSek(value, locale)} />
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <h2 className="font-display text-2xl">{dict.revenuePie}</h2>
          <div className="mt-4">
            {categorySlices.length ? (
              <PieChart slices={categorySlices} />
            ) : (
              <p className="text-sm text-muted">{dict.noSales}</p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl">{dict.bestSellers}</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-panel p-5">
            <h3 className="font-display text-2xl">{dict.salesBars}</h3>
            <div className="mt-4">
              {productBars.length ? (
                <BarChart points={productBars} />
              ) : (
                <p className="text-sm text-muted">{dict.noSales}</p>
              )}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-panel p-5">
            <h3 className="font-display text-2xl">{dict.salesPie}</h3>
            <div className="mt-4">
              {productPie.length ? (
                <PieChart slices={productPie} />
              ) : (
                <p className="text-sm text-muted">{dict.noSales}</p>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          {ranked.map((entry, index) => (
            <article
              key={entry.productId}
              className="flex items-center justify-between rounded-3xl border border-white/10 bg-panel px-4 py-3"
            >
              <p>
                {index + 1}. {tName(entry.name, locale)}
              </p>
              <p className="text-sm text-gold">
                {entry.quantity} {dict.soldCount} · {formatSek(entry.revenue, locale)}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
