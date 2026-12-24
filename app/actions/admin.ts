"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { updateStore } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { restoreLoyalty } from "@/app/actions/order";
import type { OpeningHours, OrderStatus, Product } from "@/lib/types";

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
    vegetarian: formData.get("vegetarian") === "on",
  };

  await updateStore((store) => {
    const index = store.products.findIndex((entry) => entry.id === id);
    if (index >= 0) store.products[index] = product;
    else store.products.push(product);
  });
  refresh();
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
    store.settings.tagline = {
      sv: String(formData.get("taglineSv") || store.settings.tagline.sv),
      en: String(formData.get("taglineEn") || store.settings.tagline.en),
    };
  });
  refresh();
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as OrderStatus;
  await updateStore((store) => {
    const order = store.orders.find((entry) => entry.id === id);
    if (order) order.status = status;
  });
  if (status === "cancelled") {
    await restoreLoyalty(id);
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
