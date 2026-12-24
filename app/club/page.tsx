import type { Metadata } from "next";
import { ClubView } from "@/components/info-page";
import { getStore } from "@/lib/db";

export const instant = false;
export const metadata: Metadata = {
  title: "Koyo Club",
  alternates: { canonical: "/club" },
};

export default async function ClubPage() {
  const store = await getStore();
  return <ClubView loyaltyPercent={store.settings.loyaltyPercent || 10} />;
}
