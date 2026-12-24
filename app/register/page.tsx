import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-form";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;
  return <RegisterForm referralCode={params.ref || ""} />;
}
