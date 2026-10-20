"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Upload,
  MessageCircle,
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
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { useSiteContent } from "@/lib/site-content";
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
    return PRODUCTS_CATALOG.find((p) => p.id === productId || p.slug === productId);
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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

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
                  : "https://customworks.onrender.com";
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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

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
        moq: product?.moq || 1,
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
      gradientFrom: "from-[#C9FF00]",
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
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#171715]/75 backdrop-blur-sm overflow-y-auto select-none"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-[#FBF7EF] border border-[#DED8CC] rounded-3xl shadow-[0_24px_60px_rgba(23,23,21,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]"
        >
          {/* 1. EDITORIAL HEADER */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#DED8CC] bg-[#FAF5EA]">
            <div>
              <span className="font-dm-sans text-[11px] font-bold uppercase tracking-widest text-[#777168] block">
                CustomWorks Production Studio
              </span>
              <h2 className="font-anton uppercase text-xl sm:text-2xl text-[#171715] tracking-wide leading-tight mt-0.5">
                Artwork & Customisation Setup
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#ECE4D6] hover:bg-[#E5DBCB] text-[#171715] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Close customizer"
            >
              <X size={18} />
            </button>
          </div>

          {/* 2. PRODUCT CONFIGURATION SUMMARY STRIP */}
          <div className="px-6 py-3.5 bg-[#FAF5EA]/60 border-b border-[#DED8CC] flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#EAE4D9] border border-[#DED8CC] relative overflow-hidden shrink-0">
                <Image
                  src={product?.images?.[0] ?? "/images/placeholder-product.jpg"}
                  alt={productName}
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div className="min-w-0">
                <p className="font-dm-sans text-xs sm:text-sm font-bold text-[#171715] truncate">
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
              <span className="font-dm-sans text-base sm:text-lg font-black text-[#171715]">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>

          {/* 3. SCROLLABLE FORM BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Custom Sizing for Banners / Flex items */}
            {product?.options && product.options.some((o) => o.key === "bannerDimensions") && (
              <div className="space-y-3 p-4 rounded-2xl bg-[#FAF5EA] border border-[#DED8CC]">
                <div className="flex items-center justify-between">
                  <h3 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715]">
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
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DED8CC] bg-[#FBF7EF] font-mono font-bold text-sm text-[#171715] focus:outline-none focus:border-[#171715]"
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
                      className="w-full h-11 px-3.5 rounded-xl border border-[#DED8CC] bg-[#FBF7EF] font-mono font-bold text-sm text-[#171715] focus:outline-none focus:border-[#171715]"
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
                      <div className="p-3 rounded-xl bg-[#ECE4D6]/70 border border-[#DED8CC] flex items-center justify-between text-xs font-dm-sans">
                        <span className="text-[#4A4843]">
                          {w}ft &times; {h}ft = {sqft.toFixed(1)} sqft/piece &times; {quantity} pcs
                        </span>
                        <span className="font-bold text-[#171715]">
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
                <label className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] flex items-center gap-1.5">
                  <span>Upload Design / Artwork</span>
                  <span className="text-red-500">*</span>
                </label>
                <span className="font-mono text-[10px] text-[#777168]">Multiple files supported</span>
              </div>

              {/* Drag & Drop Card */}
              <div className="relative border-2 border-dashed border-[#DED8CC] hover:border-[#171715]/50 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center bg-[#FAF5EA] transition-all text-center group cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.png,.cdr,.psd,.ai,.eps,.jpg,.jpeg,.svg"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Upload artwork"
                />
                <div className="w-12 h-12 rounded-2xl bg-[#ECE4D6] text-[#171715] group-hover:bg-[#C9FF00] flex items-center justify-center transition-colors mb-3 shadow-2xs">
                  <Upload size={20} className="stroke-[2.2]" />
                </div>
                <p className="font-dm-sans text-xs sm:text-sm font-bold text-[#171715]">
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
                      className="flex items-center justify-between p-3 rounded-xl bg-[#FAF5EA] border border-[#DED8CC] text-xs font-dm-sans"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileCheck size={16} className="text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-[#171715] truncate max-w-[280px] sm:max-w-md">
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
                    ? "bg-[#C9FF00]/15 border-[#171715]"
                    : "bg-[#FAF5EA] border-[#DED8CC] hover:border-[#171715]/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={needDesignHelp}
                  onChange={(e) => setNeedDesignHelp(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-[#171715] accent-[#171715] cursor-pointer"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-[#171715]" />
                    <span className="font-dm-sans text-xs sm:text-sm font-bold text-[#171715]">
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
              <label className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] block">
                Production Instructions &amp; Notes (Optional)
              </label>
              <textarea
                placeholder="E.g., Keep background transparent, use pantone #171715, add logo on chest left-pocket area, font: DM Sans..."
                value={designSpecs}
                onChange={(e) => setDesignSpecs(e.target.value)}
                className="w-full h-24 p-3.5 rounded-xl border border-[#DED8CC] bg-[#FAF5EA] font-dm-sans text-xs sm:text-sm text-[#171715] placeholder:text-[#777168]/70 focus:outline-none focus:border-[#171715] resize-none"
              />
            </div>

          </div>

          {/* 4. FOOTER ACTIONS */}
          <div className="p-5 sm:p-6 border-t border-[#DED8CC] bg-[#FAF5EA] flex flex-col sm:flex-row gap-3">
            {/* Primary Add to Cart Action */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={cartLoading || whatsappLoading}
              className="flex-1 h-13 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-sm border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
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

            {/* Secondary WhatsApp Quote Action */}
            <button
              type="button"
              onClick={handleWhatsApp}
              disabled={whatsappLoading || cartLoading}
              className="h-13 px-5 rounded-xl bg-[#FBF7EF] hover:bg-[#FAF5EA] border border-[#DED8CC] hover:border-[#171715] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {whatsappLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Preparing...</span>
                </>
              ) : (
                <>
                  <MessageCircle size={16} className="text-emerald-600" />
                  <span>WhatsApp Proof</span>
                </>
              )}
            </button>

            {/* Save Draft Action */}
            <button
              type="button"
              onClick={handleSaveDesign}
              disabled={cartLoading || whatsappLoading}
              className="h-13 px-4 rounded-xl bg-[#FBF7EF] hover:bg-[#FAF5EA] border border-[#DED8CC] text-[#777168] hover:text-[#171715] font-dm-sans font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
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
