"use client";

import {
  confirmCustomerReceiptAction,
  reportDeliveryIssueAction,
} from "@/app/actions/delivery";
import type { Order } from "@/lib/types";
import { useLocale } from "./providers";

function formatWhen(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
    timeZone: "Europe/Stockholm",
  });
}

export function OrderDelivery({ order }: { order: Order }) {
  const { dict, locale } = useLocale();
  if (order.paymentStatus !== "paid" || order.status === "cancelled") return null;

  const delivered = Boolean(order.deliveredAt);
  const byLabel =
    order.deliveredBy === "courier"
      ? dict.deliveredByCourier
      : order.deliveredBy === "customer"
        ? dict.deliveredByCustomer
        : order.deliveredBy === "admin"
          ? dict.deliveredByAdmin
          : null;

  return (
    <section className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4">
      {order.deliveryNumber ? (
        <p>
          {dict.deliveryNumber}: <span className="text-gold">{order.deliveryNumber}</span>
        </p>
      ) : null}
      {!delivered && order.receiveCode ? (
        <>
          <p>
            {dict.receiveCode}: <span className="text-gold">{order.receiveCode}</span>
          </p>
          <p className="text-sm text-muted">{dict.receiveCodeHint}</p>
        </>
      ) : null}
      {delivered ? (
        <div>
          <p className="text-gold">
            {order.fulfillment === "pickup" ? dict.foodPickedUp : dict.foodDelivered}
          </p>
          <p className="text-sm text-muted">
            {dict.deliveredAt}: {formatWhen(order.deliveredAt!, locale)}
          </p>
          {byLabel ? <p className="text-sm text-muted">{byLabel}</p> : null}
          {order.courierName ? (
            <p className="text-sm text-muted">
              {dict.courierName}: {order.courierName}
            </p>
          ) : null}
        </div>
      ) : null}
      {!order.customerConfirmedAt && ["ready", "delivering", "completed"].includes(order.status) ? (
        <form action={confirmCustomerReceiptAction}>
          <input type="hidden" name="orderId" value={order.id} />
          <button className="w-full rounded-full bg-gold py-3 text-ink">
            {dict.confirmReceived}
          </button>
        </form>
      ) : null}
      <form action={reportDeliveryIssueAction} className="space-y-2">
        <input type="hidden" name="orderId" value={order.id} />
        <textarea
          name="issue"
          required
          defaultValue={order.deliveryIssue}
          placeholder={dict.issuePlaceholder}
          className="min-h-24 w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <button className="rounded-full border border-white/15 px-4 py-2 text-sm">
          {dict.reportIssue}
        </button>
        {order.deliveryIssueAt ? (
          <p className="text-sm text-muted">{dict.issueSaved}</p>
        ) : null}
      </form>
    </section>
  );
}
