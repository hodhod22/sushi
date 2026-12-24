import type { StoreSettings } from "./types";

export function loyaltyPercent(settings: StoreSettings) {
  const value = Number(settings.loyaltyPercent);
  return Number.isFinite(value) && value > 0 ? value : 10;
}

export function earnLoyalty(paidTotal: number, settings: StoreSettings) {
  return Math.round((paidTotal * loyaltyPercent(settings)) / 100);
}

export function applyLoyalty(balance: number, orderTotal: number) {
  return Math.max(0, Math.min(Math.round(balance), Math.round(orderTotal)));
}
