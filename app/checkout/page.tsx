import { CheckoutView } from "@/components/checkout-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { isOpenNow } from "@/lib/hours";
import { stripeEnabled } from "@/lib/payments";

export const instant = false;

export default async function CheckoutPage() {
  const store = await getStore();
  const user = await getCurrentUser();
  return (
    <CheckoutView
      products={store.products}
      settings={store.settings}
      user={user}
      open={isOpenNow(store.hours)}
      stripeLive={stripeEnabled()}
    />
  );
}
