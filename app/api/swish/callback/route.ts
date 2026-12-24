import { NextResponse } from "next/server";
import { updateStore } from "@/lib/db";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    id?: string;
    status?: string;
    payeePaymentReference?: string;
  };

  if (payload.status === "PAID") {
    await updateStore((store) => {
      const order = store.orders.find(
        (entry) =>
          entry.swishId === payload.id || entry.id === payload.payeePaymentReference,
      );
      if (!order) return;
      order.paymentStatus = "paid";
      if (order.status === "pending_payment") order.status = "paid";
    });
  }

  return NextResponse.json({ ok: true });
}
