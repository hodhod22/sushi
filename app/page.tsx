import type { Metadata } from "next";
import { HomeView } from "@/components/home-view";
import { getStore } from "@/lib/db";
import { isOpenNow } from "@/lib/hours";
import { publicReviews } from "@/lib/reviews";
import { sortProductsBySales } from "@/lib/sales";
import { seoCopy, siteUrl } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = {
  title: { absolute: seoCopy.title },
  description: seoCopy.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const store = await getStore();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Koyo",
    image: `${siteUrl()}/hero.jpg`,
    servesCuisine: "Sushi",
    priceRange: "$$$",
    telephone: store.settings.phone,
    email: store.settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: store.settings.address,
      addressLocality: store.settings.city,
      addressCountry: "SE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: store.settings.originLat,
      longitude: store.settings.originLng,
    },
    url: siteUrl(),
    areaServed: "Göteborg",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeView
        settings={store.settings}
        hours={store.hours}
        products={sortProductsBySales(store.products, store.orders)}
        open={isOpenNow(store.hours)}
        reviews={publicReviews(store.orders, store.users)}
      />
    </>
  );
}
