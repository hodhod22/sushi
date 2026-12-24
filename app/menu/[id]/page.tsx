import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product-view";
import { getStore } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const store = await getStore();
  const product = store.products.find((entry) => entry.id === id);
  if (!product) return { title: "Koyo" };
  const title = product.name.sv;
  const description = `${product.taste?.sv || product.description.sv} Beställ från Koyo vid Järntorget.`;
  return {
    title,
    description,
    alternates: { canonical: `${siteUrl()}/menu/${product.id}` },
    openGraph: {
      title,
      description,
      url: `${siteUrl()}/menu/${product.id}`,
      images: [product.image],
      type: "website",
      locale: "sv_SE",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = await getStore();
  const product = store.products.find((entry) => entry.id === id);
  if (!product) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MenuItem",
    name: product.name.sv,
    description: product.taste?.sv || product.description.sv,
    image: product.image,
    offers: {
      "@type": "Offer",
      priceCurrency: "SEK",
      price: product.price,
      availability: product.available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductView product={product} />
    </>
  );
}
