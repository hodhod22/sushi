"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { getStore, updateStore } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { restoreLoyalty } from "@/app/actions/order";
import type { Category, OpeningHours, OrderStatus, Product } from "@/lib/types";
import { ALLERGENS } from "@/lib/allergens";
import { sendOrderStatusNotice } from "@/lib/notify";

function refresh() {
  revalidatePath("/", "layout");
}

export async function saveProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "") || crypto.randomUUID();

  const product: Product = {
    id,
    categoryId: String(formData.get("categoryId") || "nigiri"),
    name: {
      sv: String(formData.get("nameSv") || "").trim(),
      en: String(formData.get("nameEn") || "").trim(),
    },
    description: {
      sv: String(formData.get("descSv") || "").trim(),
      en: String(formData.get("descEn") || "").trim(),
    },
    price: Number(formData.get("price") || 0),
    image: String(formData.get("image") || "/hero.jpg"),
    available: formData.get("available") === "on",
    featured: formData.get("featured") === "on",
    spicy: formData.get("spicy") === "on",
    vegetarian: formData.get("vegetarian") === "on" || formData.get("vegan") === "on",
    vegan: formData.get("vegan") === "on",
    ingredients: {
      sv: String(formData.get("ingredientsSv") || "").trim(),
      en: String(formData.get("ingredientsEn") || "").trim(),
    },
    allergens: ALLERGENS.filter((allergen) => formData.get(`allergen-${allergen}`) === "on"),
    alcohol: formData.get("alcohol") === "on",
    chefPick: formData.get("chefPick") === "on",
    taste: {
      sv: String(formData.get("tasteSv") || "").trim(),
      en: String(formData.get("tasteEn") || "").trim(),
    },
    origin: {
      sv: String(formData.get("originSv") || "").trim(),
      en: String(formData.get("originEn") || "").trim(),
    },
  };

  await updateStore((store) => {
    const index = store.products.findIndex((entry) => entry.id === id);
    if (index >= 0) {
      product.surplusStock = store.products[index].surplusStock || 0;
      product.pieces = store.products[index].pieces;
      product.pieceOptions = store.products[index].pieceOptions;
      store.products[index] = product;
    } else {
      product.surplusStock = 0;
      store.products.push(product);
    }
  });
  refresh();
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();
  const nameSv = String(formData.get("nameSv") || "").trim();
  const nameEn = String(formData.get("nameEn") || "").trim();
  if (nameSv.length < 2) return { error: "invalid" as const };

  const requestedId = String(formData.get("id") || "").trim();
  await updateStore((store) => {
    const id =
      requestedId ||
      slugify(nameSv) ||
      crypto.randomUUID();
    const existing = store.categories.find((category) => category.id === id);
    const category: Category = {
      id,
      name: { sv: nameSv, en: nameEn || nameSv },
      sort: existing?.sort ?? store.categories.length + 1,
    };
    if (existing) {
      existing.name = category.name;
    } else if (store.categories.some((entry) => entry.id === id)) {
      store.categories.push({ ...category, id: `${id}-${Date.now().toString(36)}` });
    } else {
      store.categories.push(category);
    }
  });
  refresh();
  return { ok: true as const };
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  let blocked = false;
  await updateStore((store) => {
    if (store.products.some((product) => product.categoryId === id)) {
      blocked = true;
      return;
    }
    store.categories = store.categories.filter((category) => category.id !== id);
  });
  refresh();
  return blocked ? { error: "inUse" as const } : { ok: true as const };
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  await updateStore((store) => {
    store.products = store.products.filter((product) => product.id !== id);
  });
  refresh();
}

export async function saveHoursAction(formData: FormData) {
  await requireAdmin();
  const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
  const hours = {} as OpeningHours;
  for (const day of days) {
    hours[day] = {
      closed: formData.get(`${day}-closed`) === "on",
      open: String(formData.get(`${day}-open`) || "16:00"),
      close: String(formData.get(`${day}-close`) || "22:00"),
    };
  }
  await updateStore((store) => {
    store.hours = hours;
  });
  refresh();
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  await updateStore((store) => {
    store.settings.phone = String(formData.get("phone") || store.settings.phone);
    store.settings.email = String(formData.get("email") || store.settings.email);
    store.settings.address = String(formData.get("address") || store.settings.address);
    store.settings.city = String(formData.get("city") || store.settings.city);
    store.settings.swishNumber = String(
      formData.get("swishNumber") || store.settings.swishNumber,
    );
    store.settings.deliveryFee = Number(formData.get("deliveryFee") || 0);
    store.settings.minOrder = Number(formData.get("minOrder") || 0);
    store.settings.deliveryRadiusKm = Number(formData.get("deliveryRadiusKm") || 10);
    store.settings.loyaltyPercent = Number(formData.get("loyaltyPercent") || 10);
    store.settings.pickupEnabled = formData.get("pickupEnabled") === "on";
    store.settings.deliveryEnabled = formData.get("deliveryEnabled") === "on";
    store.settings.ordersPaused = formData.get("ordersPaused") === "on";
    store.settings.estimatedWaitMinutes = Number(formData.get("estimatedWaitMinutes") || 35);
    store.settings.pauseMessage = {
      sv: String(formData.get("pauseSv") || store.settings.pauseMessage?.sv || ""),
      en: String(formData.get("pauseEn") || store.settings.pauseMessage?.en || ""),
    };
    store.settings.tagline = {
      sv: String(formData.get("taglineSv") || store.settings.tagline.sv),
      en: String(formData.get("taglineEn") || store.settings.tagline.en),
    };
  });
  refresh();
}

export async function saveSurplusStockAction(formData: FormData) {
  await requireAdmin();
  await updateStore((store) => {
    for (const product of store.products) {
      const raw = formData.get(`surplus-${product.id}`);
      if (raw == null) continue;
      product.surplusStock = Math.max(0, Math.floor(Number(raw) || 0));
    }
  });
  refresh();
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as OrderStatus;
  await updateStore((store) => {
    const order = store.orders.find((entry) => entry.id === id);
    if (!order) return;
    if (status !== "cancelled" && order.paymentStatus !== "paid") return;
    if (status === "completed") return;
    order.status = status;
  });
  if (status === "cancelled") {
    await restoreLoyalty(id);
    const { restoreOrderSurplus } = await import("@/app/actions/order");
    await restoreOrderSurplus(id);
  }
  if (status === "delivering" || status === "ready") {
    const store = await getStore();
    const order = store.orders.find((entry) => entry.id === id);
    const user = store.users.find((entry) => entry.id === order?.userId);
    if (order && user && !order.statusNoticeSentAt && (status === "delivering" || (status === "ready" && order.fulfillment === "pickup"))) {
      await sendOrderStatusNotice(user, order);
      await updateStore((data) => {
        const current = data.orders.find((entry) => entry.id === id);
        if (current) current.statusNoticeSentAt = new Date().toISOString();
      });
    }
  }
  refresh();
}

export async function uploadImageAction(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "missing" };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name || ".jpg") || ".jpg";
  const filename = `${crypto.randomUUID()}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes);
  return { url: `/uploads/${filename}` };
}
