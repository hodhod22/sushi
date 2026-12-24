import type { OpeningHours } from "./types";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

function minutes(value: string) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export function stockholmParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Mon";
  const map: Record<string, (typeof DAY_KEYS)[number]> = {
    Sun: "sun",
    Mon: "mon",
    Tue: "tue",
    Wed: "wed",
    Thu: "thu",
    Fri: "fri",
    Sat: "sat",
  };
  return {
    day: map[weekday] ?? "mon",
    year: parts.find((part) => part.type === "year")?.value ?? "2026",
    month: parts.find((part) => part.type === "month")?.value ?? "01",
    dayNum: parts.find((part) => part.type === "day")?.value ?? "01",
    hour: Number(parts.find((part) => part.type === "hour")?.value ?? "0"),
    minute: Number(parts.find((part) => part.type === "minute")?.value ?? "0"),
  };
}

export function isOpenAt(hours: OpeningHours, date: Date) {
  const now = stockholmParts(date);
  const today = hours[now.day];
  if (today.closed) return false;
  const current = now.hour * 60 + now.minute;
  const open = minutes(today.open);
  const close = minutes(today.close);
  if (close <= open) return current >= open || current < close;
  return current >= open && current < close;
}

export function buildScheduleSlots(hours: OpeningHours, waitMinutes = 30) {
  const slots: { value: string; label: string }[] = [];
  const start = new Date(Date.now() + Math.max(15, waitMinutes) * 60 * 1000);
  start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);

  for (let i = 0; i < 7 * 24 * 4; i += 1) {
    const slot = new Date(start.getTime() + i * 15 * 60 * 1000);
    if (!isOpenAt(hours, slot)) continue;
    const parts = stockholmParts(slot);
    slots.push({
      value: slot.toISOString(),
      label: `${parts.year}-${parts.month}-${parts.dayNum} ${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`,
    });
    if (slots.length >= 48) break;
  }
  return slots;
}

export function isValidSchedule(hours: OpeningHours, iso: string, waitMinutes = 30) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  if (date.getTime() < Date.now() + Math.max(10, waitMinutes - 5) * 60 * 1000) {
    return false;
  }
  return isOpenAt(hours, date);
}
