import { SwishPayView } from "@/components/swish-pay-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { swishEnabled } from "@/lib/payments";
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
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === id && entry.userId === user.id);
  if (!order) notFound();

  return (
    <SwishPayView
      orderId={order.id}
      total={order.total}
      swishNumber={store.settings.swishNumber}
      live={swishEnabled()}
      token={order.swishId}
    />
  );
}
