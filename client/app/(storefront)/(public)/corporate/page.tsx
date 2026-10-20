import type { Metadata } from "next";
import CorporateClient from "./CorporateClient";

export const metadata: Metadata = {
  alternates: { canonical: "/corporate" },
  title: "Corporate & Bulk Merchandise | CustomWorks",
  description: "Explore custom-branded merchandise, corporate gifts, and event products from CustomWorks. Discuss your bulk order and delivery across Karnataka.",
};

export default function CorporatePage() {
  return <CorporateClient />;
}
