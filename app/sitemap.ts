import type { MetadataRoute } from "next";
import { getStore } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await getStore();
  const origin = siteUrl();
  return [
    { url: origin, changeFrequency: "daily", priority: 1 },
    { url: `${origin}/menu`, changeFrequency: "daily", priority: 0.9 },
    { url: `${origin}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${origin}/club`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${origin}/allergens`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${origin}/delivery`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${origin}/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${origin}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    ...store.products.map((product) => ({
      url: `${origin}/menu/${product.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
