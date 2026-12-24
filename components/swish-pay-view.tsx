"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { confirmDemoSwishAction } from "@/app/actions/order";
import { useCart, useLocale } from "./providers";

export function SwishPayView({
  orderId,
  total,
  swishNumber,
  live,
  token,
}: {
  orderId: string;
  total: number;
  swishNumber: string;
  live: boolean;
  token: string | null;
}) {
  const { dict } = useLocale();
  const { clear } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (!live) return;
    let active = true;

    async function check() {
      const response = await fetch(`/api/payments/status?order=${orderId}`, {
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { status: string };
      if (!active) return;
      if (data.status === "paid") {
        clear();
        router.replace(`/orders/${orderId}?confirmed=1`);
      }
    }

    check();
    const timer = window.setInterval(check, 2000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [live, orderId, clear, router]);

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-white/10 bg-panel p-6 text-center">
      <p className="text-sm text-gold">Swish</p>
      <h1 className="font-display text-4xl">{total} kr</h1>
      <p className="text-muted">{swishNumber}</p>
      <p className="text-sm">{dict.swishWait}</p>
      <p className="text-xs text-muted">{dict.paymentWaiting}</p>
      {live ? (
        <a
          href={`swish://paymentrequest?token=${token ?? ""}`}
          className="inline-flex rounded-full bg-gold px-5 py-3 text-ink"
        >
          Swish
        </a>
      ) : (
        <form action={confirmDemoSwishAction}>
          <input type="hidden" name="orderId" value={orderId} />
          <button className="rounded-full bg-gold px-5 py-3 text-ink">
            {dict.simulateSwish}
          </button>
        </form>
      )}
    </div>
  );
}
