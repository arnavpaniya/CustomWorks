import type { Metadata } from "next";
import {
  Clock,
  Truck,
  MapPin,
  PackageSearch,
  AlertTriangle,
  Globe,
  Phone,
  ShieldCheck,
} from "lucide-react";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { CONTACT_EMAIL } from "@/config/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/shipping-policy" },
  title: "Shipping Policy | CustomWorks",
  description:
    "Learn about CustomWorks shipping speeds, production timelines, carrier tracking, and courier partners.",
};

const sections = [
  {
    icon: Clock,
    title: "1. Studio Production & Turnaround Times",
    content: (
      <>
        <p>
          Every item is bespoke-crafted in our manufacturing facility. Production timelines vary depending on configuration:
        </p>
        <ul className="list-disc list-inside space-y-1.5 mt-2.5">
          <li><strong>Standard Digital Print Runs:</strong> 2 to 4 business days (Visiting cards, flyers, stickers, letterheads).</li>
          <li><strong>Apparel &amp; Screen Printing / Embroidery:</strong> 3 to 5 business days (Custom t-shirts, hoodies, uniforms).</li>
          <li><strong>Large Format &amp; Signage:</strong> 2 to 3 business days (Roll-up standees, banners, tent cards).</li>
          <li><strong>Bulk Corporate Hampers:</strong> 4 to 7 business days, or as agreed upon in writing.</li>
        </ul>
        <p className="mt-2.5 text-xs text-[#777168]">
          * Production begins only after final digital proof approval and payment confirmation.
        </p>
      </>
    ),
  },
  {
    icon: Truck,
    title: "2. Shipping Methods, Carriers & Rates",
    content: (
      <>
        <p>
          We partner with industry-leading logistics carriers to guarantee safe, tamper-evident transport across India:
        </p>
        <div className="grid sm:grid-cols-2 gap-3.5 mt-3">
          <div className="p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <span className="font-anton uppercase text-base text-[color:var(--cw-ink)] block mb-1">
              Bengaluru Same-Day Express
            </span>
            <p className="text-xs text-[#4A4843]">
              Available for eligible products ordered before 1:00 PM to Bengaluru pincodes (560xxx). Hand-delivered via dedicated dispatch.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <span className="font-anton uppercase text-base text-[color:var(--cw-ink)] block mb-1">
              Metro Air Express (1–2 Days)
            </span>
            <p className="text-xs text-[#4A4843]">
              Fast-track air shipping to Mumbai, Delhi NCR, Hyderabad, Chennai, Kolkata, and major tier-1 business hubs via Blue Dart &amp; DTDC.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <span className="font-anton uppercase text-base text-[color:var(--cw-ink)] block mb-1">
              Pan-India Standard (3–5 Days)
            </span>
            <p className="text-xs text-[#4A4843]">
              Reliable surface &amp; air coverage reaching 19,000+ Indian pincodes with full tracking.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <span className="font-anton uppercase text-base text-[color:var(--cw-ink)] block mb-1">
              Zero Shipping Over ₹999
            </span>
            <p className="text-xs text-[#4A4843]">
              All retail and corporate cart totals exceeding ₹999 qualify for free standard door-to-door delivery.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    icon: PackageSearch,
    title: "3. Live Tracking & Dispatch Notifications",
    content: (
      <>
        <p>
          As soon as your parcel is sealed and picked up by our logistics partners, an automated notification containing your <strong>Airway Bill (AWB) number and direct tracking link</strong> is dispatched via WhatsApp and Email.
        </p>
        <p className="mt-2.5">
          You can track your package milestone-by-milestone directly from your account dashboard or carrier portal.
        </p>
      </>
    ),
  },
  {
    icon: MapPin,
    title: "4. Shipping Address Accuracy",
    content: (
      <>
        <p>
          Please ensure your recipient contact number and delivery address (including building name, floor, and 6-digit postal code) are 100% accurate. CustomWorks cannot be held responsible for carrier re-attempts or delays caused by unreachable phone numbers or incorrect addresses.
        </p>
      </>
    ),
  },
  {
    icon: AlertTriangle,
    title: "5. Transit Damage or Lost Packages",
    content: (
      <>
        <p>
          All parcels are insured against transit loss. In the rare event that a package arrives tampered with or physically damaged, <strong>please do not accept the package</strong> or document the condition with photos immediately and contact our studio team within 48 hours for immediate replacement.
        </p>
      </>
    ),
  },
];

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping & Fulfilment Policy"
      subtitle="Detailed production turnaround schedules, carrier logistics partners, express speeds, and tracking information."
      lastUpdated="October 2026"
      currentPath="/shipping-policy"
    >
      <div className="space-y-5">
        {sections.map(({ icon: Icon, title, content }) => (
          <article
            key={title}
            className="p-6 sm:p-8 rounded-3xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] shadow-[0_2px_12px_rgba(23,23,21,0.03)]"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] flex items-center justify-center shrink-0 mt-0.5 text-[color:var(--cw-ink)]">
                <Icon size={18} className="stroke-[2.2]" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-anton uppercase tracking-wide text-xl sm:text-2xl text-[color:var(--cw-ink)] mb-3">
                  {title}
                </h2>
                <div className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                  {content}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </PolicyLayout>
  );
}
