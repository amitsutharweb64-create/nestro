import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Checkout",
  description: "Complete your Nestro order.",
});

export default function CheckoutLayout({ children }) {
  return children;
}
