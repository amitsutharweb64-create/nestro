import { notFound } from "next/navigation";
import ProductDetailsClient from "@/components/website/product/ProductDetailsClient";
import JsonLd from "@/app/components/seo/JsonLd";
import { getProductBySlug } from "@/lib/products";
import {
  createBreadcrumbJsonLd,
  createNoIndexMetadata,
  createPageMetadata,
  createProductJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

function getDescription(product) {
  const description = product?.description || product?.shortDescription || "";
  const text = description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return createNoIndexMetadata({
      title: "Product not found",
      description: "The product you requested is no longer available.",
    });
  }

  return createPageMetadata({
    title: product.title,
    description: getDescription(product),
    path: `/product/${encodeURIComponent(product.slug)}`,
    type: "website",
    image: product.thumbnail,
  });
}

export default async function ProductDetailsPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const path = `/product/${encodeURIComponent(product.slug)}`;

  return (
    <>
      <JsonLd data={createProductJsonLd(product)} />
      <JsonLd
        data={createBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Store", path: "/store" },
          { name: product.title, path },
        ])}
      />
      <ProductDetailsClient product={product} />
    </>
  );
}
