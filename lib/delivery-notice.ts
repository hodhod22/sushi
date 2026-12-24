import { headers } from "next/headers";
import { getStore, updateStore } from "@/lib/db";
import { sendDeliveryNotice } from "@/lib/mail";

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

export async function sendDeliveryNoticeIfNeeded(orderId: string) {
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  const user = store.users.find((entry) => entry.id === order?.userId);
  if (!order?.deliveredAt || !order.deliveryNumber || !user?.email) return;
  if (order.deliveryNoticeSentAt) return;

  const result = await sendDeliveryNotice({
    to: user.email,
    name: user.name,
    orderId: order.id,
    deliveryNumber: order.deliveryNumber,
    deliveredAt: order.deliveredAt,
    fulfillment: order.fulfillment,
    orderUrl: await orderUrl(order.id),
  });

  if (!result.sent) return;

  await updateStore((data) => {
    const current = data.orders.find((entry) => entry.id === orderId);
    if (current && !current.deliveryNoticeSentAt) {
      current.deliveryNoticeSentAt = new Date().toISOString();
    }
  });
}
