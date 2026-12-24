import { NextResponse } from "next/server";
import { markPaid } from "@/app/actions/order";
import { getStore } from "@/lib/db";
import { retrieveSwishPayment, swishEnabled } from "@/lib/payments";
import { swishPaymentIds } from "@/lib/settle-payment";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    id?: string;
    status?: string;
    payeePaymentReference?: string;
  };

  if (!payload.id || !swishEnabled()) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const verified = await retrieveSwishPayment(payload.id);
  if (verified.status !== "PAID") {
    return NextResponse.json({ ok: true, pending: true });
  }
  if (verified.amount == null) {
    return NextResponse.json({ ok: false }, { status: 409 });
  }

  const store = await getStore();
  const order = store.orders.find((entry) =>
    swishPaymentIds(entry).includes(verified.id),
  );
  if (!order) return NextResponse.json({ ok: false }, { status: 404 });
  if (Math.abs(Number(verified.amount) - order.total) >= 0.01) {
    return NextResponse.json({ ok: false }, { status: 409 });
  }

  await markPaid(order.id);
  return NextResponse.json({ ok: true });
}
