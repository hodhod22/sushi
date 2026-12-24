import { AdminSurplus } from "@/components/admin-surplus";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminSurplusPage() {
  const store = await getStore();
  return <AdminSurplus products={store.products} />;
}
