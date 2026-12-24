import { PaymentWait } from "@/components/payment-wait";
import { getCurrentUser } from "@/app/actions/auth";
import { verifyAndSettlePayment } from "@/lib/settle-payment";
import { redirect } from "next/navigation";

export const instant = false;

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; cancelled?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const orderId = params.order || "";
  const result = await verifyAndSettlePayment(orderId);
  if (result.status === "missing" || result.order.userId !== user.id) {
    redirect("/orders");
  }
  if (result.status === "paid") {
    redirect(`/orders/${orderId}?confirmed=1`);
  }
  return <PaymentWait orderId={orderId} cancelled={params.cancelled === "1"} />;
}
