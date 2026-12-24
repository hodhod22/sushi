import { MenuView } from "@/components/menu-view";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function MenuPage() {
  const store = await getStore();
  return <MenuView categories={store.categories} products={store.products} />;
}
