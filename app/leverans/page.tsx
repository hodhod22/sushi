import { DeliveryConfirmForm } from "@/components/delivery-confirm-form";
import { getStore } from "@/lib/db";

export const instant = false;

export default async function DeliveryPage() {
  const store = await getStore();
  return <DeliveryConfirmForm phone={store.settings.phone} />;
}
