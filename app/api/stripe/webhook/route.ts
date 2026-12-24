import { NextResponse } from "next/server";
import Stripe from "stripe";
import { markPaid } from "@/app/actions/order";
import { getStore } from "@/lib/db";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ ok: false }, { status: 400 });
  if (!webhookSecret) return NextResponse.json({ ok: false }, { status: 400 });

  const stripe = new Stripe(secret);
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ ok: false }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (!orderId || session.payment_status !== "paid") {
      return NextResponse.json({ received: true });
    }
    const store = await getStore();
    const order = store.orders.find((entry) => entry.id === orderId);
    const knownSession =
      order &&
      (order.stripeSessionId === session.id ||
        (order.stripeSessionIds || []).includes(session.id) ||
        session.metadata?.orderId === order.id);
    if (
      order &&
      knownSession &&
      session.amount_total === Math.round(order.total * 100)
    ) {
      await markPaid(orderId);
    }
  }

  return NextResponse.json({ received: true });
}
