import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import AnalyticsTracker from "@/components/common/AnalyticsTracker";
import Script from "next/script";
import { safeJsonLd, siteJsonLd } from "@/lib/seo";
import "./globals.css";
import { christmasThemeScript } from "@/lib/christmas"; // Christmas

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
    icon: "/images/favicon.png",
    apple: "/images/favicon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: christmasThemeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Caveat:wght@400;500;600;700&family=Permanent+Marker&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-brand-surface text-brand-black">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(siteJsonLd()) }} />
        <AnalyticsTracker />
        {children}
        <Toaster position="bottom-center" />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-H8C7C1LSKN"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-H8C7C1LSKN');
            gtag('config', 'AW-18534905847');
          `}
        </Script>
      </body>
    </html>
  );
}

