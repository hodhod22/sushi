import { KitchenView } from "@/components/kitchen-view";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function KitchenPage() {
  const store = await getStore();
  return (
    <KitchenView
      orders={store.orders}
      products={store.products}
      users={store.users.map((user) => ({ id: user.id, allergies: user.allergies }))}
    />
  );
}
