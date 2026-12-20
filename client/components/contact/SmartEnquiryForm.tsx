"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  RefreshCw,
  MessageCircle,
} from "lucide-react";
import { CONTACT_CONFIG } from "@/config/contact";
import { useSiteContent } from "@/lib/site-content";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type EnquiryType =
  | "General Enquiry"
  | "Custom Printing"
  | "Corporate & Bulk Orders"
  | "Existing Order"
  | "Other";

const ENQUIRY_TYPES: { key: EnquiryType; label: string; desc: string }[] = [
  { key: "Custom Printing", label: "Custom Print", desc: "Bespoke print run, small batch or custom specs" },
  { key: "Corporate & Bulk Orders", label: "Corporate & Bulk", desc: "Volume team merchandise, swag or packaging" },
  { key: "General Enquiry", label: "General Studio Inquiry", desc: "General questions, advice or studio consultation" },
  { key: "Existing Order", label: "Existing Order", desc: "Order status, revision or shipment tracking" },
  { key: "Other", label: "Other Project", desc: "Collaborations, press or special production" },
];

const PRODUCT_CATEGORIES = [
  "Apparel & Uniforms (T-Shirts, Hoodies, Polos)",
  "Business & Visiting Cards (Speciality Finishes)",
  "Die-Cut Stickers, Labels & Decals",
  "Drinkware, Insulated Bottles & Tumblers",
  "Office & Kraft Stationery (Notebooks, Planners)",
  "Custom Packaging, Mailer Boxes & Kits",
  "Other / Mixed Print Requirement",
];

const BUDGET_TIERS = [
  "Under ₹5,000",
  "₹5,000 – ₹20,000",
  "₹20,000 – ₹50,000",
  "₹50,000 – ₹1,50,000",
  "₹1,50,000+",
  "Flexible / Need Studio Estimate",
];

type SmartEnquiryFormProps = {
  initialEnquiryType?: EnquiryType;
  initialProductRequirement?: string;
  includeCorporateFields?: boolean;
};

export default function SmartEnquiryForm({
  initialEnquiryType = "Custom Printing",
  initialProductRequirement,
  includeCorporateFields = false,
}: SmartEnquiryFormProps) {
  const { content } = useSiteContent();

  // Core Fields
  const [fullName, setFullName] = useState("");
  const [website, setWebsite] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [artworkStatus, setArtworkStatus] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(initialEnquiryType);
  const [message, setMessage] = useState("");

  // Conditional Project Scope Fields
  const [productRequirement, setProductRequirement] = useState(initialProductRequirement || (includeCorporateFields ? PRODUCT_CATEGORIES[6] : PRODUCT_CATEGORIES[0]));
  const [quantity, setQuantity] = useState(includeCorporateFields ? "" : "50");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [budgetRange, setBudgetRange] = useState(includeCorporateFields ? "" : BUDGET_TIERS[1]);

  // Conditional Existing Order Field
  const [orderNumber, setOrderNumber] = useState("");

  // WhatsApp and Lifecycle States
  const [autoOpenWhatsApp, setAutoOpenWhatsApp] = useState(true);
  const [submittedBriefData, setSubmittedBriefData] = useState<{
    fullName: string;
    email: string;
    phone: string;
    enquiryType: EnquiryType;
    message: string;
    companyName?: string;
    artworkStatus?: string;
    productRequirement?: string;
    quantity?: string;
    deliveryDate?: string;
    budgetRange?: string;
    orderNumber?: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const buildWhatsAppUrl = (data: {
    fullName: string;
    email: string;
    phone?: string;
    enquiryType: string;
    message: string;
    companyName?: string;
    artworkStatus?: string;
    productRequirement?: string;
    quantity?: string | number;
    deliveryDate?: string;
    budgetRange?: string;
    orderNumber?: string;
  }) => {
    const rawPhone = content?.contact?.whatsapp || CONTACT_CONFIG.direct.whatsappNumber || "919632022529";
    const cleanStudioPhone = rawPhone.replace(/\D/g, "") || "919632022529";

    const lines: (string | null)[] = [
      "📋 *NEW STUDIO COMMISSION BRIEF — CUSTOMWORKS*",
      "━━━━━━━━━━━━━━━━━━━━━━━━━",
      `👤 *Client Name:* ${data.fullName.trim()}`,
      data.phone?.trim() ? `📱 *Phone:* ${data.phone.trim()}` : null,
      data.email?.trim() ? `📧 *Email:* ${data.email.trim()}` : null,
      `🏷️ *Enquiry Type:* ${data.enquiryType}`,
      data.companyName?.trim() ? `🏢 *Company / Org:* ${data.companyName.trim()}` : null,
      data.orderNumber?.trim() ? `🔖 *Order Reference:* ${data.orderNumber.trim()}` : null,
      data.productRequirement ? `📦 *Product Requirement:* ${data.productRequirement}` : null,
      data.quantity && Number(data.quantity) > 0 ? `🔢 *Estimated Quantity:* ${data.quantity} units` : null,
      data.budgetRange ? `💰 *Budget Range:* ${data.budgetRange}` : null,
      data.deliveryDate ? `📅 *Target Delivery:* ${data.deliveryDate}` : null,
      data.artworkStatus ? `🎨 *Artwork Status:* ${data.artworkStatus}` : null,
      "",
      "📝 *Project Brief & Specifications:*",
      data.message.trim(),
      "━━━━━━━━━━━━━━━━━━━━━━━━━",
      "_Sent via CustomWorks Studio Commission Desk_",
    ];

    const messageText = lines.filter((l): l is string => l !== null).join("\n");
    return `https://wa.me/${cleanStudioPhone}?text=${encodeURIComponent(messageText)}`;
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    const name = fullName.trim();
    if (!name || name.length < 2) {
      errs.fullName = "Please enter your name (min 2 characters).";
    }

    const em = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!em) {
      errs.email = "Email address is required.";
    } else if (!emailRegex.test(em)) {
      errs.email = "Please enter a valid email address.";
    }

    const ph = phone.trim().replace(/\D/g, "");
    if (ph.length > 0) {
      const clean10 = ph.length === 12 && ph.startsWith("91") ? ph.slice(2) : ph;
      if (clean10.length !== 10) {
        errs.phone = "Phone must be a valid 10-digit number.";
      }
    }

    const msg = message.trim();
    if (!msg || msg.length < 8) {
      errs.message = "Please write a short brief of your project (min 8 characters).";
    }

    if (enquiryType === "Existing Order" && !orderNumber.trim()) {
      errs.orderNumber = "Please enter your order reference or invoice number.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      toast.error("Please fill in the required project fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL ||
        (typeof window !== "undefined" && window.location.hostname === "localhost"
          ? "http://localhost:4000/api"
          : "https://customworks-kmr1.onrender.com/api");

      const isCustomOrBulk =
        enquiryType === "Custom Printing" || enquiryType === "Corporate & Bulk Orders";

      const payload = {
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        _website: website,
        enquiryType,
        message: message.trim(),
        ...((companyName.trim() || artworkStatus) && includeCorporateFields
          ? {
              additionalNotes: [
                companyName.trim() ? `Company / organisation: ${companyName.trim()}` : "",
                artworkStatus ? `Artwork and design: ${artworkStatus}` : "",
              ].filter(Boolean).join("\n"),
            }
          : {}),
        ...(isCustomOrBulk
          ? {
              productRequirement,
              ...(Number(quantity) > 0 ? { quantity: Number(quantity) } : {}),
              deliveryDate: deliveryDate || undefined,
              ...(budgetRange ? { budgetRange } : {}),
            }
          : {}),
        ...(enquiryType === "Existing Order"
          ? {
              orderNumber: orderNumber.trim(),
              productRequirement: `Order Inquiry: ${orderNumber.trim()}`,
            }
          : {}),
      };

      const res = await fetch(`${apiUrl}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to submit enquiry. Please try again.");
      }

      const briefSnapshot = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        enquiryType,
        message: message.trim(),
        companyName: companyName.trim(),
        artworkStatus,
        productRequirement,
        quantity,
        deliveryDate,
        budgetRange,
        orderNumber: orderNumber.trim(),
      };

      setSubmittedBriefData(briefSnapshot);
      setSubmitSuccess(true);
      toast.success("Commission brief logged with the studio!");

      // If requested, open WhatsApp with the fully formatted brief
      if (autoOpenWhatsApp) {
        try {
          const waUrl = buildWhatsAppUrl(briefSnapshot);
          window.open(waUrl, "_blank", "noopener,noreferrer");
        } catch {
          // Popup blocker fallback
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDirectWhatsApp = () => {
    if (!validate()) {
      toast.error("Please fill in the required fields before sending to WhatsApp.");
      return;
    }

    const briefSnapshot = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      enquiryType,
      message: message.trim(),
      companyName: companyName.trim(),
      artworkStatus,
      productRequirement,
      quantity,
      deliveryDate,
      budgetRange,
      orderNumber: orderNumber.trim(),
    };

    const waUrl = buildWhatsAppUrl(briefSnapshot);
    window.open(waUrl, "_blank", "noopener,noreferrer");
    toast.success("Opening WhatsApp with your full brief...");
  };

  const handleReset = () => {
    setSubmitSuccess(false);
    setSubmittedBriefData(null);
    setErrorMessage(null);
    setFullName("");
    setCompanyName("");
    setArtworkStatus("");
    setEmail("");
    setPhone("");
    setEnquiryType(initialEnquiryType);
    setMessage("");
    setOrderNumber("");
    setProductRequirement(initialProductRequirement || (includeCorporateFields ? PRODUCT_CATEGORIES[6] : PRODUCT_CATEGORIES[0]));
    setQuantity(includeCorporateFields ? "" : "50");
    setDeliveryDate("");
    setBudgetRange(includeCorporateFields ? "" : BUDGET_TIERS[1]);
    setErrors({});
  };

  const isCustomOrBulk =
    enquiryType === "Custom Printing" || enquiryType === "Corporate & Bulk Orders";

  return (
    <div className="w-full">
      {/* ─────────────────────────────────────────────────────────────
          SUCCESS CONFIRMATION: STUDIO COMMISSION DOCKET ACKNOWLEDGEMENT
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="p-8 sm:p-12 border-2 border-[color:var(--cw-ink)] bg-[color:var(--cw-paper2)] relative"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[color:var(--cw-lime)] border border-[color:var(--cw-ink)]" />
              <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                DOCKET LOGGED // ACKNOWLEDGED
              </span>
            </div>

            <h3 className="font-anton uppercase text-3xl sm:text-4xl text-[color:var(--cw-ink)] leading-[0.95] mb-4">
              Your brief has been delivered to the studio.
            </h3>

            <div className="space-y-2 text-sm font-dm-sans text-[color:var(--cw-ink)]/80 max-w-xl leading-relaxed mb-6">
              <p>
                Thank you, <strong className="text-[color:var(--cw-ink)]">{fullName}</strong>. Our print and
                production team reviews incoming briefs as they arrive.
              </p>
              <p>
                We have recorded your email as{" "}
                <strong className="text-[color:var(--cw-ink)] underline decoration-[color:var(--cw-lime)] decoration-2">
                  {email}
                </strong>
                . You will receive an initial response and production advice promptly.
              </p>
            </div>

            {/* Direct Studio WhatsApp Dispatch Hero */}
            <div className="p-5 sm:p-6 bg-white border-2 border-[color:var(--cw-ink)] shadow-[3px_3px_0px_#171715] mb-8">
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-5 h-5 text-[#25D366] fill-[#25D366]" />
                <span className="font-mono text-xs uppercase tracking-wider font-bold text-[color:var(--cw-ink)]">
                  Instant WhatsApp Dispatch Prepared
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[color:var(--cw-ink)]/80 font-dm-sans mb-4 leading-relaxed">
                We have compiled your full requirements, quantity, budget, and project notes into a single pre-formatted message ready to send to our studio team on WhatsApp (+91 96320 22529).
              </p>
              <a
                href={submittedBriefData ? buildWhatsAppUrl(submittedBriefData) : CONTACT_CONFIG.direct.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-dm-sans font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-none border-2 border-[color:var(--cw-ink)] transition-transform active:scale-95 shadow-[3px_3px_0px_#171715]"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Open / Send Full Brief in WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[color:var(--cw-ink)]/20">
              <button
                type="button"
                onClick={handleReset}
                className="font-dm-sans font-bold text-xs uppercase tracking-wider text-[color:var(--cw-ink)] hover:underline underline-offset-4 py-3 px-2"
              >
                Submit another project brief →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          EDITORIAL COMMISSIONING FORM
      ────────────────────────────────────────────────────────────── */}
      {!submitSuccess && (
        <form onSubmit={handleSubmit} noValidate className="space-y-7 sm:space-y-10">
          <label aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden" tabIndex={-1}>
            Leave this field empty
            <input type="text" name="website" autoComplete="off" tabIndex={-1} value={website} onChange={(event) => setWebsite(event.target.value)} />
          </label>
          {/* Recoverable Error Banner */}
          {errorMessage && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border-l-4 border-red-600 text-red-950 text-xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold uppercase tracking-wider">Submission Notice</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              STAGE 01 // PURPOSE & REASON
          ══════════════════════════════════════════════════════════ */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-baseline justify-between border-b border-[color:var(--cw-ink)] pb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                01 // PROJECT TYPE
              </span>
              <span className="text-[11px] font-mono text-[color:var(--cw-ink)]/60">Select One</span>
            </div>

            {/* Mobile Dropdown Selection */}
            <div className="sm:hidden relative">
              <label htmlFor="mobile-project-type" className="sr-only">Project Type</label>
              <select
                id="mobile-project-type"
                value={enquiryType}
                onChange={(e) => {
                  setEnquiryType(e.target.value as EnquiryType);
                  setErrors((prev) => ({ ...prev, orderNumber: "" }));
                }}
                className="w-full h-12 px-3.5 pr-10 border-2 border-[color:var(--cw-ink)] bg-[color:var(--cw-paper2)] font-dm-sans font-bold text-sm text-[color:var(--cw-ink)] rounded-none focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-lime)] shadow-[3px_3px_0px_#171715] appearance-none cursor-pointer"
              >
                {ENQUIRY_TYPES.map((type) => (
                  <option key={type.key} value={type.key} className="bg-[color:var(--cw-paper2)] text-[color:var(--cw-ink)] py-2 font-dm-sans">
                    {type.label} — {type.desc}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[color:var(--cw-ink)]">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>

            {/* Desktop & Tablet Grid Selection */}
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {ENQUIRY_TYPES.map((type) => {
                const isSelected = enquiryType === type.key;
                return (
                  <button
                    key={type.key}
                    type="button"
                    onClick={() => {
                      setEnquiryType(type.key);
                      setErrors((prev) => ({ ...prev, orderNumber: "" }));
                    }}
                    className={cn(
                      "min-h-16 p-3 text-left border transition-all cursor-pointer select-none rounded-none",
                      isSelected
                        ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper2)] border-[color:var(--cw-ink)] shadow-[3px_3px_0px_#C9FF00]"
                        : "bg-[color:var(--cw-paper2)]/50 hover:bg-[color:var(--cw-paper2)] text-[color:var(--cw-ink)] border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]"
                    )}
                  >
                    <div className="font-dm-sans font-bold text-sm sm:text-xs tracking-tight">
                      {type.label}
                    </div>
                    <div
                      className={cn(
                        "text-xs sm:text-[10px] font-dm-sans leading-tight mt-1",
                        isSelected ? "text-[color:var(--cw-paper2)]/70" : "text-[color:var(--cw-ink)]/60"
                      )}
                    >
                      {type.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              STAGE 02 // SENDER INFORMATION
          ══════════════════════════════════════════════════════════ */}
          <div className="space-y-4 sm:space-y-6">
            <div className="border-b border-[color:var(--cw-ink)] pb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                02 // SENDER CONTACT
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Full Name */}
              <div className="space-y-1">
                <label
                  htmlFor="contact-full-name"
                  className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                >
                  Full Name <span className="text-[color:var(--cw-ink)] font-bold">*</span>
                </label>
                <input
                  id="contact-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                  }}
                  placeholder="e.g. Rohit Sharma"
                  className={cn(
                    "w-full h-12 px-0 py-2 border-b-2 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none",
                    errors.fullName ? "border-red-500" : "border-[color:var(--cw-ink)]/30"
                  )}
                />
                {errors.fullName && (
                  <p className="text-[11px] font-mono text-red-600 mt-1">{errors.fullName}</p>
                )}
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                >
                  Email Address <span className="text-[color:var(--cw-ink)] font-bold">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  placeholder="e.g. hello@yourbrand.com"
                  className={cn(
                    "w-full h-12 px-0 py-2 border-b-2 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none",
                    errors.email ? "border-red-500" : "border-[color:var(--cw-ink)]/30"
                  )}
                />
                {errors.email && (
                  <p className="text-[11px] font-mono text-red-600 mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            {includeCorporateFields && (
              <div className="space-y-1.5 max-w-md">
                <label htmlFor="contact-company" className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]">
                  Company / Organisation <span className="text-[color:var(--cw-ink)]/50 normal-case">(optional)</span>
                </label>
                <input
                  id="contact-company"
                  type="text"
                  autoComplete="organization"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Your organisation"
                  className="w-full h-12 px-0 py-2 border-b-2 border-[color:var(--cw-ink)]/30 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none"
                />
              </div>
            )}

            {/* Phone Number */}
            <div className="space-y-1.5 max-w-md">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="contact-phone"
                  className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                >
                  Phone / WhatsApp
                </label>
                <span className="text-[10px] font-mono uppercase text-[color:var(--cw-ink)]/50">
                  Optional (for WhatsApp dispatch)
                </span>
              </div>
              <input
                id="contact-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                }}
                placeholder="e.g. +91 98765 43210"
                className={cn(
                  "w-full h-12 px-0 py-2 border-b-2 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none",
                  errors.phone ? "border-red-500" : "border-[color:var(--cw-ink)]/30"
                )}
              />
              {errors.phone && (
                <p className="text-[11px] font-mono text-red-600 mt-1">{errors.phone}</p>
              )}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              STAGE 03 // CONDITIONAL SPECIFICATIONS (PRINT & BULK)
          ══════════════════════════════════════════════════════════ */}
          <AnimatePresence>
            {isCustomOrBulk && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="space-y-4 sm:space-y-6 overflow-hidden"
              >
                <div className="border-b border-[color:var(--cw-ink)] pb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                    03 // PRODUCTION SPECIFICATIONS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Category */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-category"
                      className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                    >
                      Product Class
                    </label>
                    <select
                      id="contact-category"
                      value={productRequirement}
                      onChange={(e) => setProductRequirement(e.target.value)}
                      className="w-full h-12 px-2 py-2 border-b-2 border-[color:var(--cw-ink)]/30 focus:border-[color:var(--cw-ink)] bg-transparent font-dm-sans text-sm text-[color:var(--cw-ink)] focus:outline-none rounded-none cursor-pointer"
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-quantity"
                      className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                    >
                      Approximate Pieces / Volume
                    </label>
                    <input
                      id="contact-quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder={includeCorporateFields ? "If known" : "50"}
                      className="w-full h-12 px-0 py-2 border-b-2 border-[color:var(--cw-ink)]/30 focus:border-[color:var(--cw-ink)] bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] focus:outline-none rounded-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Required delivery date */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-delivery-date"
                      className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                    >
                      {includeCorporateFields ? "Preferred Delivery Date (Optional)" : "Target Completion Date (Optional)"}
                    </label>
                    <input
                      id="contact-delivery-date"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full h-12 px-0 py-2 border-b-2 border-[color:var(--cw-ink)]/30 focus:border-[color:var(--cw-ink)] bg-transparent font-dm-sans text-sm text-[color:var(--cw-ink)] focus:outline-none rounded-none"
                    />
                  </div>

                  {/* Estimated budget */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-budget"
                      className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                    >
                      Budget {includeCorporateFields ? "(Optional)" : "Allocation"}
                    </label>
                    <select
                      id="contact-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full h-12 px-2 py-2 border-b-2 border-[color:var(--cw-ink)]/30 focus:border-[color:var(--cw-ink)] bg-transparent font-dm-sans text-sm text-[color:var(--cw-ink)] focus:outline-none rounded-none cursor-pointer"
                    >
                      {includeCorporateFields && <option value="">Select if known</option>}
                      {BUDGET_TIERS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {includeCorporateFields && (
                  <div className="space-y-1.5 max-w-md">
                    <label htmlFor="contact-artwork-status" className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]">
                      Artwork / Design Help <span className="text-[color:var(--cw-ink)]/50 normal-case">(optional)</span>
                    </label>
                    <select
                      id="contact-artwork-status"
                      value={artworkStatus}
                      onChange={(e) => setArtworkStatus(e.target.value)}
                      className="w-full h-12 px-2 py-2 border-b-2 border-[color:var(--cw-ink)]/30 focus:border-[color:var(--cw-ink)] bg-transparent font-dm-sans text-sm text-[color:var(--cw-ink)] focus:outline-none rounded-none cursor-pointer"
                    >
                      <option value="">Choose if known</option>
                      <option value="I have artwork ready">I have artwork ready</option>
                      <option value="I would like design assistance">I would like design assistance</option>
                      <option value="I am still deciding">I am still deciding</option>
                    </select>
                  </div>
                )}

                {/* Editorial Artwork Note */}
                <div className="p-3.5 bg-[color:var(--cw-ink)]/5 border border-[color:var(--cw-ink)]/20 text-xs font-dm-sans text-[color:var(--cw-ink)]/80 leading-relaxed">
                  <span className="font-mono font-bold uppercase tracking-wider block mb-1">
                    [ ARTWORK & ASSET SPECIFICATIONS ]
                  </span>
                  State design requirements or dimensions in the brief below. Vector files
                  (.AI, .PDF, .EPS, .SVG, .PSD) can be sent directly via WhatsApp or email reply
                  upon receiving your docket confirmation.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════════════════════════════════════════════════════
              STAGE 03B // EXISTING ORDER IDENTIFIER
          ══════════════════════════════════════════════════════════ */}
          <AnimatePresence>
            {enquiryType === "Existing Order" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="space-y-3 sm:space-y-4 overflow-hidden"
              >
                <div className="border-b border-[color:var(--cw-ink)] pb-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                    03 // ORDER RECORD IDENTIFIER
                  </span>
                </div>

                <div className="space-y-1.5 max-w-md">
                  <label
                    htmlFor="contact-order-id"
                    className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
                  >
                    Order Reference / Invoice ID <span className="text-[color:var(--cw-ink)] font-bold">*</span>
                  </label>
                  <input
                    id="contact-order-id"
                    type="text"
                    required
                    value={orderNumber}
                    onChange={(e) => {
                      setOrderNumber(e.target.value);
                      if (errors.orderNumber) setErrors((prev) => ({ ...prev, orderNumber: "" }));
                    }}
                    placeholder="e.g. CW-1049 or receipt number"
                    className={cn(
                      "w-full h-12 px-0 py-2 border-b-2 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none",
                      errors.orderNumber ? "border-red-500" : "border-[color:var(--cw-ink)]/30"
                    )}
                  />
                  {errors.orderNumber && (
                    <p className="text-[11px] font-mono text-red-600 mt-1">{errors.orderNumber}</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ══════════════════════════════════════════════════════════
              STAGE 04 // PROJECT BRIEF & INSTRUCTIONS
          ══════════════════════════════════════════════════════════ */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-baseline justify-between border-b border-[color:var(--cw-ink)] pb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                {isCustomOrBulk || enquiryType === "Existing Order" ? "04" : "03"}{" // PROJECT BRIEF"}
              </span>
              <span className="text-[11px] font-mono text-[color:var(--cw-ink)]/60">Required</span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]"
              >
                Describe what you want to create or ask <span className="text-[color:var(--cw-ink)] font-bold">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: "" }));
                }}
                placeholder={
                  enquiryType === "Corporate & Bulk Orders"
                    ? includeCorporateFields
                    ? "Share the products you are considering, branding or personalisation needs, estimated quantity, and preferred timing..."
                    : "Tell us about your team size, materials, branding placements (embroidery, foil, screenprint), and packaging requirements..."
                    : enquiryType === "Existing Order"
                    ? "Explain what question or change you have regarding your order..."
                    : "Describe the product, dimensions, stock finishes, custom ideas or general studio questions..."
                }
                className={cn(
                  "w-full px-0 py-2.5 sm:py-3 border-b-2 bg-transparent font-dm-sans text-base text-[color:var(--cw-ink)] placeholder:text-[color:var(--cw-ink)]/30 focus:outline-none focus:border-[color:var(--cw-ink)] transition-colors rounded-none resize-y leading-relaxed min-h-32 sm:min-h-0",
                  errors.message ? "border-red-500" : "border-[color:var(--cw-ink)]/30"
                )}
              />
              {errors.message && (
                <p className="text-[11px] font-mono text-red-600 mt-1">{errors.message}</p>
              )}
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              ACTION: SUBMIT COMMISSION BRIEF
          ══════════════════════════════════════════════════════════ */}
          <div className="pt-1 sm:pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative inline-flex min-h-16 items-center justify-between w-full bg-[color:var(--cw-ink)] hover:bg-[color:var(--cw-lime)] text-[color:var(--cw-paper2)] hover:text-[color:var(--cw-ink)] font-anton uppercase text-xl sm:text-2xl px-5 sm:px-8 py-4 sm:py-5 transition-all duration-200 border-2 border-[color:var(--cw-ink)] shadow-[4px_4px_0px_#C9FF00] sm:shadow-[5px_5px_0px_#171715] hover:shadow-[5px_5px_0px_#171715] active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-60 disabled:pointer-events-none cursor-pointer rounded-none"
            >
              <span>
                {isSubmitting ? "TRANSMITTING BRIEF TO STUDIO..." : "SUBMIT COMMISSION BRIEF"}
              </span>

              {isSubmitting ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <ArrowRight className="w-6 h-6 stroke-[2.5] transition-transform group-hover:translate-x-1" />
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
