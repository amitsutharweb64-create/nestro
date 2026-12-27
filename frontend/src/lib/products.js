import { cache } from "react";
import { fetchProductBySlug } from "@/api/api";

export const getProductBySlug = cache(async (slug) => {
  if (!slug) {
    return null;
  }

  const response = await fetchProductBySlug(slug);
  return response?.success ? response.data : null;
});
