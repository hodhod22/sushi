"use client";

import { useActionState } from "react";
import { confirmCourierDeliveryAction } from "@/app/actions/delivery";
import { useLocale } from "./providers";

const errorKey = {
  missing: "deliveryMissing",
  code: "deliveryWrongCode",
  locked: "deliveryLocked",
  status: "deliveryBadStatus",
  done: "deliveryDone",
  network: "deliveryNetworkError",
} as const;

export function DeliveryConfirmForm({ phone }: { phone: string }) {
  const { dict } = useLocale();
  const [state, action, pending] = useActionState(
    async (
      prev: { error?: string; ok?: boolean } | null,
      formData: FormData,
    ) => {
      try {
        return (await confirmCourierDeliveryAction(prev, formData)) ?? null;
      } catch {
        return { error: "network" };
      }
    },
    null,
  );
  const error =
    state?.error && state.error in errorKey
      ? dict[errorKey[state.error as keyof typeof errorKey]]
      : null;

  return (
    <form action={action} className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4">
      <h1 className="font-display text-4xl">{dict.deliveryPage}</h1>
      <p className="text-sm text-muted">{dict.deliveryPageHint}</p>
      <p className="text-sm text-muted">
        {dict.deliveryOfflineHint} {phone}
      </p>
      <p className="text-sm text-muted">{dict.deliveryRetryHint}</p>
      <input
        name="deliveryNumber"
        required
        placeholder={dict.deliveryNumber}
        className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
      />
      <input
        name="receiveCode"
        required
        inputMode="numeric"
        placeholder={dict.receiveCode}
        className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
      />
      <input
        name="courierName"
        placeholder={dict.courierName}
        className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
      />
      {state?.ok ? <p className="text-sm text-emerald-300">{dict.deliveryConfirmed}</p> : null}
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <button disabled={pending} className="w-full rounded-full bg-gold py-3 text-ink">
        {dict.confirmDelivery}
      </button>
    </form>
  );
}
