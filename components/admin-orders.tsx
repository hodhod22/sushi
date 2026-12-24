"use client";

import Link from "next/link";
import { updateOrderStatusAction } from "@/app/actions/admin";
import { confirmAdminDeliveryAction } from "@/app/actions/delivery";
import { formatSek } from "@/lib/i18n";
import type { Order, OrderStatus } from "@/lib/types";
import { useLocale } from "./providers";

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  paid: "preparing",
  preparing: "ready",
  ready: "delivering",
};

export function AdminOrders({ orders }: { orders: Order[] }) {
  const { dict, locale } = useLocale();

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">{dict.orders}</h1>
      <p className="text-sm text-muted">{dict.adminConfirmHint}</p>
      <Link href="/leverans" className="inline-flex text-sm text-gold">
        {dict.courierLink}
      </Link>
      {orders.map((order) => (
        <article key={order.id} className="rounded-3xl border border-white/10 bg-panel p-4">
          <div className="flex justify-between gap-3">
            <div>
              <p>{order.id}</p>
              <p className="text-sm text-muted">
                {dict[order.status]} · {order.paymentMethod} · {order.phone}
              </p>
              {order.scheduledFor ? (
                <p className="text-sm text-gold">
                  {dict.scheduledFor}:{" "}
                  {new Date(order.scheduledFor).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
                    timeZone: "Europe/Stockholm",
                  })}
                </p>
              ) : null}
              {order.notes ? <p className="text-sm text-muted">{order.notes}</p> : null}
              {order.deliveryNumber ? (
                <p className="text-sm text-muted">
                  {dict.deliveryNumber}: {order.deliveryNumber}
                </p>
              ) : null}
              {order.deliveredAt ? (
                <p className="text-sm text-gold">
                  {dict.deliveredAt}:{" "}
                  {new Date(order.deliveredAt).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
                    timeZone: "Europe/Stockholm",
                  })}
                  {order.courierName ? ` · ${order.courierName}` : ""}
                </p>
              ) : null}
              {order.deliveryIssue ? (
                <p className="text-sm text-rose-300">
                  {dict.openIssue}: {order.deliveryIssue}
                </p>
              ) : null}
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
            {["ready", "delivering"].includes(order.status) ? (
              <form action={confirmAdminDeliveryAction} className="flex w-full flex-col gap-2 sm:flex-row">
                <input type="hidden" name="deliveryNumber" value={order.deliveryNumber || ""} />
                <input
                  name="receiveCode"
                  required
                  placeholder={dict.receiveCode}
                  className="rounded-full border border-white/10 bg-ink px-3 py-1 text-sm"
                />
                <input
                  name="courierName"
                  placeholder={dict.courierName}
                  className="rounded-full border border-white/10 bg-ink px-3 py-1 text-sm"
                />
                <button className="rounded-full bg-gold px-3 py-1 text-sm text-ink">
                  {dict.confirmDelivery}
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
