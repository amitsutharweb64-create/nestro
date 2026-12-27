import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Order Confirmation",
  description: "Your Nestro order confirmation.",
});

export default function ThankYouLayout({ children }) {
  return children;
}
