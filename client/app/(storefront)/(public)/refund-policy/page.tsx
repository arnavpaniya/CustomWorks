import type { Metadata } from "next";
import {
  RotateCcw,
  PackageX,
  MessageCircle,
  Clock,
  RefreshCw,
  XCircle,
  Phone,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import PolicyLayout from "@/components/legal/PolicyLayout";
import { CONTACT_EMAIL } from "@/config/contact";

export const metadata: Metadata = {
  alternates: { canonical: "/refund-policy" },
  title: "Return & Replacement Policy | CustomWorks",
  description:
    "CustomWorks return, refund, remake, and defect replacement policies for customized merchandise orders.",
};

const sections = [
  {
    icon: PackageX,
    title: "1. Custom-Made Orders & No Returns Policy",
    content: (
      <>
        <p>
          At CustomWorks, every piece of merchandise is custom-manufactured to your exact specifications, quantities, and branding. Because these items cannot be restocked or resold, <strong>we do not accept returns or issue refunds for completed orders</strong>.
        </p>
        <p className="mt-2.5 font-bold text-[color:var(--cw-ink)]">This policy covers scenarios including, but not limited to:</p>
        <ul className="list-disc list-inside space-y-1.5 mt-2">
          <li>Change of mind, change in business plans, or canceled corporate events.</li>
          <li>Customer selecting incorrect garment sizes, colors, or paper GSM at checkout.</li>
          <li>Design layouts, spelling typos, or artwork mistakes that match the proof approved by the customer.</li>
        </ul>
      </>
    ),
  },
  {
    icon: RefreshCw,
    title: "2. 100% Free Remake & Replacement Guarantee",
    content: (
      <>
        <p>
          We take immense pride in our studio standards and craftsmanship. If your delivered order contains a <strong>manufacturing defect, printing error, or deviation from the approved digital proof</strong>, we will remake and reship the affected items <strong>100% free of charge</strong>.
        </p>
        <div className="mt-3 p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] flex items-start gap-2.5">
          <ShieldCheck size={18} className="text-[color:var(--cw-ink)] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-[13px] text-[#4A4843]">
            <strong>Studio Quality Verification:</strong> All remake requests are inspected against our internal production logs and approved design files to confirm the manufacturing discrepancy.
          </p>
        </div>
      </>
    ),
  },
  {
    icon: Clock,
    title: "3. How to Submit a Replacement Claim",
    content: (
      <>
        <p>If you notice any defect or physical transit damage, follow these simple steps:</p>
        <ol className="list-decimal list-inside space-y-2 mt-2.5 font-medium">
          <li>
            <strong>Notify within 48 hours:</strong> Contact our team within 48 hours of parcel delivery.
          </li>
          <li>
            <strong>Provide photographic evidence:</strong> Share clear photos or unboxing videos showing the defect alongside the packing slip.
          </li>
          <li>
            <strong>Submit via WhatsApp or Email:</strong> Send your order ID and media to{" "}
            <a href="https://wa.me/919632022529" target="_blank" rel="noopener noreferrer" className="font-bold underline text-[color:var(--cw-ink)]">
              +91 9632022529
            </a>{" "}
            or{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold underline text-[color:var(--cw-ink)]">
              {CONTACT_EMAIL}
            </a>.
          </li>
        </ol>
        <p className="mt-3">
          Once verified, replacement production starts immediately with priority dispatch.
        </p>
      </>
    ),
  },
  {
    icon: XCircle,
    title: "4. Cancellation Window",
    content: (
      <>
        <p>
          Orders can only be cancelled before production has commenced. Because our automated prepress workflow initiates print plate calibration quickly, <strong>cancellation requests must be received within 2 hours of order placement</strong>.
        </p>
        <p className="mt-2.5">
          Once artwork has entered the print queue or materials have been cut, the order cannot be cancelled or modified.
        </p>
      </>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      title="Return & Replacement Policy"
      subtitle="Our commitment to custom craftsmanship, zero-defect reprints, and transparent cancellation guidelines."
      lastUpdated="October 2026"
      currentPath="/refund-policy"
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
