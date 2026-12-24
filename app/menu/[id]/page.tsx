import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddButton } from "@/components/add-button";
import { getStore } from "@/lib/db";
import { ALLERGEN_LABELS, isAlcoholProduct } from "@/lib/allergens";
import { formatSek, tName } from "@/lib/i18n";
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
  const description = `${product.description.sv} Beställ från Koyo vid Järntorget.`;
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
    description: product.description.sv,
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
    <article className="space-y-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link href="/menu" className="text-sm text-gold">
        Meny
      </Link>
      <div className="relative h-72 overflow-hidden rounded-[2rem]">
        <Image src={product.image} alt={product.name.sv} fill sizes="100vw" className="object-cover" priority />
      </div>
      <div className="flex items-start justify-between gap-3">
        <h1 className="font-display text-5xl">{product.name.sv}</h1>
        <p className="text-gold">{formatSek(product.price, "sv")}</p>
      </div>
      <p className="text-muted">{product.description.sv}</p>
      <p className="text-sm">
        Innehåll: {tName(product.ingredients || product.description, "sv")}
      </p>
      <p className="text-sm text-muted">
        Allergener:{" "}
        {(product.allergens || []).length
          ? (product.allergens || []).map((allergen) => ALLERGEN_LABELS[allergen].sv).join(", ")
          : "Inga kända allergener"}
      </p>
      {product.vegan ? <p className="text-sm text-gold">Veganskt</p> : product.vegetarian ? <p className="text-sm text-gold">Vegetariskt</p> : null}
      {isAlcoholProduct(product) ? <p className="text-sm text-gold">18+</p> : null}
      <AddButton productId={product.id} disabled={!product.available} />
    </article>
  );
}
