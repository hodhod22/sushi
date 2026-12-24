import type { Metadata } from "next";
import { LegalView } from "@/components/info-page";
import { legalCopy } from "@/lib/legal";

export const metadata: Metadata = { title: "Villkor", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return <LegalView title="terms" body={legalCopy.terms} />;
}
