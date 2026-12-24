import { getStore } from "@/lib/db";
import {
  retrieveStripeSession,
  retrieveSwishPayment,
  stripeEnabled,
  swishEnabled,
} from "@/lib/payments";
import type { Order } from "@/lib/types";

export type PaymentCheck =
  | { status: "missing" }
  | { status: "paid"; order: Order }
  | { status: "unpaid"; order: Order }
  | { status: "failed"; order: Order };

function amountsMatch(expectedSek: number, paid: number | string | null) {
  if (paid == null) return false;
  return Math.abs(Number(paid) - expectedSek) < 0.01;
}

export function stripeSessionIds(order: Order) {
  const ids = new Set<string>();
  if (order.stripeSessionId) ids.add(order.stripeSessionId);
  for (const id of order.stripeSessionIds || []) {
    if (id) ids.add(id);
  }
  return [...ids];
}

export function swishPaymentIds(order: Order) {
  const ids = new Set<string>();
  if (order.swishId) ids.add(order.swishId);
  for (const id of order.swishIds || []) {
    if (id) ids.add(id);
  }
  return [...ids];
}

async function markOrderPaid(orderId: string) {
  const { markPaid } = await import("@/app/actions/order");
  await markPaid(orderId);
  const paidStore = await getStore();
  return paidStore.orders.find((entry) => entry.id === orderId) ?? null;
}

export async function verifyAndSettlePayment(orderId: string): Promise<PaymentCheck> {
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order) return { status: "missing" };

  if (order.paymentStatus === "paid") {
    const { sendReceiptIfNeeded } = await import("@/lib/receipt");
    await sendReceiptIfNeeded(order.id);
    const paidStore = await getStore();
    return {
      status: "paid",
      order: paidStore.orders.find((entry) => entry.id === orderId) ?? order,
    };
  }

  if (order.total === 0) {
    const paidOrder = await markOrderPaid(order.id);
    return paidOrder?.paymentStatus === "paid"
      ? { status: "paid", order: paidOrder }
      : { status: "unpaid", order };
  }

  if (order.paymentMethod === "stripe" && stripeEnabled()) {
    for (const sessionId of stripeSessionIds(order)) {
      try {
        const session = await retrieveStripeSession(sessionId);
        const paid =
          session.payment_status === "paid" && session.metadata?.orderId === order.id;
        const amountOk =
          session.amount_total != null &&
          session.amount_total === Math.round(order.total * 100);
        if (paid && amountOk) {
          const paidOrder = await markOrderPaid(order.id);
          return paidOrder ? { status: "paid", order: paidOrder } : { status: "missing" };
        }
      } catch {
        continue;
      }
    }
    return { status: "unpaid", order };
  }

  if (order.paymentMethod === "swish" && swishEnabled()) {
    let failed = false;
    for (const swishId of swishPaymentIds(order)) {
      try {
        const payment = await retrieveSwishPayment(swishId);
        if (payment.status === "PAID" && amountsMatch(order.total, payment.amount)) {
          const paidOrder = await markOrderPaid(order.id);
          return paidOrder ? { status: "paid", order: paidOrder } : { status: "missing" };
        }
        if (["DECLINED", "ERROR", "CANCELLED"].includes(payment.status)) {
          failed = true;
        }
      } catch {
        continue;
      }
    }
    return failed ? { status: "failed", order } : { status: "unpaid", order };
  }

  return { status: "unpaid", order };
}
