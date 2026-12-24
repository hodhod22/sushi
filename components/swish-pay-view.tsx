"use client";

import { confirmDemoSwishAction } from "@/app/actions/order";
import { useLocale } from "./providers";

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

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-3xl border border-white/10 bg-panel p-6 text-center">
      <p className="text-sm text-gold">Swish</p>
      <h1 className="font-display text-4xl">{total} kr</h1>
      <p className="text-muted">{swishNumber}</p>
      <p className="text-sm">{dict.swishWait}</p>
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
