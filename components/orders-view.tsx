"use client";

import Link from "next/link";
import { formatSek, tName } from "@/lib/i18n";
import type { Order } from "@/lib/types";
import { useLocale } from "./providers";

export function OrdersView({ orders }: { orders: Order[] }) {
  const { dict, locale } = useLocale();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl">{dict.orderHistory}</h1>
      {!orders.length ? <p className="text-muted">{dict.noOrders}</p> : null}
      <div className="space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block rounded-3xl border border-white/10 bg-panel p-4"
          >
            <div className="flex justify-between">
              <p>{order.id}</p>
              <p className="text-gold">{formatSek(order.total, locale)}</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              {dict[order.status]} · {new Date(order.createdAt).toLocaleString(locale)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function OrderDetailView({ order }: { order: Order }) {
  const { dict, locale } = useLocale();
  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl">{dict.thanks}</h1>
      <div className="rounded-3xl border border-white/10 bg-panel p-4">
        <p>{order.id}</p>
        <p className="mt-2 text-gold">{dict[order.status]}</p>
        <p className="text-sm text-muted">
          {order.paymentStatus === "paid" ? dict.paid : dict.unpaid}
        </p>
      </div>
      <div className="space-y-2">
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between text-sm">
            <span>
              {item.quantity} × {tName(item.name, locale)}
            </span>
            <span>{formatSek(item.price * item.quantity, locale)}</span>
          </div>
        ))}
      </div>
      {order.discount ? (
        <p className="text-sm text-muted">
          {dict.discount}: -{formatSek(order.discount, locale)}
        </p>
      ) : null}
      <p className="text-gold">
        {dict.total}: {formatSek(order.total, locale)}
      </p>
      {order.loyaltyEarned ? (
        <p className="text-sm text-muted">
          {dict.loyaltyEarned}: {formatSek(order.loyaltyEarned, locale)}
        </p>
      ) : null}
    </div>
  );
}
