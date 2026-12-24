import { AdminDashboard } from "@/components/admin-dashboard";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminDashboardPage() {
  const store = await getStore();
  const openOrders = store.orders.filter(
    (order) => !["completed", "cancelled"].includes(order.status),
  ).length;

  return (
    <AdminDashboard
      orders={store.orders}
      products={store.products}
      categories={store.categories}
      customers={store.users.filter((user) => user.role === "customer").length}
      openOrders={openOrders}
    />
  );
}
