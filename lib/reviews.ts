import type { Order, User } from "./types";

export function publicReviews(orders: Order[], users: User[]) {
  return orders
    .filter((order) => order.rating && order.review?.trim())
    .slice()
    .sort((a, b) => (b.ratedAt || "").localeCompare(a.ratedAt || ""))
    .slice(0, 6)
    .map((order) => {
      const user = users.find((entry) => entry.id === order.userId);
      const first = user?.name?.trim().split(/\s+/)[0] || "Gäst";
      return {
        id: order.id,
        name: first === "Raderad" ? "Gäst" : first,
        rating: order.rating || 0,
        review: order.review || "",
      };
    });
}
