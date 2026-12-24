import { headers } from "next/headers";
import { getStore, updateStore } from "@/lib/db";
import { sendOrderReceipt } from "@/lib/mail";
import { receiptWasSent } from "@/lib/receipt-status";

export { receiptWasSent };

async function orderUrl(orderId: string) {
  try {
    const headerStore = await headers();
    const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
    const proto = headerStore.get("x-forwarded-proto") || "http";
    if (!host) return undefined;
    return `${proto}://${host}/orders/${orderId}`;
  } catch {
    return undefined;
  }
}

function receiptClaimIsFresh(value: string | null) {
  if (!value?.startsWith("sending:")) return false;
  const claimedAt = Date.parse(value.slice("sending:".length));
  return Number.isFinite(claimedAt) && Date.now() - claimedAt < 2 * 60 * 1000;
}

export async function sendReceiptIfNeeded(orderId: string) {
  let claimed = false;

  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order || order.paymentStatus !== "paid") return;
    if (receiptWasSent(order.receiptSentAt) || receiptClaimIsFresh(order.receiptSentAt)) {
      return;
    }
    order.receiptSentAt = `sending:${new Date().toISOString()}`;
    claimed = true;
  });

  if (!claimed) return;

  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  const user = store.users.find((entry) => entry.id === order?.userId);
  if (!order || !user?.email) {
    await updateStore((data) => {
      const current = data.orders.find((entry) => entry.id === orderId);
      if (current?.receiptSentAt?.startsWith("sending:")) current.receiptSentAt = null;
    });
    return;
  }

  const result = await sendOrderReceipt({
    to: user.email,
    name: user.name,
    orderId: order.id,
    createdAt: order.createdAt,
    items: order.items,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    discount: order.discount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    fulfillment: order.fulfillment,
    address: order.address,
    postalCode: order.postalCode,
    city: order.city,
    orderUrl: await orderUrl(order.id),
  });

  await updateStore((data) => {
    const current = data.orders.find((entry) => entry.id === orderId);
    if (!current) return;
    current.receiptSentAt = result.sent ? new Date().toISOString() : null;
  });
}
