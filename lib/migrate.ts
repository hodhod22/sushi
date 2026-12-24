import { ensureProductMeta } from "./allergens";
import { ensureDeliveryCodes } from "./delivery";
import { ensureReferralFields } from "./referral";
import { ensureDietFlags } from "./diet";
import { drinkCategories, drinkProducts } from "./drinks";
import { plantCategories, plantProducts } from "./plant";
import { sideProducts } from "./sides";
import {
  ensureCategoryNames,
  ensureProductStory,
  sharingProducts,
} from "./product-story";
import { addLoyaltyLot, ensureLoyaltyLots, expireLoyaltyLots } from "./loyalty";
import type { StoreData, User } from "./types";

function ensureUser(user: User) {
  let changed = false;
  if (user.address == null) {
    user.address = "";
    changed = true;
  }
  if (user.postalCode == null) {
    user.postalCode = "";
    changed = true;
  }
  if (user.city == null) {
    user.city = "Göteborg";
    changed = true;
  }
  if (user.loyaltyBalance == null) {
    user.loyaltyBalance = 0;
    changed = true;
  }
  if (user.mustChangePassword == null) {
    user.mustChangePassword = false;
    changed = true;
  }
  if (!Array.isArray(user.addresses)) {
    user.addresses = user.address
      ? [
          {
            id: "default",
            label: "Hem",
            address: user.address,
            postalCode: user.postalCode,
            city: user.city || "Göteborg",
          },
        ]
      : [];
    changed = true;
  }
  if (!Array.isArray(user.allergies)) {
    user.allergies = [];
    changed = true;
  }
  if (!Array.isArray(user.favorites)) {
    user.favorites = [];
    changed = true;
  }
  if (ensureLoyaltyLots(user)) changed = true;
  if (expireLoyaltyLots(user)) changed = true;
  return changed;
}

function ensureUserReferral(store: StoreData, user: User) {
  return ensureReferralFields(store, user);
}

export function migrateStore(data: StoreData) {
  let changed = false;

  if (data.settings.loyaltyPercent == null) {
    data.settings.loyaltyPercent = 10;
    changed = true;
  }
  if (data.settings.ordersPaused == null) {
    data.settings.ordersPaused = false;
    changed = true;
  }
  if (data.settings.estimatedWaitMinutes == null) {
    data.settings.estimatedWaitMinutes = 35;
    changed = true;
  }
  if (data.settings.packagingFee == null) {
    data.settings.packagingFee = 39;
    changed = true;
  }
  if (!data.settings.pauseMessage) {
    data.settings.pauseMessage = {
      sv: "Köket tar en kort paus. Nya beställningar öppnar snart igen.",
      en: "The kitchen is taking a short pause. New orders will open again soon.",
    };
    changed = true;
  }

  const oldDrinks = data.categories.find((category) => category.id === "drinks");
  if (oldDrinks) {
    oldDrinks.id = "drinks-luxury";
    oldDrinks.name = { sv: "Lyxdryck", en: "Luxury drinks" };
    oldDrinks.sort = 9;
    changed = true;
  }

  const hadPlantCategories = plantCategories.every((category) =>
    data.categories.some((entry) => entry.id === category.id),
  );

  for (const category of plantCategories) {
    if (!data.categories.some((entry) => entry.id === category.id)) {
      data.categories.push(category);
      changed = true;
    }
  }

  if (!hadPlantCategories) {
    const sides = data.categories.find((category) => category.id === "sides");
    if (sides && sides.sort === 6) {
      sides.sort = 8;
      changed = true;
    }
    const luxury = data.categories.find((category) => category.id === "drinks-luxury");
    if (luxury && luxury.sort === 7) {
      luxury.sort = 9;
      changed = true;
    }
    const soft = data.categories.find((category) => category.id === "drinks-soft");
    if (soft && soft.sort === 8) {
      soft.sort = 10;
      changed = true;
    }
  }

  for (const category of drinkCategories) {
    if (!data.categories.some((entry) => entry.id === category.id)) {
      data.categories.push(category);
      changed = true;
    }
  }

  for (const product of data.products) {
    if (product.categoryId === "drinks") {
      product.categoryId = "drinks-luxury";
      changed = true;
    }
  }

  for (const product of drinkProducts) {
    if (!data.products.some((entry) => entry.id === product.id)) {
      data.products.push(product);
      changed = true;
    }
  }

  for (const product of sideProducts) {
    if (!data.products.some((entry) => entry.id === product.id)) {
      data.products.push(product);
      changed = true;
    }
  }

  for (const product of plantProducts) {
    if (!data.products.some((entry) => entry.id === product.id)) {
      data.products.push(product);
      changed = true;
    }
  }

  if (ensureCategoryNames(data.categories)) changed = true;

  for (const product of sharingProducts) {
    if (!data.products.some((entry) => entry.id === product.id)) {
      data.products.push(product);
      changed = true;
    }
  }

  for (const product of data.products) {
    if (ensureProductMeta(product)) changed = true;
    if (ensureDietFlags(product)) changed = true;
    if (ensureProductStory(product)) changed = true;
    if (product.surplusStock == null) {
      product.surplusStock = 0;
      changed = true;
    }
  }

  for (const user of data.users) {
    if (ensureUser(user)) changed = true;
    if (ensureUserReferral(data, user)) changed = true;
  }

  for (const order of data.orders) {
    if (order.discount == null) {
      order.discount = 0;
      changed = true;
    }
    if (order.referralCreditUsed == null) {
      order.referralCreditUsed = 0;
      changed = true;
    }
    if (order.loyaltyEarned == null) {
      order.loyaltyEarned = 0;
      changed = true;
    }
    if (order.loyaltyAwarded == null) {
      order.loyaltyAwarded = false;
      changed = true;
    }
    if (!Array.isArray(order.stripeSessionIds)) {
      order.stripeSessionIds = order.stripeSessionId ? [order.stripeSessionId] : [];
      changed = true;
    }
    if (!Array.isArray(order.swishIds)) {
      order.swishIds = order.swishId ? [order.swishId] : [];
      changed = true;
    }
    if (order.swishToken === undefined) {
      order.swishToken = null;
      changed = true;
    }
    if (order.receiptSentAt === undefined) {
      order.receiptSentAt =
        order.paymentStatus === "paid" ? order.createdAt : null;
      changed = true;
    }
    if (order.deliveryNumber === undefined) {
      order.deliveryNumber = null;
      changed = true;
    }
    if (order.receiveCode === undefined) {
      order.receiveCode = null;
      changed = true;
    }
    if (order.deliveredAt === undefined) {
      order.deliveredAt = order.status === "completed" ? order.createdAt : null;
      changed = true;
    }
    if (order.deliveredBy === undefined) {
      order.deliveredBy = order.status === "completed" ? "admin" : null;
      changed = true;
    }
    if (order.courierName == null) {
      order.courierName = "";
      changed = true;
    }
    if (order.deliveryAttempts == null) {
      order.deliveryAttempts = 0;
      changed = true;
    }
    if (order.customerConfirmedAt === undefined) {
      order.customerConfirmedAt = null;
      changed = true;
    }
    if (order.deliveryIssue == null) {
      order.deliveryIssue = "";
      changed = true;
    }
    if (order.deliveryIssueAt === undefined) {
      order.deliveryIssueAt = null;
      changed = true;
    }
    if (order.deliveryNoticeSentAt === undefined) {
      order.deliveryNoticeSentAt =
        order.status === "completed" ? order.createdAt : null;
      changed = true;
    }
    if (order.scheduledFor === undefined) {
      order.scheduledFor = null;
      changed = true;
    }
    if (order.ageConfirmed == null) {
      order.ageConfirmed = false;
      changed = true;
    }
    if (order.statusNoticeSentAt === undefined) {
      order.statusNoticeSentAt = null;
      changed = true;
    }
    if (order.rating === undefined) {
      order.rating = null;
      changed = true;
    }
    if (order.review == null) {
      order.review = "";
      changed = true;
    }
    if (order.ratedAt === undefined) {
      order.ratedAt = null;
      changed = true;
    }
    if (!Array.isArray(order.loyaltyLotsUsed)) {
      order.loyaltyLotsUsed = [];
      changed = true;
    }
    if (ensureDeliveryCodes(data, order)) changed = true;
    if (order.paymentStatus === "paid" && !order.loyaltyAwarded) {
      const earned = Math.round((order.total * (data.settings.loyaltyPercent || 10)) / 100);
      const user = data.users.find((entry) => entry.id === order.userId);
      if (user) addLoyaltyLot(user, earned, order.id, order.createdAt);
      order.loyaltyEarned = earned;
      order.loyaltyAwarded = true;
      changed = true;
    }
  }

  return changed;
}
