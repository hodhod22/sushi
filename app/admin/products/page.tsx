import { AdminProducts } from "@/components/admin-products";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminProductsPage() {
  const store = await getStore();
  return <AdminProducts products={store.products} categories={store.categories} />;
}
