import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AccountView } from "@/components/account-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { loyaltyPercent } from "@/lib/loyalty";
import { customerHistoryOrders } from "@/lib/sales";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; mailed?: string }>;
}) {
  const user = await getCurrentUser();
  const store = await getStore();
  const params = await searchParams;
  const cookieStore = await cookies();
  return (
    <AccountView
      user={user}
      loyaltyPercent={loyaltyPercent(store.settings)}
      welcome={params.welcome === "1"}
      mailed={params.mailed === "1"}
      tempPassword={cookieStore.get("koyo_temp_password")?.value || ""}
      orders={user ? customerHistoryOrders(store.orders, user.id).slice(0, 5) : []}
    />
  );
}
