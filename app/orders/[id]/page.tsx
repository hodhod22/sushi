import { ClearCart } from "@/components/clear-cart";
import { OrderDetailView } from "@/components/orders-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { orderInHistoryWindow } from "@/lib/sales";
import { verifyAndSettlePayment } from "@/lib/settle-payment";
import { notFound, redirect } from "next/navigation";

export const instant = false;
export const metadata = { robots: { index: false, follow: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ confirmed?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const query = await searchParams;
  await verifyAndSettlePayment(id);
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === id && entry.userId === user.id);
  if (!order || !orderInHistoryWindow(order)) notFound();
  return (
    <>
      {query.confirmed && order.paymentStatus === "paid" ? <ClearCart /> : null}
      <OrderDetailView order={order} />
    </>
  );
}
