"use client";

import { useEffect, useRef } from "react";
import { trackViewItemList } from "@/lib/analytics";

export default function ProductListAnalytics({
  itemListId,
  itemListName,
  products = [],
}) {
  const viewedListRef = useRef(null);
  const productSignature = products
    .map((product) => product._id || product.slug)
    .join("|");

  useEffect(() => {
    if (!products.length || viewedListRef.current === productSignature) {
      return;
    }

    trackViewItemList({ itemListId, itemListName, products });
    viewedListRef.current = productSignature;
  }, [itemListId, itemListName, productSignature, products]);

  return null;
}
