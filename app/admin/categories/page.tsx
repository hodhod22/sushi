import { AdminCategories } from "@/components/admin-categories";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminCategoriesPage() {
  const store = await getStore();
  return <AdminCategories categories={store.categories} products={store.products} />;
}
