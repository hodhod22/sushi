"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ALLERGEN_LABELS } from "@/lib/allergens";
import { tName } from "@/lib/i18n";
import type { Allergen, Order, Product } from "@/lib/types";
import { useLocale } from "./providers";

export function KitchenView({
  orders,
  products,
  users,
}: {
  orders: Order[];
  products: Product[];
  users: { id: string; allergies?: Allergen[] }[];
}) {
  const { dict, locale } = useLocale();
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 10000);
    return () => window.clearInterval(timer);
  }, [router]);

  const open = orders.filter(
    (order) =>
      order.paymentStatus === "paid" &&
      !["completed", "cancelled"].includes(order.status),
  );

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">{dict.kitchen}</h1>
      <p className="text-sm text-muted">{dict.liveStatus}</p>
      {!open.length ? <p className="text-muted">{dict.noOrders}</p> : null}
      {open.map((order) => {
        const customer = users.find((user) => user.id === order.userId);
        return (
          <article key={order.id} className="rounded-3xl border border-white/10 bg-panel p-4">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-medium">{order.id}</p>
                <p className="text-sm text-gold">{dict[order.status]} · {order.fulfillment}</p>
                {order.scheduledFor ? (
                  <p className="text-sm">
                    {dict.scheduledFor}:{" "}
                    {new Date(order.scheduledFor).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", {
                      timeZone: "Europe/Stockholm",
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </p>
                ) : (
                  <p className="text-sm">{dict.asSoonAsPossible}</p>
                )}
              </div>
              <p className="text-sm text-muted">{order.phone}</p>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {order.items.map((item) => {
                const product = products.find((entry) => entry.id === item.productId);
                return (
                  <li key={`${item.productId}-${item.complimentary ? "gift" : "paid"}`}>
                    {item.quantity} × {tName(item.name, locale)}
                    {item.complimentary ? ` · ${dict.complimentary}` : ""}
                    {product?.allergens?.length ? (
                      <span className="ml-2 text-gold">
                        {product.allergens
                          .map((allergen) => tName(ALLERGEN_LABELS[allergen], locale))
                          .join(", ")}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {customer?.allergies?.length ? (
              <p className="mt-3 text-sm text-rose-300">
                {dict.myAllergies}:{" "}
                {customer.allergies
                  .map((allergen) => tName(ALLERGEN_LABELS[allergen], locale))
                  .join(", ")}
              </p>
            ) : null}
            {order.notes ? <p className="mt-2 text-sm">{order.notes}</p> : null}
          </article>
        );
      })}
    </div>
  );
}
