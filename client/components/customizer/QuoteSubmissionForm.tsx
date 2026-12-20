"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Upload,
  ShoppingCart,
  Bookmark,
  FileCheck,
  Sparkles,
  Info,
  Loader2,
  Trash2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { useDesignStore } from "@/store/design.store";
import { useCartStore } from "@/store/cart.store";
import { PRODUCTS_CATALOG, ProductCatalogItem } from "@/lib/products-catalog";
import { useSiteContent, getStoreProduct } from "@/lib/site-content";
import { toast } from "sonner";

interface Props {
  productId: string;
  productName: string;
  onClose: () => void;
}

export default function QuoteSubmissionForm({ productId, productName, onClose }: Props) {
  const { content } = useSiteContent();
  const whatsappNumber = content.contact?.whatsapp || "919632022529";
  const design = useDesignStore();
  const cart = useCartStore();

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [needDesignHelp, setNeedDesignHelp] = useState(false);
  const [designSpecs, setDesignSpecs] = useState("");
  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const product = useMemo(() => {
    return (getStoreProduct(productId) || PRODUCTS_CATALOG.find((p) => p.id === productId || p.slug === productId)) as (ProductCatalogItem & { quantityIncrement?: number }) | undefined;
  }, [productId]);

  const priceResult = design.getPricingResult();
  const unitPrice = design.getUnitPrice();
  const quantity = design.quantity;
  const totalPrice = priceResult.totalPrice;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      setUploadedFiles((prev) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const getSerializedOptions = () => {
    if (!product?.options) return "";
    return Object.entries(design.options)
      .map(([key, rawVal]) => {
        if (key === "bannerDimensions") {
          const dims = rawVal as { width?: string | number; height?: string | number };
          const w = Number(dims?.width) || 0;
          const h = Number(dims?.height) || 0;
          const sqft = w * h;
          const effectiveSqft = Math.max(9, sqft);
          return `Size: ${w}x${h}ft (${effectiveSqft.toFixed(1)} sqft)`;
        }
        const optDef = product.options?.find((o) => o.key === key);
        const choiceLabel =
          optDef?.choices?.find((c) => c.value === String(rawVal))?.label || String(rawVal);
        return `${optDef?.name || key}: ${choiceLabel}`;
      })
      .filter(Boolean)
      .join(" \u00B7 ");
  };

  const generateQuoteText = (uploadedFileUrl?: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://customworks.in";
    const productImage = product?.images?.[0] ? `${origin}${product.images[0]}` : "";

    const optionsStr = Object.entries(design.options)
      .map(([key, rawVal]) => {
        if (key === "bannerDimensions") {
          const dims = rawVal as { width?: string | number; height?: string | number };
          const w = Number(dims?.width) || 0;
          const h = Number(dims?.height) || 0;
          const perPieceSqft = w * h;
          const effectivePerPieceSqft = Math.max(9, perPieceSqft);
          const totalSqft = effectivePerPieceSqft * quantity;
          return `- Dimensions: ${w}ft x ${h}ft (${totalSqft.toFixed(1)} sqft total billed area)`;
        }
        const optDef = product?.options?.find((o) => o.key === key);
        const choiceLabel =
          optDef?.choices?.find((c) => c.value === String(rawVal))?.label || String(rawVal);
        return `- ${optDef?.name || key}: ${choiceLabel}`;
      })
      .join("\n");

    const fileNames = uploadedFiles.map((f) => f.name).join(", ");
    const specs = [
      optionsStr,
      uploadedFileUrl
        ? `- Design File Links: ${uploadedFileUrl}`
        : uploadedFiles.length > 0
        ? `- Artwork provided: Yes (${fileNames})`
        : "- Artwork provided: No",
      needDesignHelp ? "- Requires design assistance: Yes" : "",
      designSpecs ? `- Design Specs: ${designSpecs}` : "",
      productImage ? `*Product Image:* ${productImage}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const message = `Hello CustomWorks Studio,\n\nI want to request a quote for:\n*Product:* ${productName}\n*Quantity:* ${quantity} units\n\n*Specifications:*\n${specs}\n\nPlease share the quote and digital proof details!`;
    return encodeURIComponent(message);
  };

  const handleWhatsApp = async () => {
    if (uploadedFiles.length === 0 && !needDesignHelp) {
      toast.error("Please upload your artwork or check 'I need design help' to proceed.");
      return;
    }

    setWhatsappLoading(true);
    try {
      const fileUrls: string[] = [];
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

      if (uploadedFiles.length > 0) {
        await Promise.all(
          uploadedFiles.map(async (file: File) => {
            try {
              const formData = new FormData();
              formData.append("designFile", file);

              const response = await fetch(`${apiUrl}/designs/upload-temp`, {
                method: "POST",
                body: formData,
              });

              if (response.ok) {
                const resData = await response.json();
                const originUrl = process.env.NEXT_PUBLIC_API_URL
                  ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "")
                  : "https://customworks-kmr1.onrender.com";
                fileUrls.push(
                  resData.fileUrl?.startsWith("http")
                    ? resData.fileUrl
                    : `${originUrl}${resData.fileUrl}`
                );
              } else {
                fileUrls.push(`File: ${file.name}`);
              }
            } catch {
              fileUrls.push(`File: ${file.name}`);
            }
          })
        );
      }

      const text = generateQuoteText(fileUrls.join(", "));
      window.open(`https://wa.me/${whatsappNumber}?text=${text}`, "_blank");
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error preparing WhatsApp quote";
      toast.error(msg);
    } finally {
      setWhatsappLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (uploadedFiles.length === 0 && !needDesignHelp) {
      toast.error("Please upload your artwork or check 'I need design help' before adding to cart.");
      return;
    }

    setCartLoading(true);
    try {
      const fileUrls: string[] = [];
      const fileNames: string[] = [];
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

      if (uploadedFiles.length > 0) {
        await Promise.all(
          uploadedFiles.map(async (file: File) => {
            try {
              const formData = new FormData();
              formData.append("designFile", file);

              const response = await fetch(`${apiUrl}/designs/upload-temp`, {
                method: "POST",
                body: formData,
              });

              if (response.ok) {
                const resData = await response.json();
                fileUrls.push(resData.fileUrl);
              } else {
                fileUrls.push(`local:${file.name}`);
              }
            } catch {
              fileUrls.push(`local:${file.name}`);
            }
            fileNames.push(file.name);
          })
        );
      }

      const serialized = getSerializedOptions();
      let summary = serialized;
      if (fileNames.length > 0) summary += ` | Artwork: ${fileNames.join(", ")}`;
      if (fileUrls.length > 0) summary += ` | ArtworkUrl: ${fileUrls.join(", ")}`;
      if (needDesignHelp) summary += ` | Needs Studio Design Assistance`;
      if (designSpecs) summary += ` | Notes: ${designSpecs}`;

      cart.addItem({
        productId: product?.id || productId,
        name: productName,
        image: product?.images?.[0] || "/images/placeholder-product.jpg",
        price: unitPrice,
        quantity,
        variant: serialized || "Custom Merchandise",
        customSummary: summary,
        gstExempt: product?.gstExempt,
        freeShipping: product?.freeShipping,
        moq: Math.max(1, Number(product?.moq || 1)),
        increment: Math.max(1, Number(product?.increment || product?.quantityIncrement || 1)),
        quantityIncrement: Math.max(1, Number(product?.increment || product?.quantityIncrement || 1)),
      });

      design.reset();
      onClose();
      toast.success(`${productName} with custom artwork added to cart!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not upload files to cart.";
      toast.error(msg);
    } finally {
      setCartLoading(false);
    }
  };

  const handleSaveDesign = () => {
    const serialized = getSerializedOptions();
    let summary = serialized;
    if (uploadedFiles.length > 0) {
      summary += ` | Artwork: ${uploadedFiles.map((f) => f.name).join(", ")}`;
    }
    if (needDesignHelp) summary += ` | Needs Studio Design Assistance`;
    if (designSpecs) summary += ` | Notes: ${designSpecs}`;

    const newDesign = {
      id: "D-" + Math.floor(100000 + Math.random() * 900000),
      productName: productName,
      variant: serialized || "Custom Merchandise",
      customSummary: summary,
      savedAt: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      gradientFrom: "from-[color:var(--cw-lime)]",
      gradientTo: "to-[#3478F6]",
    };

    try {
      const existing = localStorage.getItem("customworks_saved_designs");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newDesign);
      localStorage.setItem("customworks_saved_designs", JSON.stringify(list));
      toast.success("Configuration saved to your design drafts!");
    } catch {
      toast.error("Could not save design draft.");
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[color:var(--cw-ink)]/75 backdrop-blur-sm overflow-y-auto select-none"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] rounded-3xl shadow-[0_24px_60px_rgba(23,23,21,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]"
        >
          {/* 1. EDITORIAL HEADER */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[color:var(--cw-line)] bg-[color:var(--cw-paper2)]">
            <div>
              <span className="font-dm-sans text-[11px] font-bold uppercase tracking-widest text-[#777168] block">
                CustomWorks Production Studio
              </span>
              <h2 className="font-anton uppercase text-xl sm:text-2xl text-[color:var(--cw-ink)] tracking-wide leading-tight mt-0.5">
                Artwork & Customisation Setup
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#ECE4D6] hover:bg-[#E5DBCB] text-[color:var(--cw-ink)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close customizer"
            >
              <X size={18} />
            </button>
          </div>

          {/* 2. PRODUCT CONFIGURATION SUMMARY STRIP */}
          <div className="px-6 py-3.5 bg-[color:var(--cw-paper2)]/60 border-b border-[color:var(--cw-line)] flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#EAE4D9] border border-[color:var(--cw-line)] relative overflow-hidden shrink-0">
                <Image
                  src={product?.images?.[0] ?? "/images/placeholder-product.jpg"}
                  alt={productName}
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div className="min-w-0">
                <p className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink)] truncate">
                  {productName}
                </p>
                <p className="font-dm-sans text-[11px] text-[#777168] truncate">
                  {getSerializedOptions() || `${quantity} Units`} &bull; {quantity} pcs
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="font-dm-sans text-[10px] text-[#777168] uppercase tracking-wider block">
                Total Estimate
              </span>
              <span className="font-dm-sans text-base sm:text-lg font-black text-[color:var(--cw-ink)]">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>

          {/* 3. SCROLLABLE FORM BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Custom Sizing for Banners / Flex items */}
            {product?.options && product.options.some((o) => o.key === "bannerDimensions") && (
              <div className="space-y-3 p-4 rounded-2xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)]">
                <div className="flex items-center justify-between">
                  <h3 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">
                    Custom Banner Dimensions
                  </h3>
                  <span className="font-mono text-[10px] text-[#777168]">Unit: Feet</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex-1">
                    <label className="font-dm-sans text-[11px] text-[#777168] block mb-1">
                      Width (ft)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 6"
                      value={(design.options.bannerDimensions as any)?.width || ""}
                      onChange={(e) =>
                        design.setOption("bannerDimensions", {
                          ...(design.options.bannerDimensions as any),
                          width: e.target.value,
                        })
                      }
                      className="w-full h-11 px-3.5 rounded-xl border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] font-mono font-bold text-sm text-[color:var(--cw-ink)] focus:outline-none focus:border-[color:var(--cw-ink)]"
                    />
                  </div>
                  <span className="text-[#777168] font-bold pt-5">&times;</span>
                  <div className="flex-1">
                    <label className="font-dm-sans text-[11px] text-[#777168] block mb-1">
                      Height (ft)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 3"
                      value={(design.options.bannerDimensions as any)?.height || ""}
                      onChange={(e) =>
                        design.setOption("bannerDimensions", {
                          ...(design.options.bannerDimensions as any),
                          height: e.target.value,
                        })
                      }
                      className="w-full h-11 px-3.5 rounded-xl border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] font-mono font-bold text-sm text-[color:var(--cw-ink)] focus:outline-none focus:border-[color:var(--cw-ink)]"
                    />
                  </div>
                </div>

                {(() => {
                  const dims = design.options.bannerDimensions as any;
                  const w = Number(dims?.width) || 0;
                  const h = Number(dims?.height) || 0;
                  const sqft = w * h;
                  const isBelowMin = sqft > 0 && sqft < 9;
                  const effectiveSqft = Math.max(9, sqft);
                  const totalBilledSqft = effectiveSqft * quantity;

                  if (w > 0 && h > 0) {
                    return (
                      <div className="p-3 rounded-xl bg-[#ECE4D6]/70 border border-[color:var(--cw-line)] flex items-center justify-between text-xs font-dm-sans">
                        <span className="text-[#4A4843]">
                          {w}ft &times; {h}ft = {sqft.toFixed(1)} sqft/piece &times; {quantity} pcs
                        </span>
                        <span className="font-bold text-[color:var(--cw-ink)]">
                          {totalBilledSqft.toFixed(1)} sqft Billed Area
                        </span>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            )}

            {/* Artwork File Upload Zone */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] flex items-center gap-1.5">
                  <span>Upload Design / Artwork</span>
                  <span className="text-red-500">*</span>
                </label>
                <span className="font-mono text-[10px] text-[#777168]">Multiple files supported</span>
              </div>

              {/* Drag & Drop Card */}
              <div className="relative border-2 border-dashed border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/50 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center bg-[color:var(--cw-paper2)] transition-all text-center group cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.cdr,.psd,.ai,.eps,.jpg,.jpeg,.svg"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Upload artwork"
                />
                <div className="w-12 h-12 rounded-2xl bg-[#ECE4D6] text-[color:var(--cw-ink)] group-hover:bg-[color:var(--cw-lime)] flex items-center justify-center transition-colors mb-3 shadow-2xs">
                  <Upload size={20} className="stroke-[2.2]" />
                </div>
                <p className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink)]">
                  {needDesignHelp
                    ? "Drop branding logos, reference graphics, or sketches"
                    : "Drag & drop print-ready files here, or click to browse"}
                </p>
                <p className="font-dm-sans text-[11px] text-[#777168] mt-1">
                  Supports PDF, AI, PSD, CDR, EPS, SVG, High-Res PNG &amp; JPG
                </p>
              </div>

              {/* Uploaded Files List */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {uploadedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] text-xs font-dm-sans"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCheck size={16} className="text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-[color:var(--cw-ink)] truncate max-w-[280px] sm:max-w-md">
                            {file.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#777168]">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="p-1.5 rounded-lg text-[#777168] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        title="Remove file"
                        aria-label={`Remove file ${file.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Studio Design Help Option */}
              <label
                className={`flex items-start gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                  needDesignHelp
                    ? "bg-[color:var(--cw-lime)]/15 border-[color:var(--cw-ink)]"
                    : "bg-[color:var(--cw-paper2)] border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={needDesignHelp}
                  onChange={(e) => setNeedDesignHelp(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-[color:var(--cw-ink)] accent-[color:var(--cw-ink)] cursor-pointer"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-[color:var(--cw-ink)]" />
                    <span className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink)]">
                      I need studio design assistance
                    </span>
                  </div>
                  <p className="font-dm-sans text-xs text-[#4A4843] mt-0.5 leading-normal">
                    Don&rsquo;t have print-ready vectors? Check this and our designers will refine, vectorize, or format your layout before printing.
                  </p>
                </div>
              </label>
            </div>

            {/* Design Specifications & Custom Notes */}
            <div className="space-y-2">
              <label className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] block">
                Production Instructions &amp; Notes (Optional)
              </label>
              <textarea
                placeholder="E.g., Keep background transparent, use pantone #171715, add logo on chest left-pocket area, font: DM Sans..."
                value={designSpecs}
                onChange={(e) => setDesignSpecs(e.target.value)}
                className="w-full h-24 p-3.5 rounded-xl border border-[color:var(--cw-line)] bg-[color:var(--cw-paper2)] font-dm-sans text-xs sm:text-sm text-[color:var(--cw-ink)] placeholder:text-[#777168]/70 focus:outline-none focus:border-[color:var(--cw-ink)] resize-none"
              />
            </div>

          </div>

          {/* 4. FOOTER ACTIONS */}
          <div className="p-5 sm:p-6 border-t border-[color:var(--cw-line)] bg-[color:var(--cw-paper2)] flex flex-col sm:flex-row gap-3">
            {/* Primary Add to Cart Action */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={cartLoading}
              className="flex-1 h-13 rounded-xl bg-[color:var(--cw-lime)] hover:bg-[#b8eb00] text-[color:var(--cw-ink)] font-dm-sans font-bold text-sm border border-[color:var(--cw-ink)]/10 shadow-[0_4px_16px_color-mix(in_srgb,var(--cw-lime)_35%,transparent)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cartLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Processing Upload...</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={16} className="stroke-[2.2]" />
                  <span>Add to Cart &bull; {formatPrice(totalPrice)}</span>
                </>
              )}
            </button>

            {/* Save Draft Action */}
            <button
              type="button"
              onClick={handleSaveDesign}
              disabled={cartLoading}
              className="h-13 px-4 rounded-xl bg-[color:var(--cw-paper)] hover:bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] text-[#777168] hover:text-[color:var(--cw-ink)] font-dm-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Save to drafts for later"
            >
              <Bookmark size={15} />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
