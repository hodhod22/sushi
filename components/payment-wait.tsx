"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resumePaymentAction } from "@/app/actions/order";
import { useCart, useLocale } from "./providers";

export function PaymentWait({
  orderId,
  cancelled = false,
}: {
  orderId: string;
  cancelled?: boolean;
}) {
  const { dict } = useLocale();
  const { clear } = useCart();
  const router = useRouter();
  const [status, setStatus] = useState<"unpaid" | "paid" | "failed">("unpaid");

  useEffect(() => {
    let active = true;

    async function check() {
      const response = await fetch(`/api/payments/status?order=${orderId}`, {
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { status: string };
      if (!active) return;
      if (data.status === "paid") {
        setStatus("paid");
        clear();
        router.replace(`/orders/${orderId}?confirmed=1`);
        return;
      }
      if (data.status === "failed") setStatus("failed");
    }

    check();
    const timer = window.setInterval(check, 2000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderId, clear, router]);

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-white/10 bg-panel p-6 text-center">
      <h1 className="font-display text-4xl">{dict.paymentCheck}</h1>
      <p className="text-sm text-muted">
        {status === "failed" || cancelled ? dict.paymentInterrupted : dict.paymentWaiting}
      </p>
      {status !== "paid" ? (
        <form action={resumePaymentAction}>
          <input type="hidden" name="orderId" value={orderId} />
          <button className="rounded-full bg-gold px-5 py-3 text-ink">
            {dict.resumePayment}
          </button>
        </form>
      ) : null}
      <Link href={`/orders/${orderId}`} className="block text-sm text-gold">
        {dict.track}
      </Link>
    </div>
  );
}
