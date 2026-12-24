import { CartView } from "@/components/cart-view";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function CartPage() {
  const store = await getStore();
  return <CartView products={store.products} settings={store.settings} />;
}
