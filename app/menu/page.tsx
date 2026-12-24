import type { Metadata } from "next";
import { MenuView } from "@/components/menu-view";
import { getStore } from "@/lib/db";
import { productMatchesCategory } from "@/lib/diet";
import { salesCountMap, sortProductsBySales } from "@/lib/sales";
import { seoCopy, siteUrl } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: { absolute: seoCopy.menuTitle },
  description: seoCopy.menuDescription,
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const store = await getStore();
  const products = sortProductsBySales(store.products, store.orders);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Koyo meny",
    url: `${siteUrl()}/menu`,
    hasMenuSection: store.categories.map((category) => ({
      "@type": "MenuSection",
      name: category.name.sv,
      hasMenuItem: products
        .filter((product) => productMatchesCategory(product, category.id))
        .map((product) => ({
          "@type": "MenuItem",
          name: product.name.sv,
          description: product.description.sv,
          url: `${siteUrl()}/menu/${product.id}`,
          offers: {
            "@type": "Offer",
            priceCurrency: "SEK",
            price: product.price,
          },
        })),
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MenuView
        categories={store.categories}
        products={products}
        sales={salesCountMap(store.orders, store.products)}
      />
    </>
  );
}
