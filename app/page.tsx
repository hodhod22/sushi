import { HomeView } from "@/components/home-view";
import { getStore } from "@/lib/db";
import { isOpenNow } from "@/lib/hours";

export const instant = false;

export default async function HomePage() {
  const store = await getStore();
  return (
    <HomeView
      settings={store.settings}
      hours={store.hours}
      products={store.products}
      open={isOpenNow(store.hours)}
    />
  );
}
