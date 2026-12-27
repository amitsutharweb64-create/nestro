import React from 'react'

import Cart from '@/components/website/cart/Cart'
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Cart",
  description: "Your Nestro shopping cart.",
});

export default function page() {
  return (
     <Cart/>
  )
}
