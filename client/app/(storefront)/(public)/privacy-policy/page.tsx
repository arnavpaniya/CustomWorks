import type { Metadata } from "next";
import {
  Shield,
  Lock,
  Eye,
  Cookie,
  UserCheck,
  Scale,
  Mail,
  Database,
  Users,
  AlertTriangle,
  FileText,
  Info,
} from "lucide-react";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { CONTACT_EMAIL } from "@/config/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy-policy" },
  title: "Privacy Policy | CustomWorks",
  description:
    "Learn how CustomWorks collects, uses, and safeguards your personal data, artwork, and payment security.",
};

const sections = [
  {
    icon: Info,
    title: "1. Introduction",
    content: (
      <>
        <p>
          We respect your privacy and are committed to safeguarding your personal information. This Privacy Policy explains how we collect, use, process, and protect your data when you interact with our website <strong>customworks.in</strong> (the &ldquo;Platform&rdquo;).
        </p>
        <p className="mt-2.5">
          By accessing or using our Platform, you acknowledge that you have read and agreed to the practices outlined in this policy. If you have any inquiries, you can reach our compliance team directly at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline text-[color:var(--cw-ink)] hover:text-[#777168]">
            {CONTACT_EMAIL}
          </a>.
        </p>
      </>
    ),
  },
  {
    icon: UserCheck,
    title: "2. Information Collection",
    content: (
      <>
        <p className="font-bold text-[color:var(--cw-ink)] mb-1">2.1 Personal Information</p>
        <p>When you place an order, request a corporate quote, or register an account, we may collect:</p>
        <ul className="list-disc list-inside space-y-1.5 mt-2">
          <li><strong>Identity Data:</strong> Full name, company name, GSTIN (for corporate tax invoicing).</li>
          <li><strong>Contact Details:</strong> Verified email address, phone number, and delivery street address.</li>
          <li><strong>Artwork &amp; Design Assets:</strong> Uploaded vectors, logos, and custom layout specifications.</li>
          <li><strong>Transaction History:</strong> Order IDs, quantities, invoices, and communication logs.</li>
        </ul>

        <p className="font-bold text-[color:var(--cw-ink)] mt-4 mb-1">2.2 Non-Personal Usage Data</p>
        <p>We automatically log device identifiers, browser types, referral URLs, and interaction patterns to improve platform speed, responsive formatting, and user experience.</p>
      </>
    ),
  },
  {
    icon: Eye,
    title: "3. How We Use Your Data",
    content: (
      <>
        <ul className="list-disc list-inside space-y-1.5">
          <li><strong>Order Fulfilment:</strong> Calibrating print machinery, packaging, and dispatching your merchandise.</li>
          <li><strong>Customer Communication:</strong> Dispatch updates, digital artwork proofs, and billing confirmations.</li>
          <li><strong>Service Improvement:</strong> Analysing catalogue navigation and streamlining customization wizards.</li>
          <li><strong>Security &amp; Fraud Prevention:</strong> Validating transaction integrity via secure payment gateways.</li>
        </ul>
      </>
    ),
  },
  {
    icon: Lock,
    title: "4. Payment Security & Processing",
    content: (
      <>
        <p>
          All electronic transactions are processed through <strong>Razorpay</strong>, an authorized, PCI-DSS Level 1 compliant payment gateway. <strong>CustomWorks never stores or logs your raw debit/credit card numbers or CVVs</strong> on our servers.
        </p>
        <p className="mt-2.5">
          Card details, UPI handles, and banking credentials are encrypted end-to-end using industry-standard TLS/SSL protocols.
        </p>
      </>
    ),
  },
  {
    icon: Users,
    title: "5. Information Sharing & Third Parties",
    content: (
      <>
        <p>We do not sell, rent, or trade your personal data. We only share necessary details with trusted fulfilment partners under strict confidentiality agreements:</p>
        <ul className="list-disc list-inside space-y-1.5 mt-2">
          <li><strong>Courier &amp; Logistics Partners:</strong> (India Post, Blue Dart, DTDC) to deliver your parcels.</li>
          <li><strong>Payment Processors:</strong> (Razorpay) to authorize and complete transactions.</li>
          <li><strong>Legal Authorities:</strong> Only when compelled by valid legal processes under Indian jurisdiction.</li>
        </ul>
      </>
    ),
  },
  {
    icon: Cookie,
    title: "6. Cookies & Storage Technology",
    content: (
      <>
        <p>
          We use functional cookies and browser storage (such as localStorage) solely to remember your active shopping cart items, saved design drafts, and authentication sessions. You can configure your browser to block cookies, though certain shopping features may be affected.
        </p>
      </>
    ),
  },
  {
    icon: Database,
    title: "7. Data Retention & Safeguards",
    content: (
      <>
        <p>
          We retain account and transaction records for as long as necessary to fulfill legal, tax, and warranty obligations. All databases are protected by multi-factor authentication, enterprise firewalls, and regular security audits.
        </p>
      </>
    ),
  },
  {
    icon: Scale,
    title: "8. Your Privacy Rights",
    content: (
      <>
        <p>You have the right to:</p>
        <ul className="list-disc list-inside space-y-1.5 mt-2">
          <li>Request access to the personal data we hold about you.</li>
          <li>Request correction of inaccurate or outdated contact information.</li>
          <li>Request the deletion of your account and associated design uploads, subject to mandatory tax retention laws.</li>
        </ul>
        <p className="mt-3">
          To exercise any of these rights, contact our privacy officer at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline text-[color:var(--cw-ink)]">
            {CONTACT_EMAIL}
          </a>.
        </p>
      </>
    ),
  },
  {
    icon: AlertTriangle,
    title: "9. Policy Updates",
    content: (
      <>
        <p>
          We may update this Privacy Policy from time to time to reflect operational, technological, or regulatory developments. Any revisions will be published on this page with an updated revision date.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle="How CustomWorks collects, utilizes, and protects your personal data, custom artwork, and transaction credentials."
      lastUpdated="October 2026"
      currentPath="/privacy-policy"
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
