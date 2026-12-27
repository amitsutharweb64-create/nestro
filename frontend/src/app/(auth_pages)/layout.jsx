import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { Toaster } from 'sonner'
import { createNoIndexMetadata } from "@/lib/seo";
import GoogleAnalytics from "@/app/components/seo/GoogleAnalytics";
import ConsentBanner from "@/app/components/seo/ConsentBanner";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = createNoIndexMetadata({
  title: "Account",
  description: "Nestro account access.",
});

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>  
        <GoogleAnalytics trackPageViews={false} />
        <ConsentBanner />
        <main > 
          <Toaster position="top-center " richColors   />



               <div >
 {children} 
               </div>
               

    
        </main>
             

       
        
          </body>
    </html>
  );
}
