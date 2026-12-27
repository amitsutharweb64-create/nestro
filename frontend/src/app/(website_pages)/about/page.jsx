import AboutHero from "@/components/website/about/AboutHero";
import OurValues from "@/components/website/about/OurValues";
import TeamSection from "@/components/website/about/TeamSection";
import JsonLd from "@/app/components/seo/JsonLd";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About Nestro",
  description:
    "Learn about Nestro, our passion for handcrafted solid wood furniture, sustainable materials, and modern living aesthetics.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={createBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <main className="min-h-screen bg-white">
      {/* About Hero Section */}
      <AboutHero />

      {/* Core Values & Craftsmanship Story */}
      <OurValues />

      {/* Team & Visionaries Section */}
      <TeamSection />
      </main>
    </>
  );
}
