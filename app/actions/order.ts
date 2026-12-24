"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getStore, updateStore } from "@/lib/db";
import { distanceKm, geocodeAddress } from "@/lib/geo";
import { isOpenNow } from "@/lib/hours";
import {
  createStripeCheckout,
  createSwishPayment,
  stripeEnabled,
} from "@/lib/payments";
import { applyLoyalty, earnLoyalty } from "@/lib/loyalty";
import { getSession } from "@/lib/session";
import type { CartItem, Fulfillment, Order, PaymentMethod } from "@/lib/types";

async function originUrl() {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || "http";
  return `${proto}://${host}`;
}

export async function placeOrderAction(input: {
  items: CartItem[];
  fulfillment: Fulfillment;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  notes: string;
  paymentMethod: PaymentMethod;
  useLoyalty: boolean;
}) {
  const session = await getSession();
  if (!session) return { error: "login" as const };

  const store = await getStore();
  if (!isOpenNow(store.hours)) return { error: "closed" as const };
  if (!input.items.length) return { error: "empty" as const };

  const lines = input.items
    .map((item) => {
      const product = store.products.find((entry) => entry.id === item.productId);
      if (!product || !product.available) return null;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      };
    })
    .filter((item) => item !== null);

  if (!lines.length) return { error: "empty" as const };

  const subtotal = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal < store.settings.minOrder) return { error: "min" as const };

  if (input.fulfillment === "delivery") {
    if (!store.settings.deliveryEnabled) return { error: "delivery" as const };
    const query = `${input.address}, ${input.postalCode} ${input.city}, Sweden`;
    try {
      const point = await geocodeAddress(query);
      const km = distanceKm(
        store.settings.originLat,
        store.settings.originLng,
        point.lat,
        point.lng,
      );
      if (km > store.settings.deliveryRadiusKm) {
        return { error: "zone" as const, km };
      }
    } catch {
      return { error: "address" as const };
    }
  }

  const deliveryFee =
    input.fulfillment === "delivery" ? store.settings.deliveryFee : 0;
  const gross = subtotal + deliveryFee;
  const customer = store.users.find((entry) => entry.id === session.userId);
  const discount =
    input.useLoyalty && customer
      ? applyLoyalty(customer.loyaltyBalance, gross)
      : 0;

  const order: Order = {
    id: `KOYO-${Date.now().toString(36).toUpperCase()}`,
    userId: session.userId,
    items: lines,
    fulfillment: input.fulfillment,
    address: input.address,
    postalCode: input.postalCode,
    city: input.city,
    phone: input.phone,
    notes: input.notes,
    subtotal,
    deliveryFee,
    discount,
    loyaltyEarned: 0,
    loyaltyAwarded: false,
    total: Math.max(0, gross - discount),
    paymentMethod: input.paymentMethod,
    paymentStatus: "unpaid",
    status: "pending_payment",
    stripeSessionId: null,
    swishId: null,
    createdAt: new Date().toISOString(),
  };

  await updateStore((data) => {
    data.orders.unshift(order);
    const user = data.users.find((entry) => entry.id === session.userId);
    if (user && discount) {
      user.loyaltyBalance = Math.max(0, user.loyaltyBalance - discount);
    }
    if (user) {
      if (input.phone) user.phone = input.phone;
      if (input.fulfillment === "delivery") {
        user.address = input.address;
        user.postalCode = input.postalCode;
        user.city = input.city;
      }
    }
  });

  const origin = await originUrl();

  if (input.paymentMethod === "stripe") {
    if (!stripeEnabled()) {
      if (order.total === 0) {
        await markPaid(order.id);
        redirect(`/orders/${order.id}?paid=1&demo=1`);
      }
      await markPaid(order.id);
      redirect(`/orders/${order.id}?paid=1&demo=1`);
    }
    if (order.total === 0) {
      await markPaid(order.id);
      redirect(`/orders/${order.id}?paid=1`);
    }
    const checkout = await createStripeCheckout(order, origin);
    await updateStore((data) => {
      const current = data.orders.find((entry) => entry.id === order.id);
      if (current) current.stripeSessionId = checkout.id;
    });
    if (!checkout.url) return { error: "stripe" as const };
    redirect(checkout.url);
  }

  if (order.total === 0) {
    await markPaid(order.id);
    redirect(`/orders/${order.id}?paid=1`);
  }

  const swish = await createSwishPayment(order, origin);
  await updateStore((data) => {
    const current = data.orders.find((entry) => entry.id === order.id);
    if (current) current.swishId = swish.id;
  });
  redirect(`/pay/swish/${order.id}`);
}

export async function markPaid(orderId: string) {
  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order) return;
    order.paymentStatus = "paid";
    if (order.status === "pending_payment") order.status = "paid";
    if (order.loyaltyAwarded) return;
    const earned = earnLoyalty(order.total, data.settings);
    const user = data.users.find((entry) => entry.id === order.userId);
    if (user) user.loyaltyBalance += earned;
    order.loyaltyEarned = earned;
    order.loyaltyAwarded = true;
  });
}

export async function restoreLoyalty(orderId: string) {
  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order || order.paymentStatus === "paid" || !order.discount) return;
    const user = data.users.find((entry) => entry.id === order.userId);
    if (user) user.loyaltyBalance += order.discount;
    order.discount = 0;
    order.total = order.subtotal + order.deliveryFee;
  });
}

export async function confirmDemoSwishAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");
  const orderId = String(formData.get("orderId") || "");
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order || order.userId !== session.userId) redirect("/orders");
  await markPaid(orderId);
  redirect(`/orders/${orderId}?paid=1`);
}

export async function confirmStripeReturn(orderId: string) {
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order?.stripeSessionId || !stripeEnabled()) return;
  const { retrieveStripeSession } = await import("@/lib/payments");
  const session = await retrieveStripeSession(order.stripeSessionId);
  if (session.payment_status === "paid") {
    await markPaid(orderId);
  }
}
