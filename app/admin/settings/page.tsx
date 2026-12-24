import { AdminSettings } from "@/components/admin-settings";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminSettingsPage() {
  const store = await getStore();
  return <AdminSettings settings={store.settings} />;
}
