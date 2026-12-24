import { drinkCategories, drinkProducts } from "./drinks";
import { earnLoyalty } from "./loyalty";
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
  return changed;
}

export function migrateStore(data: StoreData) {
  let changed = false;

  if (data.settings.loyaltyPercent == null) {
    data.settings.loyaltyPercent = 10;
    changed = true;
  }

  const oldDrinks = data.categories.find((category) => category.id === "drinks");
  if (oldDrinks) {
    oldDrinks.id = "drinks-luxury";
    oldDrinks.name = { sv: "Lyxdryck", en: "Luxury drinks" };
    oldDrinks.sort = 7;
    changed = true;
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

  for (const user of data.users) {
    if (ensureUser(user)) changed = true;
  }

  for (const order of data.orders) {
    if (order.discount == null) {
      order.discount = 0;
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
    if (order.paymentStatus === "paid" && !order.loyaltyAwarded) {
      const earned = earnLoyalty(order.total, data.settings);
      const user = data.users.find((entry) => entry.id === order.userId);
      if (user) user.loyaltyBalance += earned;
      order.loyaltyEarned = earned;
      order.loyaltyAwarded = true;
      changed = true;
    }
  }

  return changed;
}
