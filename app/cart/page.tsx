import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { getStore } from "@/lib/db";
import { DRINK_CATEGORY_IDS, extrasBySales, SIDE_CATEGORY_IDS } from "@/lib/sales";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CartPage() {
  const store = await getStore();
  return (
    <CartView
      products={store.products}
      settings={store.settings}
      drinks={extrasBySales(store.products, store.orders, DRINK_CATEGORY_IDS)}
      sides={extrasBySales(store.products, store.orders, SIDE_CATEGORY_IDS)}
    />
  );
}
