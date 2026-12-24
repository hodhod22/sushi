import type { Metadata } from "next";
import { LegalView } from "@/components/info-page";
import { legalCopy } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Allergener",
  alternates: { canonical: "/allergens" },
};

export default function AllergensPage() {
  return <LegalView title="allergensPage" body={legalCopy.allergensPage} />;
}
