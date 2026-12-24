"use client";

import { updateOrderStatusAction } from "@/app/actions/admin";
import { formatSek } from "@/lib/i18n";
import type { Order, OrderStatus } from "@/lib/types";
import { useLocale } from "./providers";

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  paid: "preparing",
  preparing: "ready",
  ready: "delivering",
  delivering: "completed",
};

export function AdminOrders({ orders }: { orders: Order[] }) {
  const { dict, locale } = useLocale();

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">{dict.orders}</h1>
      {orders.map((order) => (
        <article key={order.id} className="rounded-3xl border border-white/10 bg-panel p-4">
          <div className="flex justify-between gap-3">
            <div>
              <p>{order.id}</p>
              <p className="text-sm text-muted">
                {dict[order.status]} · {order.paymentMethod} · {order.phone}
              </p>
            </div>
            <p className="text-gold">{formatSek(order.total, locale)}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {nextStatus[order.status] ? (
              <form action={updateOrderStatusAction}>
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="status" value={nextStatus[order.status]} />
                <button className="rounded-full bg-gold px-3 py-1 text-sm text-ink">
                  {dict.continue}
                </button>
              </form>
            ) : null}
            {order.status !== "cancelled" && order.status !== "completed" ? (
              <form action={updateOrderStatusAction}>
                <input type="hidden" name="id" value={order.id} />
                <input type="hidden" name="status" value="cancelled" />
                <button className="rounded-full border border-rose-400/40 px-3 py-1 text-sm text-rose-300">
                  {dict.markCancelled}
                </button>
              </form>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
