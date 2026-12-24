import type { LoyaltyLot, LoyaltyLotUse, StoreSettings, User } from "./types";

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

export function addMonths(iso: string, months: number) {
  const date = new Date(iso);
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
}

export function syncLoyaltyBalance(user: User) {
  const lots = user.loyaltyLots || [];
  user.loyaltyBalance = lots.reduce((sum, lot) => sum + Math.max(0, lot.amount), 0);
  return user.loyaltyBalance;
}

export function ensureLoyaltyLots(user: User) {
  let changed = false;
  if (!Array.isArray(user.loyaltyLots)) {
    user.loyaltyLots = [];
    changed = true;
  }
  if ((user.loyaltyBalance || 0) > 0 && user.loyaltyLots.length === 0) {
    const earnedAt = user.createdAt || new Date().toISOString();
    user.loyaltyLots.push({
      id: crypto.randomUUID(),
      orderId: "migrated",
      amount: Math.round(user.loyaltyBalance),
      originalAmount: Math.round(user.loyaltyBalance),
      earnedAt,
      expiresAt: addMonths(earnedAt, 6),
      reminderSentAt: null,
    });
    changed = true;
  }
  const before = user.loyaltyBalance;
  syncLoyaltyBalance(user);
  if (user.loyaltyBalance !== before) changed = true;
  return changed;
}

export function expireLoyaltyLots(user: User, now = new Date()) {
  ensureLoyaltyLots(user);
  let changed = false;
  for (const lot of user.loyaltyLots || []) {
    if (lot.amount > 0 && new Date(lot.expiresAt) <= now) {
      lot.amount = 0;
      changed = true;
    }
  }
  if (changed) syncLoyaltyBalance(user);
  return changed;
}

export function addLoyaltyLot(user: User, amount: number, orderId: string, earnedAt = new Date().toISOString()) {
  ensureLoyaltyLots(user);
  if (amount <= 0) return;
  user.loyaltyLots!.push({
    id: crypto.randomUUID(),
    orderId,
    amount: Math.round(amount),
    originalAmount: Math.round(amount),
    earnedAt,
    expiresAt: addMonths(earnedAt, 6),
    reminderSentAt: null,
  });
  syncLoyaltyBalance(user);
}

export function spendLoyaltyLots(user: User, amount: number): LoyaltyLotUse[] {
  expireLoyaltyLots(user);
  let remaining = Math.max(0, Math.round(amount));
  const used: LoyaltyLotUse[] = [];
  const lots = [...(user.loyaltyLots || [])].sort(
    (a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime(),
  );
  for (const lot of lots) {
    if (remaining <= 0) break;
    if (lot.amount <= 0) continue;
    const take = Math.min(lot.amount, remaining);
    lot.amount -= take;
    remaining -= take;
    used.push({
      lotId: lot.id,
      amount: take,
      expiresAt: lot.expiresAt,
      earnedAt: lot.earnedAt,
      orderId: lot.orderId,
    });
  }
  syncLoyaltyBalance(user);
  return used;
}

export function restoreLoyaltyLots(user: User, used: LoyaltyLotUse[] | undefined, fallbackAmount: number) {
  ensureLoyaltyLots(user);
  if (used?.length) {
    for (const entry of used) {
      const lot = user.loyaltyLots!.find((item) => item.id === entry.lotId);
      if (lot) {
        lot.amount += entry.amount;
      } else {
        user.loyaltyLots!.push({
          id: entry.lotId,
          orderId: entry.orderId,
          amount: entry.amount,
          originalAmount: entry.amount,
          earnedAt: entry.earnedAt,
          expiresAt: entry.expiresAt,
          reminderSentAt: null,
        });
      }
    }
  } else if (fallbackAmount > 0) {
    addLoyaltyLot(user, fallbackAmount, "restored");
  }
  expireLoyaltyLots(user);
  syncLoyaltyBalance(user);
}

export function lotsNeedingReminder(user: User, now = new Date()) {
  ensureLoyaltyLots(user);
  const month = 30 * 24 * 60 * 60 * 1000;
  return (user.loyaltyLots || []).filter((lot) => {
    if (lot.amount <= 0 || lot.reminderSentAt) return false;
    const expires = new Date(lot.expiresAt).getTime();
    return expires > now.getTime() && expires - now.getTime() <= month;
  });
}

export function nextLoyaltyExpiry(user: { loyaltyLots?: LoyaltyLot[] }) {
  const lots = (user.loyaltyLots || []).filter((lot) => lot.amount > 0);
  if (!lots.length) return null;
  return lots
    .slice()
    .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime())[0];
}
