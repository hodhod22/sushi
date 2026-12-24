import type { Metadata } from "next";
import { FavoritesView } from "@/components/favorites-view";
import { getStore } from "@/lib/db";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function FavoritesPage() {
  const store = await getStore();
  return <FavoritesView products={store.products} />;
}
