"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { rateOrderAction } from "@/app/actions/account";
import { resumePaymentAction } from "@/app/actions/order";
import { formatSek, tName } from "@/lib/i18n";
import { receiptWasSent } from "@/lib/receipt-status";
import type { Order, OrderStatus } from "@/lib/types";
import { OrderDelivery } from "./order-delivery";
import { useCart, useLocale } from "./providers";

function formatOrderDate(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
    timeZone: "Europe/Stockholm",
  });
}

export function OrdersView({ orders }: { orders: Order[] }) {
  const { dict, locale } = useLocale();

  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl">{dict.orderHistory}</h1>
      <p className="text-sm text-muted">{dict.orderHistoryHint}</p>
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
              {dict[order.status]} · {formatOrderDate(order.createdAt, locale)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

const STATUS_STEPS: OrderStatus[] = [
  "paid",
  "preparing",
  "ready",
  "delivering",
  "completed",
];

export function OrderDetailView({ order: initial }: { order: Order }) {
  const { dict, locale } = useLocale();
  const { replace } = useCart();
  const router = useRouter();
  const [order, setOrder] = useState(initial);
  const [reviewState, setReviewState] = useState<"idle" | "saved">("idle");
  const paid = order.paymentStatus === "paid";

  useEffect(() => {
    if (!paid || order.status === "completed" || order.status === "cancelled") return;
    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/orders/${order.id}`);
      if (!response.ok) return;
      const next = (await response.json()) as { order?: Order };
      if (next.order) setOrder(next.order);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [order.id, order.status, paid]);
  return (
    <div className="space-y-5">
      <h1 className="font-display text-4xl">{paid ? dict.thanks : dict.paymentCheck}</h1>
      <div className="rounded-3xl border border-white/10 bg-panel p-4">
        <p>{order.id}</p>
        <p className="mt-2 text-gold">{dict.liveStatus}: {dict[order.status]}</p>
        {order.scheduledFor ? (
          <p className="text-sm text-muted">
            {dict.scheduledFor}:{" "}
            {new Date(order.scheduledFor).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
              timeZone: "Europe/Stockholm",
              dateStyle: "short",
              timeStyle: "short",
            })}
          </p>
        ) : null}
        <ol className="mt-3 flex flex-wrap gap-2 text-xs">
          {STATUS_STEPS.map((step) => {
            const active = STATUS_STEPS.indexOf(step) <= STATUS_STEPS.indexOf(order.status);
            return (
              <li
                key={step}
                className={`rounded-full px-3 py-1 ${active ? "bg-gold text-ink" : "bg-ink text-muted"}`}
              >
                {dict[step]}
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted">
          {paid ? dict.paid : dict.unpaid}
        </p>
        {paid ? (
          <p className="mt-2 text-sm text-muted">
            {receiptWasSent(order.receiptSentAt) ? dict.receiptSent : dict.receiptPending}
          </p>
        ) : null}
        {!paid ? (
          <p className="mt-2 text-sm text-muted">{dict.paymentWaiting}</p>
        ) : null}
      </div>
      {!paid ? (
        <form action={resumePaymentAction}>
          <input type="hidden" name="orderId" value={order.id} />
          <button className="w-full rounded-full bg-gold py-3 text-ink">
            {dict.resumePayment}
          </button>
        </form>
      ) : null}
      <div className="space-y-2">
        {order.items.map((item) => (
          <div
            key={`${item.productId}-${item.complimentary ? "gift" : "paid"}`}
            className="flex justify-between text-sm"
          >
            <span>
              {item.quantity} × {tName(item.name, locale)}
              {item.complimentary ? ` · ${dict.complimentary}` : ""}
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
      <OrderDelivery order={order} />
      {paid ? (
        <button
          type="button"
          className="rounded-full border border-gold/40 px-4 py-2 text-gold"
          onClick={() => {
            replace(
              order.items
                .filter((item) => !item.complimentary)
                .map((item) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                  pieces: item.pieces,
                })),
            );
            router.push("/cart");
          }}
        >
          {dict.reorder}
        </button>
      ) : null}
      {(order.deliveredAt || order.status === "completed") && !order.rating ? (
        <form
          action={async (formData) => {
            const result = await rateOrderAction(formData);
            if (result?.ok) setReviewState("saved");
          }}
          className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4"
        >
          <input type="hidden" name="orderId" value={order.id} />
          <label className="block text-sm">
            {dict.rating}
            <select name="rating" className="mt-2 w-full rounded-2xl border border-white/10 bg-ink px-4 py-3">
              {[5, 4, 3, 2, 1].map((score) => (
                <option key={score} value={score}>
                  {score}
                </option>
              ))}
            </select>
          </label>
          <textarea
            name="review"
            placeholder={dict.review}
            className="min-h-24 w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
          <button className="rounded-full bg-gold px-4 py-2 text-ink">{dict.sendReview}</button>
          {reviewState === "saved" ? <p className="text-sm text-emerald-300">{dict.thanksReview}</p> : null}
        </form>
      ) : null}
      {order.rating ? (
        <p className="text-sm text-gold">
          {dict.rating}: {order.rating}/5 {order.review ? `· ${order.review}` : ""}
        </p>
      ) : null}
    </div>
  );
}
