import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryGallery from "@/components/home/CategoryGallery";
import SelectedProducts from "@/components/home/SelectedProducts";
import CorporateBulkSection from "@/components/home/CorporateBulkSection";
import HowItWorks from "@/components/home/HowItWorks";
import ClientGlobeShowcase from "@/components/home/ClientGlobeShowcase";
import WhyCustomWorks from "@/components/home/WhyCustomWorks";
import FinalCtaSection from "@/components/home/FinalCtaSection";
import HolidayEdit from "@/components/christmas/HolidayEdit"; // Christmas

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "CustomWorks – Design Your Own Products",
  description:
    "Premium customization-first e-commerce. Design custom t-shirts, mugs, caps, and more. Made-to-order, delivered to your door.",
};

export default function HomePage() {
  return (
    <>
      {/* 01. HERO (PRESERVED UNTOUCHED PER USER INSTRUCTION) */}
      <HeroBanner />

      {/* Christmas: gift picks under the hero (only shows during the season) */}
      <HolidayEdit />

      {/* 02. SHOP BY CATEGORY */}
      <CategoryGallery />

      {/* 03. SELECTED PRODUCTS */}
      <SelectedProducts />

      {/* 04. CORPORATE & BULK ORDERS */}
      <CorporateBulkSection />

      {/* 05. HOW IT WORKS */}
      <HowItWorks />

      {/* 06. OUR CLIENTS & SELECTED WORK */}
      <ClientGlobeShowcase />

      {/* 07. WHY CUSTOMWORKS? */}
      <WhyCustomWorks />

      {/* 08. FINAL CALL TO ACTION */}
      <FinalCtaSection />
    </>
  );
}
