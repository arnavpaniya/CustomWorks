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

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [needDesignHelp, setNeedDesignHelp] = useState(false);
  const [designSpecs, setDesignSpecs] = useState("");
  const [whatsappLoading, setWhatsappLoading] = useState(false);

  const product = useMemo(() => {
    return PRODUCTS_CATALOG.find(p => p.id === productId || p.slug === productId);
  }, [productId]);



  const priceResult = design.getPricingResult();
  const unitPrice = design.getUnitPrice();
  const quantity = design.quantity;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const getSerializedOptions = () => {
    if (!product?.options) return "";
    return Object.entries(design.options)
      .map(([key, val]) => {
        if (key === "bannerDimensions") {
          const w = Number(val.width) || 0;
          const h = Number(val.height) || 0;
          const sqft = w * h;
          return `Size: ${w}x${h}ft (${sqft} sqft) × ${quantity} pcs`;
        }
        const optDef = product.options?.find(o => o.key === key);
        const choiceLabel = optDef?.choices?.find(c => c.value === val)?.label || val;
        return `${optDef?.name || key}: ${choiceLabel}`;
      })
      .filter(Boolean)
      .join(", ");
  };

  const generateQuoteText = (uploadedFileUrl?: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://customworks.in';
    const productImage = product?.images?.[0] ? `${origin}${product.images[0]}` : '';

    const optionsStr = Object.entries(design.options)
      .map(([key, val]) => {
        if (key === "bannerDimensions") {
          const w = Number(val.width) || 0;
          const h = Number(val.height) || 0;
          const perPieceSqft = w * h;
          const totalSqft = perPieceSqft * quantity;
          return `- Dimensions: ${w}ft x ${h}ft (${perPieceSqft} sqft/piece)\n- No. of Pieces: ${quantity}\n- Total Area: ${totalSqft} sqft`;
        }
        const optDef = product?.options?.find(o => o.key === key);
        const choiceLabel = optDef?.choices?.find(c => c.value === val)?.label || val;
        return `- ${optDef?.name || key}: ${choiceLabel}`;
      })
      .join("\n");

    const specs = [
      optionsStr,
      uploadedFileUrl ? `- Design File Link: ${uploadedFileUrl}` : (uploadedFile ? `- Artwork provided: Yes (${uploadedFile.name})` : "- Artwork provided: No"),
      needDesignHelp ? "- Requires design assistance: Yes" : "",
      designSpecs ? `- Design Specs: ${designSpecs}` : "",
      productImage ? `*Product Image:* ${productImage}` : "",
    ].filter(Boolean).join("\n");

    const message = `Hello CustomWorks,\n\nI would like to request a quote for:\n\n*Product:* ${productName}\n*Quantity:* ${quantity} units\n\n*Specifications:*\n${specs}\n\nPlease let me know the next steps!`;
    return encodeURIComponent(message);
  };

  const handleWhatsApp = async () => {
    if (!uploadedFile) {
      toast.error(needDesignHelp 
        ? "Please upload branding materials (e.g., company logo or inspiration)." 
        : "Please upload your artwork before proceeding."
      );
      return;
    }

    setWhatsappLoading(true);
    try {
      const formData = new FormData();
      formData.append("designFile", uploadedFile);

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const response = await fetch(`${apiUrl}/designs/upload-temp`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload design file.");
      }

      const resData = await response.json();
      
      const originUrl = process.env.NEXT_PUBLIC_API_URL 
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "") 
        : "https://customworks.onrender.com";
      const fullFileUrl = `${originUrl}${resData.fileUrl}`;

      const text = generateQuoteText(fullFileUrl);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
      onClose();
    } catch (err: any) {
      console.error("WhatsApp quote error:", err);
      toast.error(err.message || "An error occurred while preparing your WhatsApp quote.");
    } finally {
      setWhatsappLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!uploadedFile) {
      toast.error(needDesignHelp 
        ? "Please upload branding materials (e.g., company logo or inspiration)." 
        : "Please upload your artwork before proceeding."
      );
      return;
    }
    const serialized = getSerializedOptions();
    let summary = serialized;
    if (uploadedFile) summary += ` | Artwork: ${uploadedFile.name}`;
    if (needDesignHelp) summary += ` | Needs Design Help`;
    if (designSpecs) summary += ` | Specs: ${designSpecs}`;

    cart.addItem({
      productId: product?.id || productId,
      name: productName,
      image: "/images/placeholder-product.jpg",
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
  };

  const handleSaveDesign = () => {
    const serialized = getSerializedOptions();
    let summary = serialized;
    if (uploadedFile) summary += ` | Artwork: ${uploadedFile.name}`;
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
              
              {/* Custom Options from Product */}
              {product?.options && product.options.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                    <Palette size={18} className="text-zinc-500" />
                    Product Specifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {product.options.map((opt) => (
                      <div key={opt.key} className="space-y-1.5">
                        <label className="text-sm font-medium text-zinc-700">{opt.name}</label>
                        {opt.type === "select" && (
                          <select
                            value={design.options[opt.key] || opt.defaultValue}
                            onChange={(e) => design.setOption(opt.key, e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-black"
                          >
                            {opt.choices?.map(c => (
                              <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                          </select>
                        )}
                        {opt.key === "bannerDimensions" && (
                          <>
                            <div className="flex gap-2">
                              <input
                                type="number"
                                placeholder="Width (ft)"
                                value={design.options.bannerDimensions?.width || ""}
                                onChange={(e) => design.setOption("bannerDimensions", { ...design.options.bannerDimensions, width: e.target.value })}
                                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-black"
                              />
                              <span className="self-center text-zinc-400">x</span>
                              <input
                                type="number"
                                placeholder="Height (ft)"
                                value={design.options.bannerDimensions?.height || ""}
                                onChange={(e) => design.setOption("bannerDimensions", { ...design.options.bannerDimensions, height: e.target.value })}
                                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-black"
                              />
                            </div>

                            {/* Number of Pieces */}
                            <div className="mt-3 space-y-1.5">
                              <label className="text-sm font-medium text-zinc-700">Number of Pieces (Pcs)</label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => { if (design.quantity > (product?.moq || 1)) design.setQuantity(design.quantity - 1); }}
                                  disabled={design.quantity <= (product?.moq || 1)}
                                  className="h-10 w-10 flex items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed font-bold text-lg transition-colors cursor-pointer"
                                  aria-label="Decrease pieces"
                                >−</button>
                                <input
                                  type="number"
                                  min={product?.moq || 1}
                                  value={design.quantity || ""}
                                  onChange={(e) => {
                                    const val = Number(e.target.value);
                                    if (val >= (product?.moq || 1)) design.setQuantity(val);
                                  }}
                                  onBlur={() => {
                                    if (design.quantity < (product?.moq || 1)) design.setQuantity(product?.moq || 1);
                                  }}
                                  className="w-20 h-10 border border-zinc-200 rounded-lg bg-white text-zinc-800 font-bold text-center text-sm focus:outline-none focus:ring-2 focus:ring-brand-black [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => design.setQuantity(design.quantity + 1)}
                                  className="h-10 w-10 flex items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 font-bold text-lg transition-colors cursor-pointer"
                                  aria-label="Increase pieces"
                                >+</button>
                                <span className="text-xs text-zinc-500 ml-1">pcs</span>
                              </div>
                            </div>

                            {/* Total Sqft (auto-calculated) */}
                            {(() => {
                              const w = Number(design.options.bannerDimensions?.width) || 0;
                              const h = Number(design.options.bannerDimensions?.height) || 0;
                              const pcs = design.quantity || 1;
                              const perPieceSqft = w * h;
                              const totalSqft = perPieceSqft * pcs;
                              return (w > 0 && h > 0) ? (
                                <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-zinc-700">Total Area</span>
                                    <span className="text-sm font-black text-zinc-900">{totalSqft.toFixed(1)} sqft</span>
                                  </div>
                                  <p className="text-xs text-zinc-500 mt-1">
                                    {w}ft × {h}ft = {perPieceSqft.toFixed(1)} sqft/piece × {pcs} {pcs === 1 ? "piece" : "pieces"}
                                  </p>
                                </div>
                              ) : null;
                            })()}
                          </>
                        )}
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
                      accept=".pdf,.png,.cdr,.psd,.ai,.eps,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload size={24} className="text-zinc-400 mb-2" />
                    {uploadedFile ? (
                      <p className="text-sm font-semibold text-brand-black">{uploadedFile.name}</p>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-zinc-700">
                          {needDesignHelp 
                            ? "Upload branding materials (company logo, inspiration, etc.)" 
                            : "Upload your artwork"}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">Accepts PDF, PNG, CDR, PSD, AI, EPS, JPG, JPEG</p>
                      </>
                    )}
                  </div>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-zinc-200 bg-white cursor-pointer hover:border-brand-black transition-colors">
                    <input
                      type="checkbox"
                      checked={needDesignHelp}
                      onChange={(e) => setNeedDesignHelp(e.target.checked)}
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
                  onChange={(e) => setDesignSpecs(e.target.value)}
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
                disabled={whatsappLoading}
              >
                <ShoppingCart size={18} />
                Add to Cart (₹{(unitPrice * quantity).toLocaleString("en-IN")})
              </Button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
