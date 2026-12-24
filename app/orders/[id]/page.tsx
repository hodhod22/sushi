import { ClearCart } from "@/components/clear-cart";
import { OrderDetailView } from "@/components/orders-view";
import { confirmStripeReturn } from "@/app/actions/order";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { notFound, redirect } from "next/navigation";

export const instant = false;

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const query = await searchParams;
  if (query.paid) await confirmStripeReturn(id);
  const store = await getStore();
  const order = store.orders.find((entry) => entry.id === id && entry.userId === user.id);
  if (!order) notFound();
  return (
    <>
      {query.paid ? <ClearCart /> : null}
      <OrderDetailView order={order} />
    </>
  );
}
