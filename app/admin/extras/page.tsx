import { AdminProducts } from "@/components/admin-products";
import { getStore } from "@/lib/db";
import { sortMenuGroups } from "@/lib/diet";
import { DRINK_CATEGORY_IDS, SIDE_CATEGORY_IDS } from "@/lib/sales";

export const instant = false;

const EXTRA_IDS = [...SIDE_CATEGORY_IDS, ...DRINK_CATEGORY_IDS];

export default async function AdminExtrasPage() {
  const store = await getStore();
  return (
    <AdminProducts
      titleKey="extras"
      defaultCategoryId="sides"
      products={sortMenuGroups(
        store.products.filter((product) => EXTRA_IDS.includes(product.categoryId)),
      )}
      categories={store.categories
        .filter((category) => EXTRA_IDS.includes(category.id))
        .slice()
        .sort((a, b) => a.sort - b.sort)}
    />
  );
}
