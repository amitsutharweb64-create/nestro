const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nestro-delta.vercel.app";

export const SITE_URL = configuredSiteUrl.replace(/\/$/, "");
export const SITE_NAME = "Nestro";

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}

export function createPageMetadata({
  title,
  description,
  path,
  type = "website",
  image,
}) {
  const openGraph = {
    type,
    url: path,
    title,
    description,
    siteName: SITE_NAME,
    locale: "en_IN",
  };

  if (image) {
    openGraph.images = [{ url: image, alt: title }];
  }

  const twitter = {
    card: image ? "summary_large_image" : "summary",
    title,
    description,
  };

  if (image) {
    twitter.images = [image];
  }

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph,
    twitter,
  };
}

export function createNoIndexMetadata({ title, description }) {
  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
}

export function createBreadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function createProductJsonLd(product) {
  const images = [...new Set([product?.thumbnail, ...(product?.images || [])])].filter(
    Boolean,
  );
  const price = Number(product?.salePrice ?? product?.price);
  const url = absoluteUrl(`/product/${encodeURIComponent(product.slug)}`);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || product.shortDescription,
    ...(images.length > 0 ? { image: images } : {}),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "INR",
      price: Number.isFinite(price) ? price.toFixed(2) : undefined,
      availability: product.stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
};
