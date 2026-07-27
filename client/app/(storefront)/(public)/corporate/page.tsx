import type { Metadata } from "next";
import CorporateClient from "./CorporateClient";

export const metadata: Metadata = {
  title: "Corporate & Bulk Orders",
  description: "Premium custom products for your team, event, or brand.",
};

export default function CorporatePage() {
  return <CorporateClient />;
}
