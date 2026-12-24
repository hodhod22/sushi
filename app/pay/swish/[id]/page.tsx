import { SwishPayView } from "@/components/swish-pay-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { swishEnabled } from "@/lib/payments";
import { verifyAndSettlePayment } from "@/lib/settle-payment";
import { notFound, redirect } from "next/navigation";

export const instant = false;

export default async function SwishPayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const settled = await verifyAndSettlePayment(id);
  if (settled.status === "missing") notFound();
  if (settled.order.userId !== user.id) notFound();
  if (settled.status === "paid") redirect(`/orders/${id}?confirmed=1`);

  const store = await getStore();
  return (
    <SwishPayView
      orderId={settled.order.id}
      total={settled.order.total}
      swishNumber={store.settings.swishNumber}
      live={swishEnabled()}
      token={settled.order.swishToken}
    />
  );
}
