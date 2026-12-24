import type { Metadata } from "next";
import { AboutView } from "@/components/info-page";
import { getStore } from "@/lib/db";

export const instant = false;
export const metadata: Metadata = {
  title: "Om Koyo",
  description: "Historien, köket och råvarorna bakom Koyo vid Järntorget.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const store = await getStore();
  return (
    <AboutView
      phone={store.settings.phone}
      email={store.settings.email}
      address={store.settings.address}
      city={store.settings.city}
    />
  );
}
