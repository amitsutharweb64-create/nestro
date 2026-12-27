import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import Header from "../components/website/Header";
import Footer from "../components/website/Footer";
import StoreProvider from "@/redux/StoreProvider";
import { Toaster } from "sonner";
import GoogleAnalytics from "@/app/components/seo/GoogleAnalytics";
import ConsentBanner from "@/app/components/seo/ConsentBanner";
import JsonLd from "@/app/components/seo/JsonLd";
import { organizationJsonLd, SITE_URL } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nestro | Handcrafted Solid Wood Furniture",
    template: "%s | Nestro",
  },
  description:
    "Discover handcrafted solid wood furniture and modern home furnishings from Nestro.",
  applicationName: "Nestro",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "Nestro",
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <JsonLd data={organizationJsonLd} />
        <GoogleAnalytics />
        <ConsentBanner />
        <StoreProvider> 
  <Header />
        {children} 
        <Footer/>
        <Toaster richColors position="top-right" />
        </StoreProvider>
    
          </body>   
        
    </html>
  );
}
