import type { Metadata, Viewport } from "next";
import "../globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import StudioPreloader from "@/components/common/StudioPreloader";
import CookieBanner from "@/components/common/CookieBanner";
import ChristmasBanner from "@/components/christmas/ChristmasBanner"; // Christmas
import Snowfall from "@/components/christmas/Snowfall"; // Christmas

export const metadata: Metadata = {
  title: {
    default: "CustomWorks – Design Your Own Products",
    template: "%s | CustomWorks",
  },
  description:
    "Premium customization-first e-commerce. Design custom t-shirts, mugs, caps, and more. Made-to-order, delivered to your door.",
  keywords: ["custom products", "personalized gifts", "custom t-shirts", "bulk orders", "corporate gifts"],
  authors: [{ name: "CustomWorks" }],
  creator: "CustomWorks",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://customworks.in"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://customworks.in",
    siteName: "CustomWorks",
    title: "CustomWorks – Design Your Own Products",
    description: "Premium customization-first e-commerce. Made-to-order.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CustomWorks",
    description: "Design your own products. Made-to-order.",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: "/images/Customworks favicon.png",
    apple: "/images/Customworks favicon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StudioPreloader />
      <ChristmasBanner /> {/* Christmas */}
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <CookieBanner />
      <Snowfall /> {/* Christmas */}
    </>
  );
}
