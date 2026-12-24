import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout-view";
import { SurplusPicker } from "@/components/surplus-picker";
import { Upsell } from "@/components/upsell";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { isOpenNow } from "@/lib/hours";
import { buildScheduleSlots } from "@/lib/schedule";
import { stripeEnabled } from "@/lib/payments";
import { DRINK_CATEGORY_IDS, extrasBySales, SIDE_CATEGORY_IDS } from "@/lib/sales";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const store = await getStore();
  const user = await getCurrentUser();
  return (
    <div className="space-y-8">
      <CheckoutView
        products={store.products}
        settings={store.settings}
        user={user}
        open={isOpenNow(store.hours)}
        stripeLive={stripeEnabled()}
        slots={buildScheduleSlots(store.hours, store.settings.estimatedWaitMinutes || 35)}
      />
      <SurplusPicker products={store.products} />
      <Upsell
        drinks={extrasBySales(store.products, store.orders, DRINK_CATEGORY_IDS)}
        sides={extrasBySales(store.products, store.orders, SIDE_CATEGORY_IDS)}
        products={store.products}
      />
    </div>
  );
}
