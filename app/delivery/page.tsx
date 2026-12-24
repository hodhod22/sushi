import type { Metadata } from "next";
import { LegalView } from "@/components/info-page";
import { legalCopy } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Leveransvillkor",
  alternates: { canonical: "/delivery" },
};

export default function DeliveryTermsPage() {
  return <LegalView title="deliveryTerms" body={legalCopy.deliveryTerms} />;
}
