import type { Metadata } from "next";
import { LegalView } from "@/components/info-page";
import { legalCopy } from "@/lib/legal";

export const metadata: Metadata = { title: "Integritet", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return <LegalView title="privacy" body={legalCopy.privacy} />;
}
