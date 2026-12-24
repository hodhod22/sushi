"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession, getSession } from "@/lib/session";
import { getStore, updateStore } from "@/lib/db";
import type { Allergen } from "@/lib/types";
import { ALLERGENS } from "@/lib/allergens";
import { lotsNeedingReminder } from "@/lib/loyalty";
import { sendLoyaltyReminder } from "@/lib/notify";

export async function saveAddressAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "auth" as const };
  const label = String(formData.get("label") || "").trim() || "Adress";
  const address = String(formData.get("address") || "").trim();
  const postalCode = String(formData.get("postalCode") || "").trim();
  const city = String(formData.get("city") || "").trim() || "Göteborg";
  if (address.length < 3 || postalCode.length < 4) return { error: "invalid" as const };

  await updateStore((store) => {
    const user = store.users.find((entry) => entry.id === session.userId);
    if (!user) return;
    user.addresses = user.addresses || [];
    const id = String(formData.get("id") || "") || crypto.randomUUID();
    const existing = user.addresses.find((entry) => entry.id === id);
    const next = { id, label, address, postalCode, city };
    if (existing) Object.assign(existing, next);
    else user.addresses.push(next);
    user.address = address;
    user.postalCode = postalCode;
    user.city = city;
  });
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true as const };
}

export async function deleteAddressAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "auth" as const };
  const id = String(formData.get("id") || "");
  await updateStore((store) => {
    const user = store.users.find((entry) => entry.id === session.userId);
    if (!user) return;
    user.addresses = (user.addresses || []).filter((entry) => entry.id !== id);
  });
  revalidatePath("/account");
  revalidatePath("/checkout");
  return { ok: true as const };
}

export async function saveAllergiesAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "auth" as const };
  const allergies = ALLERGENS.filter(
    (allergen) => formData.get(`allergy-${allergen}`) === "on",
  ) as Allergen[];
  await updateStore((store) => {
    const user = store.users.find((entry) => entry.id === session.userId);
    if (user) user.allergies = allergies;
  });
  revalidatePath("/account");
  revalidatePath("/admin/kitchen");
  return { ok: true as const };
}

export async function rateOrderAction(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: "auth" as const };
  const orderId = String(formData.get("orderId") || "");
  const rating = Number(formData.get("rating") || 0);
  const review = String(formData.get("review") || "").trim().slice(0, 500);
  if (rating < 1 || rating > 5) return { error: "invalid" as const };

  let allowed = false;
  await updateStore((store) => {
    const order = store.orders.find((entry) => entry.id === orderId && entry.userId === session.userId);
    if (!order) return;
    if (!order.deliveredAt && order.status !== "completed") return;
    order.rating = rating;
    order.review = review;
    order.ratedAt = new Date().toISOString();
    allowed = true;
  });
  if (allowed) {
    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
  }
  return allowed ? { ok: true as const } : { error: "invalid" as const };
}

export async function deleteAccountAction() {
  const session = await getSession();
  if (!session || session.role === "admin") return { error: "auth" as const };
  await updateStore((store) => {
    const user = store.users.find((entry) => entry.id === session.userId);
    if (!user) return;
    user.name = "Raderad kund";
    user.email = `deleted-${user.id}@koyo.invalid`;
    user.phone = "";
    user.address = "";
    user.postalCode = "";
    user.city = "";
    user.passwordHash = null;
    user.googleId = null;
    user.image = null;
    user.addresses = [];
    user.allergies = [];
    user.loyaltyLots = [];
    user.loyaltyBalance = 0;
    user.referralCredit = 0;
  });
  await clearSession();
  redirect("/");
}

export async function processLoyaltyReminders() {
  const store = await getStore();
  const due: { userId: string; lotId: string }[] = [];
  for (const user of store.users) {
    if (!user.email || user.email.endsWith("@koyo.invalid")) continue;
    for (const lot of lotsNeedingReminder(user)) {
      due.push({ userId: user.id, lotId: lot.id });
    }
  }

  for (const item of due) {
    const current = store.users.find((user) => user.id === item.userId);
    const lot = current?.loyaltyLots?.find((entry) => entry.id === item.lotId);
    if (!current || !lot || lot.reminderSentAt) continue;
    await sendLoyaltyReminder(current, lot);
    await updateStore((data) => {
      const user = data.users.find((entry) => entry.id === item.userId);
      const target = user?.loyaltyLots?.find((entry) => entry.id === item.lotId);
      if (target) target.reminderSentAt = new Date().toISOString();
    });
  }
}
