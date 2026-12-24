import Stripe from "stripe";
import { randomUUID } from "node:crypto";
import type { Order } from "./types";

export function stripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function swishEnabled() {
  return Boolean(
    process.env.SWISH_CERT_PATH &&
      process.env.SWISH_KEY_PATH &&
      process.env.SWISH_PAYEE_ALIAS,
  );
}

export function googleEnabled() {
  return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
}

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe saknas");
  return new Stripe(key);
}

export async function createStripeCheckout(order: Order, origin: string) {
  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${origin}/orders/${order.id}?paid=1`,
    cancel_url: `${origin}/checkout?cancelled=1`,
    customer_email: undefined,
    metadata: { orderId: order.id },
    line_items: [
      ...order.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "sek",
          unit_amount: Math.round(item.price * 100),
          product_data: { name: item.name.sv },
        },
      })),
      ...(order.deliveryFee
        ? [
            {
              quantity: 1,
              price_data: {
                currency: "sek",
                unit_amount: Math.round(order.deliveryFee * 100),
                product_data: { name: "Hemkörning" },
              },
            },
          ]
        : []),
    ],
    ...(order.discount
      ? {
          discounts: [
            {
              coupon: (
                await stripe.coupons.create({
                  amount_off: Math.round(order.discount * 100),
                  currency: "sek",
                  duration: "once",
                  name: "Koyo rabatt",
                })
              ).id,
            },
          ],
        }
      : {}),
  });
  return session;
}

export async function retrieveStripeSession(id: string) {
  return stripeClient().checkout.sessions.retrieve(id);
}

export function createSwishInstruction() {
  return randomUUID().replace(/-/g, "").toUpperCase();
}

export async function createSwishPayment(order: Order, origin: string) {
  if (!swishEnabled()) {
    return {
      demo: true,
      id: createSwishInstruction(),
      token: null as string | null,
    };
  }

  const https = await import("node:https");
  const fs = await import("node:fs");
  const id = createSwishInstruction();
  const body = JSON.stringify({
    payeeAlias: process.env.SWISH_PAYEE_ALIAS,
    amount: order.total.toFixed(2),
    currency: "SEK",
    callbackUrl: `${origin}/api/swish/callback`,
    payeePaymentReference: order.id.slice(0, 35),
    message: `Koyo ${order.id.slice(0, 12)}`,
    callbackIdentifier: randomUUID(),
  });

  const agent = new https.Agent({
    cert: fs.readFileSync(process.env.SWISH_CERT_PATH as string),
    key: fs.readFileSync(process.env.SWISH_KEY_PATH as string),
    ca: process.env.SWISH_CA_PATH
      ? fs.readFileSync(process.env.SWISH_CA_PATH)
      : undefined,
  });

  const base =
    process.env.SWISH_BASE_URL || "https://mss.cpc.getswish.net/swish-cpcapi/api/v2";

  const token = await new Promise<string | null>((resolve, reject) => {
    const url = new URL(`${base}/paymentrequests/${id}`);
    const req = https.request(
      url,
      {
        method: "PUT",
        agent,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk) => chunks.push(chunk as Buffer));
        res.on("end", () => {
          if ((res.statusCode ?? 500) >= 300) {
            reject(new Error(Buffer.concat(chunks).toString("utf8") || "Swish-fel"));
            return;
          }
          resolve((res.headers.paymentrequesttoken as string) || null);
        });
      },
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });

  return { demo: false, id, token };
}
