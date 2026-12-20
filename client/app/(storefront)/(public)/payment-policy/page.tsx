import type { Metadata } from "next";
import {
  CreditCard,
  ShieldCheck,
  ReceiptText,
  BadgeDollarSign,
  RotateCcw,
  AlertTriangle,
  Lock,
  Tag,
  Phone,
  CheckCircle2,
} from "lucide-react";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { CONTACT_EMAIL } from "@/config/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/payment-policy" },
  title: "Payment Policy | CustomWorks",
  description:
    "Learn about CustomWorks accepted payment modes, Razorpay security, GST invoicing, and transaction protections.",
};

const sections = [
  {
    icon: CreditCard,
    title: "1. Accepted Payment Methods",
    content: (
      <>
        <p>
          We support all major Indian electronic payment methods through our certified gateway partner, <strong>Razorpay</strong>:
        </p>
        <div className="grid sm:grid-cols-2 gap-3.5 mt-3">
          <div className="p-3.5 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <strong className="text-xs uppercase font-dm-sans tracking-wider text-[color:var(--cw-ink)] block mb-1">
              Unified Payments Interface (UPI)
            </strong>
            <p className="text-xs text-[#4A4843]">
              Google Pay, PhonePe, Paytm, BHIM, and all bank UPI apps with instant zero-fee confirmation.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <strong className="text-xs uppercase font-dm-sans tracking-wider text-[color:var(--cw-ink)] block mb-1">
              Credit &amp; Debit Cards
            </strong>
            <p className="text-xs text-[#4A4843]">
              Visa, MasterCard, RuPay, Maestro, and American Express issued by Indian and international banks.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <strong className="text-xs uppercase font-dm-sans tracking-wider text-[color:var(--cw-ink)] block mb-1">
              Net Banking
            </strong>
            <p className="text-xs text-[#4A4843]">
              Direct bank transfers supported for over 50+ Indian commercial and public sector banks.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
            <strong className="text-xs uppercase font-dm-sans tracking-wider text-[color:var(--cw-ink)] block mb-1">
              Corporate Invoicing (NEFT / RTGS)
            </strong>
            <p className="text-xs text-[#4A4843]">
              B2B bulk orders and annual enterprise contracts can be settled via company purchase orders and direct RTGS transfers.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "2. Payment Security & PCI-DSS Compliance",
    content: (
      <>
        <p>
          Your financial safety is our highest priority. All transaction traffic is processed through 256-bit encrypted SSL/TLS channels adhering to <strong>PCI-DSS Level 1 compliance</strong> (the highest standard in payment security).
        </p>
        <p className="mt-2.5">
          <strong>Zero Card Storage:</strong> CustomWorks never captures, views, or stores your card CVV, ATM pins, or net banking passwords. Every transaction is authenticated via 2-factor OTP authorization.
        </p>
      </>
    ),
  },
  {
    icon: ReceiptText,
    title: "3. GST Invoicing & Tax Compliance",
    content: (
      <>
        <p>
          All orders placed on CustomWorks are accompanied by an official <strong>GST Tax Invoice</strong> compliant with Indian tax regulations.
        </p>
        <ul className="list-disc list-inside space-y-1.5 mt-2.5">
          <li><strong>B2B Tax Credit:</strong> Businesses can input their legal company name and valid 15-character GSTIN during checkout to claim full Input Tax Credit (ITC).</li>
          <li><strong>Digital Invoices:</strong> Official PDF tax invoices are generated automatically and sent to your registered billing email as soon as payment is confirmed.</li>
        </ul>
      </>
    ),
  },
  {
    icon: BadgeDollarSign,
    title: "4. Transparent Pricing & Zero Hidden Charges",
    content: (
      <>
        <p>
          The total calculated price shown on the checkout screen is complete and final. We do not apply surprise convenience charges, platform fees, or hidden prepress surcharges.
        </p>
        <p className="mt-2.5">
          Standard applicable GST rates (12% or 18% depending on the specific product classification) are transparently itemized prior to payment.
        </p>
      </>
    ),
  },
  {
    icon: AlertTriangle,
    title: "5. Failed Payments & Resolution",
    content: (
      <>
        <p>
          If your account is debited but an order confirmation does not display immediately due to bank gateway drops, your bank will automatically reconcile and reverse the charge within <strong>3 to 5 business days</strong>.
        </p>
        <p className="mt-2.5">
          If you require immediate manual verification, simply contact our billing desk at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline text-[color:var(--cw-ink)]">
            {CONTACT_EMAIL}
          </a>{" "}
          with your bank reference or transaction UTR number.
        </p>
      </>
    ),
  },
];

export default function PaymentPolicyPage() {
  return (
    <PolicyLayout
      title="Payment Policy"
      subtitle="Accepted payment methods, Razorpay security protocols, GST invoice generation, and billing transparency."
      lastUpdated="October 2026"
      currentPath="/payment-policy"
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
