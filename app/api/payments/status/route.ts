import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { verifyAndSettlePayment } from "@/lib/settle-payment";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ status: "auth" }, { status: 401 });

  const orderId = new URL(request.url).searchParams.get("order") || "";
  const result = await verifyAndSettlePayment(orderId);
  if (result.status === "missing") {
    return NextResponse.json({ status: "missing" }, { status: 404 });
  }
  if (result.order.userId !== session.userId && session.role !== "admin") {
    return NextResponse.json({ status: "forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    status: result.status,
    paymentStatus: result.order.paymentStatus,
    orderId: result.order.id,
  });
}
