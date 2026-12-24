import { NextResponse } from "next/server";
import Stripe from "stripe";
import { markPaid } from "@/app/actions/order";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ ok: false }, { status: 400 });

  const stripe = new Stripe(secret);
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  let event: Stripe.Event;
  try {
    event =
      webhookSecret && signature
        ? stripe.webhooks.constructEvent(body, signature, webhookSecret)
        : (JSON.parse(body) as Stripe.Event);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) await markPaid(orderId);
  }

  return NextResponse.json({ received: true });
}
