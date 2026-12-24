import { AccountView } from "@/components/account-view";
import { getCurrentUser } from "@/app/actions/auth";
import { getStore } from "@/lib/db";
import { loyaltyPercent } from "@/lib/loyalty";

export const instant = false;

export default async function AccountPage() {
  const user = await getCurrentUser();
  const store = await getStore();
  return <AccountView user={user} loyaltyPercent={loyaltyPercent(store.settings)} />;
}
