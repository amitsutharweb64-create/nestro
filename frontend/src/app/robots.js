const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nestro-delta.vercel.app"
).replace(/\/$/, "");

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/cart",
        "/checkout",
        "/profile",
        "/track-order",
        "/thankyou",
        "/sign_in",
        "/sign_up",
        "/verify_otp",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
