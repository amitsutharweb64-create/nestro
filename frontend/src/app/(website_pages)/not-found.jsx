import Link from "next/link";
import { createNoIndexMetadata } from "@/lib/seo";

export const metadata = createNoIndexMetadata({
  title: "Page not found",
  description: "The page you requested could not be found.",
});

export default function WebsiteNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
      <h1 className="text-2xl font-semibold text-gray-900">Product not found</h1>
      <Link
        href="/store"
        className="mt-5 rounded-xl bg-[#1d1a18] px-5 py-3 text-sm font-semibold text-white"
      >
        Back to Store
      </Link>
    </main>
  );
}
