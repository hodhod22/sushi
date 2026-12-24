import { OrdersView } from "@/components/orders-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { customerHistoryOrders } from "@/lib/sales";
import { redirect } from "next/navigation";

export const instant = false;
export const metadata = { robots: { index: false, follow: false } };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");
  const store = await getStore();
  const orders = customerHistoryOrders(store.orders, user.id);
  return <OrdersView orders={orders} />;
}
