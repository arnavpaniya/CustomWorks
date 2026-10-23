import type { Metadata, Viewport } from "next";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin | CustomWorks Operations",
  description: "CustomWorks administrator sign-in.",
  robots: { index: false, follow: false },
  icons: {
    icon: "/images/Customworks favicon.png",
    apple: "/images/Customworks favicon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#F4F1EA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#F4F1EA] text-[#1C1E23] font-sans antialiased relative overflow-x-hidden selection:bg-[#6355EE]/20 selection:text-[#6355EE] flex flex-col">
        {/* Subtle Pastel Clay Ambient Bubbles */}
        <div className="fixed top-[-140px] left-[-140px] w-[520px] h-[520px] bg-[radial-gradient(circle_at_center,rgba(215,200,250,0.45)_0%,rgba(244,241,234,0)_70%)] rounded-full blur-[90px] pointer-events-none z-0"></div>
        <div className="fixed bottom-[-160px] right-[-160px] w-[560px] h-[560px] bg-[radial-gradient(circle_at_center,rgba(210,240,225,0.45)_0%,rgba(244,241,234,0)_70%)] rounded-full blur-[100px] pointer-events-none z-0"></div>
        <div className="fixed top-[30%] right-[10%] w-[420px] h-[420px] bg-[radial-gradient(circle_at_center,rgba(255,225,210,0.35)_0%,rgba(244,241,234,0)_70%)] rounded-full blur-[100px] pointer-events-none z-0"></div>

        <div className="relative z-10 min-h-screen flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
