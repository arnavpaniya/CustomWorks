"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, MessageCircle, ShoppingCart, Info, Palette, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDesignStore } from "@/store/design.store";
import { useCartStore } from "@/store/cart.store";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { toast } from "sonner";

interface Props {
  productId: string;
  productName: string;
  onClose: () => void;
}

const WHATSAPP_NUMBER = "919632022529"; // Replace with actual number

export default function QuoteSubmissionForm({ productId, productName, onClose }: Props) {
  const design = useDesignStore();
  const cart = useCartStore();

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [needDesignHelp, setNeedDesignHelp] = useState(false);
  const [designSpecs, setDesignSpecs] = useState("");
  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const product = useMemo(() => {
    return PRODUCTS_CATALOG.find(p => p.id === productId || p.slug === productId);
  }, [productId]);

  const priceResult = design.getPricingResult();
  const unitPrice = design.getUnitPrice();
  const quantity = design.quantity;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      setUploadedFiles((prev: File[]) => [...prev, ...filesArray]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev: File[]) => prev.filter((_: File, i: number) => i !== index));
  };

  const getSerializedOptions = () => {
    if (!product?.options) return "";
    return Object.entries(design.options)
      .map(([key, rawVal]) => {
        const val = rawVal as any;
        if (key === "bannerDimensions") {
          const w = Number(val.width) || 0;
          const h = Number(val.height) || 0;
          const sqft = w * h;
          const effectiveSqft = Math.max(9, sqft);
          return `Size: ${w}x${h}ft (${effectiveSqft.toFixed(1)} sqft billed${sqft < 9 ? " - min 9 sqft applied" : ""}) × ${quantity} pcs`;
        }
        const optDef = product.options?.find((o: any) => o.key === key);
        const choiceLabel = optDef?.choices?.find((c: any) => c.value === val)?.label || val;
        return `${optDef?.name || key}: ${choiceLabel}`;
      })
      .filter(Boolean)
      .join(", ");
  };
 
  const generateQuoteText = (uploadedFileUrl?: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://customworks.in';
    const productImage = product?.images?.[0] ? `${origin}${product.images[0]}` : '';
 
    const optionsStr = Object.entries(design.options)
      .map(([key, rawVal]) => {
        const val = rawVal as any;
        if (key === "bannerDimensions") {
          const w = Number(val.width) || 0;
          const h = Number(val.height) || 0;
          const perPieceSqft = w * h;
          const effectivePerPieceSqft = Math.max(9, perPieceSqft);
          const totalSqft = effectivePerPieceSqft * quantity;
          return `- Dimensions: ${w}ft x ${h}ft (${perPieceSqft < 9 ? `${perPieceSqft.toFixed(1)} sqft, adjusted to min 9.0 sqft/piece` : `${perPieceSqft.toFixed(1)} sqft/piece`})\n- No. of Pieces: ${quantity}\n- Total Billed Area: ${totalSqft.toFixed(1)} sqft`;
        }
        const optDef = product?.options?.find((o: any) => o.key === key);
        const choiceLabel = optDef?.choices?.find((c: any) => c.value === val)?.label || val;
        return `- ${optDef?.name || key}: ${choiceLabel}`;
      })
      .join("\n");

    const fileNames = uploadedFiles.map((f: File) => f.name).join(", ");
    const specs = [
      optionsStr,
      uploadedFileUrl ? `- Design File Links: ${uploadedFileUrl}` : (uploadedFiles.length > 0 ? `- Artwork provided: Yes (${fileNames})` : "- Artwork provided: No"),
      needDesignHelp ? "- Requires design assistance: Yes" : "",
      designSpecs ? `- Design Specs: ${designSpecs}` : "",
      productImage ? `*Product Image:* ${productImage}` : "",
    ].filter(Boolean).join("\n");

    const message = `Hello CustomWorks,\n\nI would like to request a quote for:\n\n*Product:* ${productName}\n*Quantity:* ${quantity} units\n\n*Specifications:*\n${specs}\n\nPlease let me know the next steps!`;
    return encodeURIComponent(message);
  };

  const handleWhatsApp = async () => {
    if (uploadedFiles.length === 0) {
      toast.error(needDesignHelp 
        ? "Please upload branding materials (e.g., company logo or inspiration)." 
        : "Please upload your artwork before proceeding."
      );
      return;
    }

    setWhatsappLoading(true);
    try {
      const fileUrls: string[] = [];
      const fileNames: string[] = [];
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

      // Upload all files in parallel
      await Promise.all(
        uploadedFiles.map(async (file: File) => {
          const formData = new FormData();
          formData.append("designFile", file);

          const response = await fetch(`${apiUrl}/designs/upload-temp`, {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Failed to upload design file: ${file.name}`);
          }

          const resData = await response.json();
          const originUrl = process.env.NEXT_PUBLIC_API_URL 
            ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "") 
            : "https://customworks.onrender.com";
          fileUrls.push(resData.fileUrl.startsWith("http") ? resData.fileUrl : `${originUrl}${resData.fileUrl}`);
          fileNames.push(file.name);
        })
      );

      const text = generateQuoteText(fileUrls.join(", "));
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
      onClose();
    } catch (err: any) {
      console.error("WhatsApp quote error:", err);
      toast.error(err.message || "An error occurred while preparing your WhatsApp quote.");
    } finally {
      setWhatsappLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (uploadedFiles.length === 0) {
      toast.error(needDesignHelp 
        ? "Please upload branding materials (e.g., company logo or inspiration)." 
        : "Please upload your artwork before proceeding."
      );
      return;
    }

    setCartLoading(true);
    try {
      const fileUrls: string[] = [];
      const fileNames: string[] = [];
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

      // Upload all files in parallel
      await Promise.all(
        uploadedFiles.map(async (file: File) => {
          const formData = new FormData();
          formData.append("designFile", file);

          const response = await fetch(`${apiUrl}/designs/upload-temp`, {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Failed to upload design file: ${file.name}`);
          }

          const resData = await response.json();
          fileUrls.push(resData.fileUrl);
          fileNames.push(file.name);
        })
      );

      const serialized = getSerializedOptions();
      let summary = serialized;
      summary += ` | Artwork: ${fileNames.join(", ")}`;
      summary += ` | ArtworkUrl: ${fileUrls.join(", ")}`;
      if (needDesignHelp) summary += ` | Needs Design Help`;
      if (designSpecs) summary += ` | Specs: ${designSpecs}`;

      cart.addItem({
        productId: product?.id || productId,
        name: productName,
        image: product?.images?.[0] || "/images/placeholder-product.jpg",
        price: unitPrice,
        quantity,
        variant: (serialized || "Standard"),
        customSummary: summary,
        gstExempt: product?.gstExempt,
        freeShipping: product?.freeShipping,
        moq: product?.moq || 1,
      });
      
      design.reset();
      onClose();
      toast.success("Designs uploaded and added to cart!");
    } catch (err: any) {
      console.error("Cart upload error:", err);
      toast.error(err.message || "An error occurred while uploading your files to the cart.");
    } finally {
      setCartLoading(false);
    }
  };

  const handleSaveDesign = () => {
    const serialized = getSerializedOptions();
    let summary = serialized;
    if (uploadedFiles.length > 0) {
      summary += ` | Artwork: ${uploadedFiles.map((f: File) => f.name).join(", ")}`;
    }
    if (needDesignHelp) summary += ` | Needs Design Help`;
    if (designSpecs) summary += ` | Specs: ${designSpecs}`;

    const gradients = [
      { from: "from-purple-500", to: "to-indigo-500" },
      { from: "from-pink-500", to: "to-rose-500" },
      { from: "from-blue-500", to: "to-cyan-500" },
      { from: "from-amber-500", to: "to-orange-500" },
      { from: "from-emerald-500", to: "to-teal-500" }
    ];
    const grad = gradients[Math.floor(Math.random() * gradients.length)];

    const newDesign = {
      id: "D-" + Math.floor(100000 + Math.random() * 900000),
      productName: productName,
      variant: serialized || "Standard",
      customSummary: summary,
      savedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      gradientFrom: grad.from,
      gradientTo: grad.to
    };

    try {
      const existing = localStorage.getItem("customworks_saved_designs");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newDesign);
      localStorage.setItem("customworks_saved_designs", JSON.stringify(list));
      toast.success("Design saved to drafts successfully!");
    } catch (err) {
      console.error("Failed to save design:", err);
      toast.error("Could not save design draft.");
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm"
      >
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100">
            <div>
              <h2 className="text-xl font-bold text-zinc-900">Request Quote / Add to Cart</h2>
              <p className="text-sm text-zinc-500">{productName} • {quantity} Units</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-8">
              
              {/* Custom Sizing Option from Product */}
              {product?.options && product.options.some((o: any) => o.key === "bannerDimensions") && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                    <Palette size={18} className="text-zinc-500" />
                    Product Sizing
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {product.options
                      .filter((o: any) => o.key === "bannerDimensions")
                      .map((opt: any) => (
                        <div key={opt.key} className="space-y-1.5">
                          <label className="text-sm font-medium text-zinc-700">{opt.name}</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              placeholder="Width (ft)"
                              value={design.options.bannerDimensions?.width || ""}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => design.setOption("bannerDimensions", { ...design.options.bannerDimensions, width: e.target.value })}
                              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-black"
                            />
                            <span className="self-center text-zinc-400">x</span>
                            <input
                              type="number"
                              placeholder="Height (ft)"
                              value={design.options.bannerDimensions?.height || ""}
                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => design.setOption("bannerDimensions", { ...design.options.bannerDimensions, height: e.target.value })}
                              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-black"
                            />
                          </div>

                           {/* Total Sqft (auto-calculated using quantity from main page) */}
                          {(() => {
                            const w = Number(design.options.bannerDimensions?.width) || 0;
                            const h = Number(design.options.bannerDimensions?.height) || 0;
                            const pcs = design.quantity || 1;
                            const perPieceSqft = w * h;
                            const isBelowMin = perPieceSqft > 0 && perPieceSqft < 9;
                            const effectivePerPieceSqft = isBelowMin ? 9 : perPieceSqft;
                            const totalSqft = effectivePerPieceSqft * pcs;
                            return (w > 0 && h > 0) ? (
                              <div className={cn(
                                "mt-3 p-3 rounded-lg border",
                                isBelowMin ? "bg-amber-50 border-amber-200" : "bg-zinc-50 border-zinc-200"
                              )}>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium text-zinc-700">Billed Area</span>
                                  <span className="text-sm font-black text-zinc-900">{totalSqft.toFixed(1)} sqft</span>
                                </div>
                                <p className="text-xs text-zinc-500 mt-1">
                                  {w}ft × {h}ft = {perPieceSqft.toFixed(1)} sqft/piece {isBelowMin && " (adjusted to min 9.0 sqft)"} × {pcs} {pcs === 1 ? "piece" : "pieces"}
                                </p>
                                {isBelowMin && (
                                  <p className="text-[11px] text-amber-700 font-medium mt-1">
                                    ⚠️ Minimum billing area of 9.0 sqft per banner applies.
                                  </p>
                                )}
                              </div>
                            ) : null;
                          })()}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Artwork Upload */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                  <Upload size={18} className="text-zinc-500" />
                  Artwork & Design
                </h3>
                
                <div className="space-y-4">
                  <div className="relative border-2 border-dashed border-zinc-200 rounded-xl p-6 flex flex-col items-center justify-center bg-zinc-50 hover:bg-zinc-100 transition-colors cursor-pointer">
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.png,.cdr,.psd,.ai,.eps,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload size={24} className="text-zinc-400 mb-2" />
                    <p className="text-sm font-semibold text-zinc-700">
                      {needDesignHelp 
                        ? "Upload branding materials (company logo, inspiration, etc.)" 
                        : "Upload design files (multiple allowed)"}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">Accepts PDF, PNG, CDR, PSD, AI, EPS, JPG, JPEG</p>
                  </div>

                  {/* Selected Files List */}
                  {uploadedFiles.length > 0 && (
                    <div className="space-y-2 mt-3 max-h-[180px] overflow-y-auto pr-1">
                      {uploadedFiles.map((file: File, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 bg-zinc-50 border border-zinc-100 rounded-xl">
                          <div className="flex items-center gap-2 min-w-0">
                            <Upload size={14} className="text-zinc-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-zinc-800 truncate">{file.name}</p>
                              <p className="text-[10px] text-zinc-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="p-1 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-zinc-200 bg-white cursor-pointer hover:border-brand-black transition-colors">
                    <input
                      type="checkbox"
                      checked={needDesignHelp}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNeedDesignHelp(e.target.checked)}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">I need design help</p>
                      <p className="text-xs text-zinc-500 mt-0.5">Don't have print-ready artwork? Our designers will help you create it.</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-4">
                <label className="text-sm font-semibold text-zinc-900 block">
                  Design Specifications & Notes (Optional)
                </label>
                <textarea
                  placeholder="E.g., Please use the font 'Inter', make the logo background transparent, pantone colors..."
                  value={designSpecs}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDesignSpecs(e.target.value)}
                  className="w-full h-32 px-4 py-3 rounded-xl border border-zinc-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-black resize-none"
                />
              </div>

            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t border-zinc-100 bg-zinc-50 flex flex-col sm:flex-row gap-3">
            {priceResult.isEmailEnquiry && (
              <Button
                variant="outline"
                size="lg"
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleWhatsApp}
                disabled={whatsappLoading}
              >
                <MessageCircle size={18} className={cn("text-green-600", whatsappLoading && "animate-pulse")} />
                {whatsappLoading ? "Uploading..." : "WhatsApp"}
              </Button>
            )}
            <Button
              variant="outline"
              size="lg"
              className={cn("flex-1 flex items-center justify-center gap-2", !priceResult.isEmailEnquiry && "sm:flex-none sm:w-48")}
              onClick={handleSaveDesign}
              disabled={whatsappLoading}
            >
              <Bookmark size={18} className="text-zinc-600" />
              Save Draft
            </Button>
            {!priceResult.isEmailEnquiry && (
              <Button
                variant="accent"
                size="lg"
                className="flex-1 flex items-center justify-center gap-2"
                onClick={handleAddToCart}
                disabled={whatsappLoading || cartLoading}
              >
                <ShoppingCart size={18} className={cn(cartLoading && "animate-pulse")} />
                {cartLoading ? "Uploading..." : `Add to Cart (₹${(unitPrice * quantity).toLocaleString("en-IN")})`}
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
