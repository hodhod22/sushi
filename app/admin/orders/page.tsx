import { AdminOrders } from "@/components/admin-orders";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminOrdersPage() {
  const store = await getStore();
  return <AdminOrders orders={store.orders} />;
}
