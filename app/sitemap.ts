import type { MetadataRoute } from "next";
import { getStore } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const store = await getStore();
  const origin = siteUrl();
  return [
    { url: origin, changeFrequency: "daily", priority: 1 },
    { url: `${origin}/menu`, changeFrequency: "daily", priority: 0.9 },
    ...store.products.map((product) => ({
      url: `${origin}/menu/${product.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
