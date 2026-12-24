import { getStore } from "@/lib/db";
import { formatSek } from "@/lib/i18n";

export const instant = false;

export default async function AdminDashboardPage() {
  const store = await getStore();
  const paid = store.orders.filter((order) => order.paymentStatus === "paid");
  const revenue = paid.reduce((sum, order) => sum + order.total, 0);
  const openOrders = store.orders.filter(
    (order) => !["completed", "cancelled"].includes(order.status),
  ).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl">Koyo Admin</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">Revenue / Intäkter</p>
          <p className="mt-2 font-display text-3xl text-gold">{formatSek(revenue, "sv")}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">Öppna ordrar / Open orders</p>
          <p className="mt-2 font-display text-3xl">{openOrders}</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-panel p-5">
          <p className="text-sm text-muted">Kunder / Customers</p>
          <p className="mt-2 font-display text-3xl">
            {store.users.filter((user) => user.role === "customer").length}
          </p>
        </div>
      </div>
    </div>
  );
}
