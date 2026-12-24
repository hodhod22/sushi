import { OrdersView } from "@/components/orders-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { redirect } from "next/navigation";

export const instant = false;

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");
  const store = await getStore();
  const orders = store.orders.filter((order) => order.userId === user.id);
  return <OrdersView orders={orders} />;
}
