import type { DayHours, Locale, OpeningHours } from "./types";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

const DAY_LABELS: Record<Locale, Record<(typeof DAY_KEYS)[number], string>> = {
  sv: {
    mon: "Måndag",
    tue: "Tisdag",
    wed: "Onsdag",
    thu: "Torsdag",
    fri: "Fredag",
    sat: "Lördag",
    sun: "Söndag",
  },
  en: {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
    sun: "Sunday",
  },
};

export const WEEK_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export function dayLabel(day: (typeof WEEK_ORDER)[number], locale: Locale) {
  return DAY_LABELS[locale][day];
}

function minutes(value: string) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

export function stockholmNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Stockholm",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Mon";
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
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
    minutes: Number(hour) * 60 + Number(minute),
  };
}

export function isOpenNow(hours: OpeningHours) {
  const now = stockholmNow();
  const today = hours[now.day];
  if (today.closed) return false;
  const open = minutes(today.open);
  const close = minutes(today.close);
  if (close <= open) {
    return now.minutes >= open || now.minutes < close;
  }
  return now.minutes >= open && now.minutes < close;
}

export function todayHours(hours: OpeningHours): DayHours {
  return hours[stockholmNow().day];
}

export function formatHours(day: DayHours, locale: Locale) {
  if (day.closed) return locale === "sv" ? "Stängt" : "Closed";
  return `${day.open}–${day.close}`;
}
