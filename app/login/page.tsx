import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/payments";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

async function LoginInner({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <LoginForm next={params.next} googleEnabled={googleEnabled()} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense>
      <LoginInner searchParams={searchParams} />
    </Suspense>
  );
}
