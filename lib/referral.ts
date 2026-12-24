import type { Order, StoreData, User } from "./types";

export function makeReferralCode() {
  return `KOYO-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

export function canonicalEmail(email: string) {
  const trimmed = email.trim().toLowerCase();
  const [localPart, domainPart] = trimmed.split("@");
  if (!localPart || !domainPart) return trimmed;
  const domain = domainPart === "googlemail.com" ? "gmail.com" : domainPart;
  let local = localPart.split("+")[0] || localPart;
  if (domain === "gmail.com") local = local.replaceAll(".", "");
  return `${local}@${domain}`;
}

export function canonicalPhone(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `46${digits.slice(1)}`;
  return digits;
}

export function ensureReferralFields(store: StoreData, user: User) {
  let changed = false;
  if (!user.referralCode) {
    let next = makeReferralCode();
    while (store.users.some((entry) => entry.referralCode === next)) {
      next = makeReferralCode();
    }
    user.referralCode = next;
    changed = true;
  }
  if (user.referredBy === undefined) {
    user.referredBy = null;
    changed = true;
  }
  if (!user.referralStatus) {
    user.referralStatus = user.referredBy ? "pending" : "none";
    changed = true;
  }
  if (user.referralRejectReason == null) {
    user.referralRejectReason = "";
    changed = true;
  }
  if (user.referralCredit == null) {
    user.referralCredit = 0;
    changed = true;
  }
  if (user.deviceId === undefined) {
    user.deviceId = null;
    changed = true;
  }
  return changed;
}

export function findReferrer(store: StoreData, code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  return (
    store.users.find(
      (user) => user.role === "customer" && user.referralCode === normalized,
    ) ?? null
  );
}

export function referralFraudReason(
  store: StoreData,
  referrer: User,
  referred: User,
) {
  if (referrer.id === referred.id) return "self";
  if (canonicalEmail(referrer.email) === canonicalEmail(referred.email)) {
    return "email";
  }
  const referrerPhone = canonicalPhone(referrer.phone || "");
  const referredPhone = canonicalPhone(referred.phone || "");
  if (referrerPhone && referredPhone && referrerPhone === referredPhone) {
    return "phone";
  }
  if (referrer.deviceId && referred.deviceId && referrer.deviceId === referred.deviceId) {
    return "device";
  }
  if (referrer.googleId && referred.googleId && referrer.googleId === referred.googleId) {
    return "google";
  }
  const referredPaid = store.orders.filter(
    (order) => order.userId === referred.id && order.paymentStatus === "paid",
  );
  if (referredPaid.length > 1) return "existing";
  return "";
}

export function attachReferral(
  store: StoreData,
  user: User,
  code: string,
  deviceId: string | null,
) {
  if (deviceId) user.deviceId = deviceId;
  const referrer = findReferrer(store, code);
  if (!code.trim()) return { ok: true as const };
  if (!referrer) return { ok: false as const, error: "referral" as const };
  const reason = referralFraudReason(store, referrer, user);
  if (reason) return { ok: false as const, error: "referralFraud" as const };
  user.referredBy = referrer.id;
  user.referralStatus = "pending";
  user.referralRejectReason = "";
  return { ok: true as const };
}

export function awardReferralForFirstOrder(store: StoreData, order: Order) {
  const referred = store.users.find((user) => user.id === order.userId);
  if (!referred?.referredBy || referred.referralStatus !== "pending") return;
  const paidOrders = store.orders.filter(
    (entry) => entry.userId === referred.id && entry.paymentStatus === "paid",
  );
  if (paidOrders.length !== 1 || paidOrders[0]?.id !== order.id) return;

  const referrer = store.users.find((user) => user.id === referred.referredBy);
  if (!referrer) {
    referred.referralStatus = "rejected";
    referred.referralRejectReason = "missing";
    return;
  }

  const reason = referralFraudReason(store, referrer, referred);
  if (reason) {
    referred.referralStatus = "rejected";
    referred.referralRejectReason = reason;
    return;
  }

  const credit = Math.round(order.total * 0.1);
  referrer.referralCredit = (referrer.referralCredit || 0) + credit;
  referred.referralStatus = "rewarded";
  referred.referralRejectReason = "";
}

export function applyReferralCredit(credit: number, orderTotal: number) {
  return Math.max(0, Math.min(Math.round(credit), Math.round(orderTotal)));
}
