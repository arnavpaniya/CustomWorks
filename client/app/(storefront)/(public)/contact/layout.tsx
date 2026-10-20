import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact CustomWorks",
  description: "Contact CustomWorks about custom product orders, artwork and corporate enquiries.",
  alternates: { canonical: "/contact" },
};
export default function ContactSeoLayout({ children }: { children: React.ReactNode }) { return children; }
