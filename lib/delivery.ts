import type { DeliveredBy, Order, StoreData } from "./types";

const MAX_ATTEMPTS = 8;

export function makeDeliveryNumber() {
  return `LEV-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

export function makeReceiveCode() {
  return String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
}

export function ensureDeliveryCodes(store: StoreData, order: Order) {
  if (order.paymentStatus !== "paid") return false;
  let changed = false;
  if (!order.deliveryNumber) {
    let next = makeDeliveryNumber();
    while (store.orders.some((entry) => entry.deliveryNumber === next)) {
      next = makeDeliveryNumber();
    }
    order.deliveryNumber = next;
    changed = true;
  }
  if (!order.receiveCode) {
    order.receiveCode = makeReceiveCode();
    changed = true;
  }
  return changed;
}

export function normalizeDeliveryNumber(value: string) {
  return value.trim().toUpperCase().replaceAll(" ", "");
}

export function normalizeReceiveCode(value: string) {
  return value.trim().replaceAll(" ", "");
}

export type DeliveryConfirmResult =
  | { ok: true; orderId: string }
  | { ok: false; error: "missing" | "code" | "locked" | "status" | "done" };

export function confirmDeliveryInStore(
  store: StoreData,
  input: {
    deliveryNumber: string;
    receiveCode: string;
    deliveredBy: DeliveredBy;
    courierName?: string;
  },
): DeliveryConfirmResult {
  const deliveryNumber = normalizeDeliveryNumber(input.deliveryNumber);
  const receiveCode = normalizeReceiveCode(input.receiveCode);
  const order = store.orders.find((entry) => entry.deliveryNumber === deliveryNumber);
  if (!order) return { ok: false, error: "missing" };
  if (order.status === "cancelled" || order.paymentStatus !== "paid") {
    return { ok: false, error: "status" };
  }
  if (order.status === "completed" && order.deliveredAt) {
    if (order.receiveCode && order.receiveCode === receiveCode) {
      return { ok: true, orderId: order.id };
    }
    return { ok: false, error: "done" };
  }
  if (!["ready", "delivering", "completed"].includes(order.status)) {
    return { ok: false, error: "status" };
  }
  if ((order.deliveryAttempts || 0) >= MAX_ATTEMPTS) {
    return { ok: false, error: "locked" };
  }
  if (!order.receiveCode || order.receiveCode !== receiveCode) {
    order.deliveryAttempts = (order.deliveryAttempts || 0) + 1;
    return { ok: false, error: order.deliveryAttempts >= MAX_ATTEMPTS ? "locked" : "code" };
  }

  const now = new Date().toISOString();
  order.status = "completed";
  order.deliveredAt = now;
  order.deliveredBy = input.deliveredBy;
  order.courierName = (input.courierName || "").trim();
  order.deliveryAttempts = 0;
  if (input.deliveredBy === "customer") {
    order.customerConfirmedAt = now;
  }
  return { ok: true, orderId: order.id };
}
