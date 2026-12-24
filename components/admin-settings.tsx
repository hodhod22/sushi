"use client";

import { saveSettingsAction } from "@/app/actions/admin";
import type { StoreSettings } from "@/lib/types";
import { useLocale } from "./providers";

export function AdminSettings({ settings }: { settings: StoreSettings }) {
  const { dict } = useLocale();

  return (
    <form action={saveSettingsAction} className="space-y-3">
      <h1 className="font-display text-4xl">{dict.settings}</h1>
      <input name="phone" defaultValue={settings.phone} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="email" defaultValue={settings.email} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="address" defaultValue={settings.address} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="city" defaultValue={settings.city} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="swishNumber" defaultValue={settings.swishNumber} placeholder={dict.swishNumber} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="deliveryFee" type="number" defaultValue={settings.deliveryFee} placeholder={dict.fee} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="minOrder" type="number" defaultValue={settings.minOrder} placeholder={dict.minOrder} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="deliveryRadiusKm" type="number" defaultValue={settings.deliveryRadiusKm} placeholder={dict.radius} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="loyaltyPercent" type="number" defaultValue={settings.loyaltyPercent ?? 10} placeholder={dict.loyaltyPercent} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="estimatedWaitMinutes" type="number" defaultValue={settings.estimatedWaitMinutes ?? 35} placeholder={dict.waitTime} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="pauseSv" defaultValue={settings.pauseMessage?.sv || ""} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="pauseEn" defaultValue={settings.pauseMessage?.en || ""} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <label className="flex gap-2 text-sm"><input type="checkbox" name="ordersPaused" defaultChecked={settings.ordersPaused} /> {dict.ordersPaused}</label>
      <input name="taglineSv" defaultValue={settings.tagline.sv} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <input name="taglineEn" defaultValue={settings.tagline.en} className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3" />
      <label className="flex gap-2 text-sm"><input type="checkbox" name="pickupEnabled" defaultChecked={settings.pickupEnabled} /> {dict.pickup}</label>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="deliveryEnabled" defaultChecked={settings.deliveryEnabled} /> {dict.delivery}</label>
      <button className="rounded-full bg-gold px-5 py-3 text-ink">{dict.save}</button>
    </form>
  );
}
