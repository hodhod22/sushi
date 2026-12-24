import type { Category, Order, Product } from "./types";

export type SalesPeriod = "day" | "week" | "year";

export const BESTSELLER_MONTHS = 3;
export const HISTORY_MONTHS = 12;

export type RankedProduct = {
  productId: string;
  name: Product["name"];
  categoryId: string;
  quantity: number;
  revenue: number;
};

export type ChartPoint = {
  key: string;
  label: string;
  value: number;
};

const STOCKHOLM = "Europe/Stockholm";

export function paidOrders(orders: Order[]) {
  return orders.filter((order) => order.paymentStatus === "paid");
}

export function stockholmParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: STOCKHOLM,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    weekday: value("weekday"),
    key: `${value("year")}-${value("month")}-${value("day")}`,
  };
}

export function orderDayKey(iso: string) {
  return stockholmParts(new Date(iso)).key;
}

function addDays(dayKey: string, amount: number) {
  const date = new Date(`${dayKey}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function addMonths(dayKey: string, amount: number) {
  const date = new Date(`${dayKey}T12:00:00Z`);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + amount);
  const lastDay = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.toISOString().slice(0, 10);
}

export function lastMonthsRange(months = BESTSELLER_MONTHS, now = new Date()) {
  const today = stockholmParts(now);
  return { start: addMonths(today.key, -months), end: today.key };
}

export function ordersInLastMonths(
  orders: Order[],
  months = BESTSELLER_MONTHS,
  now = new Date(),
) {
  const range = lastMonthsRange(months, now);
  return paidOrders(orders).filter((order) => {
    const key = orderDayKey(order.createdAt);
    return key >= range.start && key <= range.end;
  });
}

export function orderInHistoryWindow(order: Order, now = new Date()) {
  const range = lastMonthsRange(HISTORY_MONTHS, now);
  const key = orderDayKey(order.createdAt);
  return key >= range.start && key <= range.end;
}

export function customerHistoryOrders(
  orders: Order[],
  userId: string,
  now = new Date(),
) {
  return orders
    .filter((order) => order.userId === userId && orderInHistoryWindow(order, now))
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function weekdayIndex(dayKey: string) {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(`${dayKey}T12:00:00Z`));
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
}

export function weekStartKey(dayKey: string) {
  const index = weekdayIndex(dayKey);
  const mondayOffset = index === 0 ? 6 : index - 1;
  return addDays(dayKey, -mondayOffset);
}

export function periodRange(period: SalesPeriod, now = new Date()) {
  const today = stockholmParts(now);
  if (period === "day") {
    return { start: today.key, end: today.key, year: today.year };
  }
  if (period === "week") {
    const start = weekStartKey(today.key);
    return { start, end: addDays(start, 6), year: today.year };
  }
  return { start: `${today.year}-01-01`, end: today.key, year: today.year };
}

export function ordersInPeriod(orders: Order[], period: SalesPeriod, now = new Date()) {
  const range = periodRange(period, now);
  return paidOrders(orders).filter((order) => {
    const key = orderDayKey(order.createdAt);
    return key >= range.start && key <= range.end;
  });
}

export function revenueFor(orders: Order[], period: SalesPeriod, now = new Date()) {
  return ordersInPeriod(orders, period, now).reduce((sum, order) => sum + order.total, 0);
}

export function productSales(orders: Order[], products: Product[]) {
  const totals = new Map<string, RankedProduct>();
  for (const product of products) {
    totals.set(product.id, {
      productId: product.id,
      name: product.name,
      categoryId: product.categoryId,
      quantity: 0,
      revenue: 0,
    });
  }

  for (const order of paidOrders(orders)) {
    for (const item of order.items) {
      if (item.complimentary) continue;
      const current = totals.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        categoryId: "",
        quantity: 0,
        revenue: 0,
      };
      current.quantity += item.quantity;
      current.revenue += item.price * item.quantity;
      totals.set(item.productId, current);
    }
  }

  return [...totals.values()].sort((a, b) => {
    if (b.quantity !== a.quantity) return b.quantity - a.quantity;
    return b.revenue - a.revenue;
  });
}

export function sortProductsBySales(
  products: Product[],
  orders: Order[],
  now = new Date(),
) {
  const ranking = new Map(
    productSales(ordersInLastMonths(orders, BESTSELLER_MONTHS, now), products).map(
      (entry, index) => [entry.productId, index],
    ),
  );
  return products.slice().sort((a, b) => {
    const left = ranking.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const right = ranking.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    return left - right;
  });
}

export function salesCountMap(
  orders: Order[],
  products: Product[],
  now = new Date(),
) {
  return Object.fromEntries(
    productSales(ordersInLastMonths(orders, BESTSELLER_MONTHS, now), products).map(
      (entry) => [entry.productId, entry.quantity],
    ),
  );
}

export function revenueSeries(
  orders: Order[],
  period: SalesPeriod,
  locale: "sv" | "en",
  now = new Date(),
) {
  const paid = paidOrders(orders);
  const today = stockholmParts(now);

  if (period === "year") {
    return Array.from({ length: 12 }, (_, index) => {
      const month = String(index + 1).padStart(2, "0");
      const key = `${today.year}-${month}`;
      const value = paid
        .filter((order) => orderDayKey(order.createdAt).startsWith(key))
        .reduce((sum, order) => sum + order.total, 0);
      const label = new Intl.DateTimeFormat(locale === "sv" ? "sv-SE" : "en-GB", {
        month: "short",
        timeZone: "UTC",
      }).format(new Date(`${today.year}-${month}-01T12:00:00Z`));
      return { key, label, value };
    });
  }

  const start = period === "day" ? addDays(today.key, -6) : weekStartKey(today.key);
  const length = 7;
  return Array.from({ length }, (_, index) => {
    const key = addDays(start, index);
    const value = paid
      .filter((order) => orderDayKey(order.createdAt) === key)
      .reduce((sum, order) => sum + order.total, 0);
    const label = new Intl.DateTimeFormat(locale === "sv" ? "sv-SE" : "en-GB", {
      weekday: "short",
      timeZone: "UTC",
    }).format(new Date(`${key}T12:00:00Z`));
    return { key, label, value };
  });
}

export function categoryRevenue(
  orders: Order[],
  products: Product[],
  categories: Category[],
  period: SalesPeriod,
  now = new Date(),
) {
  const productCategory = new Map(products.map((product) => [product.id, product.categoryId]));
  const totals = new Map(categories.map((category) => [category.id, 0]));

  for (const order of ordersInPeriod(orders, period, now)) {
    for (const item of order.items) {
      if (item.complimentary) continue;
      const categoryId = productCategory.get(item.productId);
      if (!categoryId) continue;
      totals.set(categoryId, (totals.get(categoryId) ?? 0) + item.price * item.quantity);
    }
  }

  return categories
    .map((category) => ({
      key: category.id,
      name: category.name,
      value: totals.get(category.id) ?? 0,
    }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
}

export const DRINK_CATEGORY_IDS = ["drinks-luxury", "drinks-soft"];
export const SIDE_CATEGORY_IDS = ["sides"];

export function extrasBySales(
  products: Product[],
  orders: Order[],
  categoryIds: string[],
) {
  return sortProductsBySales(
    products.filter(
      (product) => product.available && categoryIds.includes(product.categoryId),
    ),
    orders,
  );
}
