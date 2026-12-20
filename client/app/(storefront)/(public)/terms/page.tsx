import type { Metadata } from "next";
import {
  FileText,
  UserCheck,
  Palette,
  CreditCard,
  Copyright,
  Truck,
  Shield,
  Scale,
  Bell,
  Mail,
} from "lucide-react";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { CONTACT_EMAIL } from "@/config/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Service | CustomWorks",
  description:
    "Terms and conditions governing the use of CustomWorks custom merchandise products and services.",
};

const sections = [
  {
    icon: FileText,
    title: "1. Acceptance of Terms",
    content: (
      <>
        <p>
          By accessing and using <strong>customworks.in</strong> (the &ldquo;Platform&rdquo;), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please discontinue use of the Platform immediately.
        </p>
        <p className="mt-2.5">
          These terms apply to all users, including browsers, customers, corporate teams, and content contributors.
        </p>
      </>
    ),
  },
  {
    icon: UserCheck,
    title: "2. Account Registration & User Responsibility",
    content: (
      <>
        <ul className="list-disc list-inside space-y-1.5">
          <li>Users must provide <strong>accurate and complete information</strong> during registration.</li>
          <li>You are responsible for maintaining the <strong>confidentiality of your account credentials</strong>.</li>
          <li>One account per individual or registered business entity. Duplicate accounts may be suspended.</li>
          <li>CustomWorks reserves the right to <strong>suspend or terminate</strong> accounts that violate these terms or engage in fraudulent activity.</li>
          <li>You must be at least <strong>18 years of age</strong> to create an account and place orders on the Platform.</li>
        </ul>
      </>
    ),
  },
  {
    icon: Palette,
    title: "3. Products, Specifications & Customization",
    content: (
      <>
        <ul className="list-disc list-inside space-y-1.5">
          <li>Product images are representative mockups; slight variations in color tone and texture may occur due to device display calibration and physical print substrates.</li>
          <li>You are solely responsible for ensuring that <strong>all uploaded artwork, logos, and graphics</strong> comply with copyright and trademark laws.</li>
          <li>CustomWorks reserves the right to reject any custom order containing <strong>offensive, defamatory, infringing, or illegal material</strong>.</li>
          <li>Production proofs approved by the customer (digitally or via communication channels) serve as the authoritative standard for manufacturing.</li>
        </ul>
      </>
    ),
  },
  {
    icon: CreditCard,
    title: "4. Pricing & Payment Terms",
    content: (
      <>
        <ul className="list-disc list-inside space-y-1.5">
          <li>All prices are displayed in <strong>Indian Rupees (INR)</strong> and are subject to applicable GST taxes.</li>
          <li>Payment must be completed in full at checkout via our authorized payment partner (Razorpay).</li>
          <li>We accept UPI, major credit/debit cards, and Net Banking. Cash on Delivery (COD) is not supported for custom-manufactured merchandise.</li>
          <li>CustomWorks reserves the right to adjust catalogue pricing without prior notice; however, confirmed orders will always be honoured at the checkout rate.</li>
        </ul>
      </>
    ),
  },
  {
    icon: Copyright,
    title: "5. Intellectual Property Rights",
    content: (
      <>
        <p>
          You retain full ownership of any original artwork, logos, and branding you upload. By submitting content, you grant CustomWorks a limited, non-exclusive license to use the files solely for manufacturing, packaging, and fulfilling your order.
        </p>
        <p className="mt-2.5">
          All platform content, graphics, layouts, UI components, code, and trademarks appearing on <strong>customworks.in</strong> are the exclusive intellectual property of CustomWorks.
        </p>
      </>
    ),
  },
  {
    icon: Truck,
    title: "6. Shipping & Fulfilment Timelines",
    content: (
      <>
        <p>
          Standard merchandise production turnaround is <strong>2 to 4 business days</strong>, followed by transit time via verified courier partners (Blue Dart, DTDC, India Post). Same-Day delivery is available exclusively in Bengaluru for eligible configurations.
        </p>
        <p className="mt-2.5">
          Delivery timelines are estimates. CustomWorks is not liable for carrier delays arising from extreme weather, natural events, transit blockades, or incomplete customer shipping addresses.
        </p>
      </>
    ),
  },
  {
    icon: Shield,
    title: "7. Returns, Replacements & Cancellations",
    content: (
      <>
        <p>
          Because every product is manufactured to order, <strong>orders cannot be cancelled or returned once production has commenced</strong>.
        </p>
        <p className="mt-2.5">
          In the event of verified manufacturing defects, print misalignments, or transit damage, CustomWorks provides a <strong>100% free reprint replacement</strong> upon submission of photographic evidence within 48 hours of delivery.
        </p>
      </>
    ),
  },
  {
    icon: Scale,
    title: "8. Limitation of Liability",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable Indian law, CustomWorks shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our services or products.
        </p>
        <p className="mt-2.5">
          Our total cumulative liability for any claim arising out of an order is strictly limited to the purchase amount paid for the affected item.
        </p>
      </>
    ),
  },
  {
    icon: Bell,
    title: "9. Modifications to Platform & Terms",
    content: (
      <>
        <p>
          We reserve the right to update, modify, or replace any part of these Terms of Service at our sole discretion. Any revisions will be published with an updated effective date. Continued use of the platform after changes indicates acceptance of the updated terms.
        </p>
      </>
    ),
  },
  {
    icon: Mail,
    title: "10. Governing Law & Dispute Resolution",
    content: (
      <>
        <p>
          These Terms of Service are governed by and construed in accordance with the laws of <strong>India</strong>. Any disputes arising in connection with these terms shall be subject to the exclusive jurisdiction of the competent courts in <strong>Bengaluru, Karnataka</strong>.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <PolicyLayout
      title="Terms of Service"
      subtitle="The contractual guidelines, rights, and responsibilities governing orders, customization, and platform usage at CustomWorks."
      lastUpdated="October 2026"
      currentPath="/terms"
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
