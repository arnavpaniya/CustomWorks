import type { Metadata } from "next";
import HeroBanner from "@/components/home/HeroBanner";
import OpeningSaleSection from "@/components/home/OpeningSaleSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import MarqueeDivider from "@/components/home/MarqueeDivider";
import HowItWorks from "@/components/home/HowItWorks";
import WhyUs from "@/components/home/WhyUs";
import CustomerShowcase from "@/components/home/CustomerShowcase";
import Testimonials from "@/components/home/Testimonials";
import CorporateBanner from "@/components/home/CorporateBanner";

export const metadata: Metadata = {
  title: "CustomWorks – Design Your Own Products",
  description:
    "Premium customization-first e-commerce. Design custom t-shirts, mugs, caps, and more. Made-to-order, delivered to your door.",
};

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <OpeningSaleSection />
      <FeaturedProducts />
      <MarqueeDivider />
      <HowItWorks />
      <WhyUs />
      <CustomerShowcase />
      <Testimonials />
      <CorporateBanner />
    </>
  );
}
