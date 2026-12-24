import { AdminHours } from "@/components/admin-hours";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function AdminHoursPage() {
  const store = await getStore();
  return <AdminHours hours={store.hours} />;
}
