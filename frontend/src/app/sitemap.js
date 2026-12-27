import { fetchProducts } from "@/api/api";

export const dynamic = "force-dynamic";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nestro-delta.vercel.app";

export default async function sitemap() {
  const staticPages = [
    { url: baseUrl, priority: 1 },
    { url: `${baseUrl}/store`, priority: 0.9 },
    { url: `${baseUrl}/about`, priority: 0.7 },
    { url: `${baseUrl}/contact`, priority: 0.7 },
  ];

  const response = await fetchProducts({ status: true, limit: 1000 });
  const productPages = (response?.data || [])
    .filter((product) => product?.slug)
    .map((product) => ({
      url: `${baseUrl}/product/${encodeURIComponent(product.slug)}`,
      priority: 0.8,
    }));

  return [...staticPages, ...productPages];
}
