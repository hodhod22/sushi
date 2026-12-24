import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const origin = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/cart", "/checkout", "/orders", "/pay", "/login", "/register", "/api", "/leverans"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
