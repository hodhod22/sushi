"use client";

import { saveHoursAction } from "@/app/actions/admin";
import { dayLabel, WEEK_ORDER } from "@/lib/hours";
import type { OpeningHours } from "@/lib/types";
import { useLocale } from "./providers";

export function AdminHours({ hours }: { hours: OpeningHours }) {
  const { dict, locale } = useLocale();

  return (
    <form action={saveHoursAction} className="space-y-4">
      <h1 className="font-display text-4xl">{dict.hours}</h1>
      {WEEK_ORDER.map((day) => (
        <div key={day} className="grid gap-3 rounded-3xl border border-white/10 bg-panel p-4 sm:grid-cols-4">
          <p className="self-center">{dayLabel(day, locale)}</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={`${day}-closed`} defaultChecked={hours[day].closed} />
            {dict.closedDay}
          </label>
          <input type="time" name={`${day}-open`} defaultValue={hours[day].open} className="rounded-2xl border border-white/10 bg-ink px-3 py-2" />
          <input type="time" name={`${day}-close`} defaultValue={hours[day].close} className="rounded-2xl border border-white/10 bg-ink px-3 py-2" />
        </div>
      ))}
      <button className="rounded-full bg-gold px-5 py-3 text-ink">{dict.save}</button>
    </form>
  );
}
