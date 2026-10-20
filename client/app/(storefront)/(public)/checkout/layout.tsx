import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: true } };
export default function CheckoutSeoLayout({ children }: { children: React.ReactNode }) { return children; }
