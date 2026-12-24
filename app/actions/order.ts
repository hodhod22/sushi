"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getStore, updateStore } from "@/lib/db";
import { distanceKm, geocodeAddress } from "@/lib/geo";
import { isOpenNow } from "@/lib/hours";
import {
  createStripeCheckout,
  createSwishPayment,
  retrieveStripeSession,
  retrieveSwishPayment,
  stripeEnabled,
  swishEnabled,
} from "@/lib/payments";
import { verifyAndSettlePayment } from "@/lib/settle-payment";
import { isAlcoholProduct } from "@/lib/allergens";
import { unitPrice } from "@/lib/cart";
import { applyLoyalty, addLoyaltyLot, restoreLoyaltyLots, spendLoyaltyLots } from "@/lib/loyalty";
import { isValidSchedule } from "@/lib/schedule";
import { applyReferralCredit, awardReferralForFirstOrder } from "@/lib/referral";
import { ensureDeliveryCodes } from "@/lib/delivery";
import {
  availableSurplus,
  reserveSurplus,
  restoreSurplus,
  surplusGiftEligible,
} from "@/lib/surplus";
import { sendReceiptIfNeeded } from "@/lib/receipt";
import { getSession } from "@/lib/session";
import type { CartItem, Fulfillment, Order, PaymentMethod } from "@/lib/types";

function rememberStripeSession(order: Order, sessionId: string) {
  order.stripeSessionId = sessionId;
  order.stripeSessionIds = Array.from(
    new Set([...(order.stripeSessionIds || []), sessionId]),
  );
}

function rememberSwishPayment(order: Order, swishId: string, token: string | null) {
  order.swishId = swishId;
  order.swishToken = token;
  order.swishIds = Array.from(new Set([...(order.swishIds || []), swishId]));
}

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
  scheduledFor?: string;
  ageConfirmed?: boolean;
  saveAddress?: boolean;
  addressLabel?: string;
  surplusProductId?: string;
  packaging?: boolean;
}) {
  const session = await getSession();
  if (!session) return { error: "login" as const };

  const store = await getStore();
  if (store.settings.ordersPaused) return { error: "paused" as const };
  const scheduledFor = input.scheduledFor?.trim() || "";
  if (scheduledFor) {
    if (!isValidSchedule(store.hours, scheduledFor, store.settings.estimatedWaitMinutes || 30)) {
      return { error: "schedule" as const };
    }
  } else if (!isOpenNow(store.hours)) {
    return { error: "closed" as const };
  }
  if (!input.items.length) return { error: "empty" as const };

  const lines = input.items
    .map((item) => {
      const product = store.products.find((entry) => entry.id === item.productId);
      if (!product || !product.available) return null;
      const pieces =
        product.pieceOptions?.includes(item.pieces || 0) ? item.pieces : product.pieces;
      return {
        productId: product.id,
        name: product.name,
        price: unitPrice(product, pieces),
        quantity: item.quantity,
        image: product.image,
        pieces: product.pieceOptions?.length ? pieces : undefined,
      };
    })
    .filter((item) => item !== null);

  if (!lines.length) return { error: "empty" as const };
  const surplusProductId = String(input.surplusProductId || "").trim();
  if (surplusProductId.includes(",")) return { error: "surplus" as const };
  const surplusProduct = surplusProductId
    ? availableSurplus(store.products, input.items).find((entry) => entry.id === surplusProductId)
    : null;
  if (surplusProductId && !surplusProduct) return { error: "surplus" as const };
  const needsAge =
    lines.some((line) => {
      const product = store.products.find((entry) => entry.id === line.productId);
      return product ? isAlcoholProduct(product) : false;
    }) || Boolean(surplusProduct && isAlcoholProduct(surplusProduct));
  if (needsAge && !input.ageConfirmed) return { error: "age" as const };

  const subtotal = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal < store.settings.minOrder) return { error: "min" as const };
  if (surplusProductId && !surplusGiftEligible(subtotal)) {
    return { error: "surplusMin" as const };
  }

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
  const packaging = Boolean(input.packaging);
  const packagingFee = packaging ? store.settings.packagingFee || 39 : 0;
  const gross = subtotal + deliveryFee + packagingFee;
  const customer = store.users.find((entry) => entry.id === session.userId);
  const referralCreditUsed =
    input.useLoyalty && customer
      ? applyReferralCredit(customer.referralCredit || 0, gross)
      : 0;
  const loyaltyUsed =
    input.useLoyalty && customer
      ? applyLoyalty(customer.loyaltyBalance, gross - referralCreditUsed)
      : 0;
  const discount = referralCreditUsed + loyaltyUsed;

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
    referralCreditUsed,
    loyaltyEarned: 0,
    loyaltyAwarded: false,
    total: Math.max(0, gross - discount),
    paymentMethod: input.paymentMethod,
    paymentStatus: "unpaid",
    status: "pending_payment",
    stripeSessionId: null,
    stripeSessionIds: [],
    swishId: null,
    swishIds: [],
    swishToken: null,
    receiptSentAt: null,
    deliveryNumber: null,
    receiveCode: null,
    deliveredAt: null,
    deliveredBy: null,
    courierName: "",
    deliveryAttempts: 0,
    customerConfirmedAt: null,
    deliveryIssue: "",
    deliveryIssueAt: null,
    deliveryNoticeSentAt: null,
    createdAt: new Date().toISOString(),
    scheduledFor: scheduledFor || null,
    ageConfirmed: Boolean(input.ageConfirmed),
    statusNoticeSentAt: null,
    rating: null,
    review: "",
    ratedAt: null,
    loyaltyLotsUsed: [],
    surplusProductId: surplusProductId || null,
    surplusReserved: false,
    packaging,
    packagingFee,
  };

  let surplusGone = false;
  await updateStore((data) => {
    if (surplusProductId) {
      if (!reserveSurplus(data.products, surplusProductId)) {
        surplusGone = true;
        return;
      }
      const gift = data.products.find((entry) => entry.id === surplusProductId);
      if (gift) {
        order.items = [
          ...lines,
          {
            productId: gift.id,
            name: gift.name,
            price: 0,
            quantity: 1,
            image: gift.image,
            complimentary: true,
          },
        ];
        order.surplusReserved = true;
      }
    }
    const user = data.users.find((entry) => entry.id === session.userId);
    if (user && referralCreditUsed) {
      user.referralCredit = Math.max(0, (user.referralCredit || 0) - referralCreditUsed);
    }
    if (user && loyaltyUsed) {
      order.loyaltyLotsUsed = spendLoyaltyLots(user, loyaltyUsed);
    }
    if (user) {
      if (input.phone) user.phone = input.phone;
      if (input.fulfillment === "delivery") {
        user.address = input.address;
        user.postalCode = input.postalCode;
        user.city = input.city;
        if (input.saveAddress && input.address.trim()) {
          user.addresses = user.addresses || [];
          const exists = user.addresses.some(
            (entry) =>
              entry.address === input.address && entry.postalCode === input.postalCode,
          );
          if (!exists) {
            user.addresses.push({
              id: crypto.randomUUID(),
              label: input.addressLabel?.trim() || "Adress",
              address: input.address,
              postalCode: input.postalCode,
              city: input.city,
            });
          }
        }
      }
    }
    data.orders.unshift(order);
  });

  if (surplusGone) return { error: "surplus" as const };

  const origin = await originUrl();

  if (order.total === 0) {
    await markPaid(order.id);
    redirect(`/pay/return?order=${order.id}`);
  }

  if (input.paymentMethod === "stripe") {
    if (!stripeEnabled()) {
      redirect(`/pay/stripe/${order.id}`);
    }
    const checkout = await createStripeCheckout(order, origin);
    await updateStore((data) => {
      const current = data.orders.find((entry) => entry.id === order.id);
      if (current) rememberStripeSession(current, checkout.id);
    });
    if (!checkout.url) return { error: "stripe" as const };
    redirect(checkout.url);
  }

  const swish = await createSwishPayment(order, origin);
  await updateStore((data) => {
    const current = data.orders.find((entry) => entry.id === order.id);
    if (current) rememberSwishPayment(current, swish.id, swish.token);
  });
  redirect(`/pay/swish/${order.id}`);
}

export async function markPaid(orderId: string) {
  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order) return;
    order.paymentStatus = "paid";
    if (order.status === "pending_payment") order.status = "paid";
    ensureDeliveryCodes(data, order);
    awardReferralForFirstOrder(data, order);
    if (order.loyaltyAwarded) return;
    const earned = Math.round((order.total * (data.settings.loyaltyPercent || 10)) / 100);
    const user = data.users.find((entry) => entry.id === order.userId);
    if (user) addLoyaltyLot(user, earned, order.id);
    order.loyaltyEarned = earned;
    order.loyaltyAwarded = true;
  });
  await sendReceiptIfNeeded(orderId);
}

export async function restoreOrderSurplus(orderId: string) {
  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order?.surplusReserved) return;
    restoreSurplus(data.products, order.surplusProductId);
    order.surplusReserved = false;
  });
}

export async function restoreLoyalty(orderId: string) {
  await updateStore((data) => {
    const order = data.orders.find((entry) => entry.id === orderId);
    if (!order || order.paymentStatus === "paid" || !order.discount) return;
    const user = data.users.find((entry) => entry.id === order.userId);
    const referralUsed = order.referralCreditUsed || 0;
    const loyaltyUsed = Math.max(0, order.discount - referralUsed);
    if (user) {
      restoreLoyaltyLots(user, order.loyaltyLotsUsed, loyaltyUsed);
      user.referralCredit = (user.referralCredit || 0) + referralUsed;
    }
    order.discount = 0;
    order.referralCreditUsed = 0;
    order.loyaltyLotsUsed = [];
    order.total = order.subtotal + order.deliveryFee;
  });
}

export async function confirmDemoSwishAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { swishEnabled } = await import("@/lib/payments");
  if (swishEnabled()) redirect("/orders");
  const orderId = String(formData.get("orderId") || "");
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order || order.userId !== session.userId) redirect("/orders");
  await markPaid(orderId);
  redirect(`/pay/return?order=${orderId}`);
}

export async function confirmDemoStripeAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (stripeEnabled()) redirect("/orders");
  const orderId = String(formData.get("orderId") || "");
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order || order.userId !== session.userId) redirect("/orders");
  await markPaid(orderId);
  redirect(`/pay/return?order=${orderId}`);
}

export async function resumePaymentAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");
  const orderId = String(formData.get("orderId") || "");
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === orderId);
  if (!order || order.userId !== session.userId) redirect("/orders");
  const settled = await verifyAndSettlePayment(order.id);
  if (settled.status === "paid") redirect(`/orders/${order.id}?confirmed=1`);

  const origin = await originUrl();
  if (order.paymentMethod === "stripe") {
    if (!stripeEnabled()) redirect(`/pay/stripe/${order.id}`);
    let reuseUrl: string | null = null;
    if (order.stripeSessionId) {
      try {
        const existing = await retrieveStripeSession(order.stripeSessionId);
        if (existing.status === "open" && existing.url) reuseUrl = existing.url;
      } catch {
        reuseUrl = null;
      }
    }
    if (reuseUrl) redirect(reuseUrl);
    const checkout = await createStripeCheckout(order, origin);
    await updateStore((data) => {
      const current = data.orders.find((entry) => entry.id === order.id);
      if (current) rememberStripeSession(current, checkout.id);
    });
    if (!checkout.url) redirect(`/orders/${order.id}`);
    redirect(checkout.url);
  }

  if (order.swishId && swishEnabled()) {
    let reuseSwish = false;
    let swishPaid = false;
    try {
      const existing = await retrieveSwishPayment(order.swishId);
      if (existing.status === "PAID") swishPaid = true;
      if (existing.status === "CREATED") reuseSwish = true;
    } catch {
      reuseSwish = false;
    }
    if (swishPaid) {
      const paid = await verifyAndSettlePayment(order.id);
      if (paid.status === "paid") redirect(`/orders/${order.id}?confirmed=1`);
    }
    if (reuseSwish) redirect(`/pay/swish/${order.id}`);
  } else if (order.swishId) {
    redirect(`/pay/swish/${order.id}`);
  }

  const swish = await createSwishPayment(order, origin);
  await updateStore((data) => {
    const current = data.orders.find((entry) => entry.id === order.id);
    if (current) rememberSwishPayment(current, swish.id, swish.token);
  });
  redirect(`/pay/swish/${order.id}`);
}
