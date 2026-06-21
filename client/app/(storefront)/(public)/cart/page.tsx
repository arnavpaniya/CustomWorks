"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";
import { useState } from "react";

interface ParsedSummary {
  options: string;
  artworks: { name: string; url: string }[];
  needsHelp: boolean;
  specs: string;
}

const parseCustomSummary = (summary?: string): ParsedSummary => {
  if (!summary) {
    return { options: "", artworks: [], needsHelp: false, specs: "" };
  }

  const parts = summary.split(" | ");
  const optionsParts: string[] = [];
  let artworkNames: string[] = [];
  let artworkUrls: string[] = [];
  let needsHelp = false;
  let specs = "";

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith("Artwork:")) {
      const val = trimmed.substring("Artwork:".length).trim();
      artworkNames = val ? val.split(",").map(s => s.trim()).filter(Boolean) : [];
    } else if (trimmed.startsWith("ArtworkUrl:")) {
      const val = trimmed.substring("ArtworkUrl:".length).trim();
      artworkUrls = val ? val.split(",").map(s => s.trim()).filter(Boolean) : [];
    } else if (trimmed === "Needs Design Help") {
      needsHelp = true;
    } else if (trimmed.startsWith("Specs:")) {
      specs = trimmed.substring("Specs:".length).trim();
    } else {
      optionsParts.push(part);
    }
  }

  const artworks: { name: string; url: string }[] = [];
  const maxLen = Math.max(artworkNames.length, artworkUrls.length);
  for (let i = 0; i < maxLen; i++) {
    artworks.push({
      name: artworkNames[i] || `File-${i + 1}`,
      url: artworkUrls[i] || ""
    });
  }

  return {
    options: optionsParts.join(" | "),
    artworks,
    needsHelp,
    specs
  };
};

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, total, couponCode, couponDiscount, applyCoupon, removeCoupon, getShippingCharge } = useCartStore();
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  const sub = subtotal();
  // Compute GST dynamically based on item-specific gstRate
  const gst = items
    .filter((i) => !i.gstExempt)
    .reduce((sum, i) => sum + (i.price * i.quantity) * ((i.gstRate || 18) / 100), 0);
  const allFreeShipping = items.length > 0 && items.every((i) => i.freeShipping);
  const shipping = allFreeShipping ? 0 : getShippingCharge();
  const finalTotal = total();

  const handleCoupon = () => {
    if (couponInput.toUpperCase() === "FIRST10") {
      applyCoupon("FIRST10", sub * 0.1);
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code");
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center text-center">
        <ShoppingBag size={56} className="text-[#E5E5E5] mb-6" />
        <h1 className="text-2xl font-black text-[#0A0A0A] mb-2">Your cart is empty</h1>
        <p className="text-[#6B6B6B] mb-8">Add some custom products to get started.</p>
        <Link href="/products">
          <Button variant="accent" size="lg">
            Browse Products <ArrowRight size={16} />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-black text-[#0A0A0A] mb-8">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl border border-[#E5E5E5] p-5 flex flex-col h-full hover:shadow-md transition-shadow relative group"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-[#F5F5F5] relative mb-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 350px"
                    className="object-cover w-full h-full group-hover:scale-102 transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-base text-[#0A0A0A] line-clamp-2 leading-snug">{item.name}</h3>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-red-50 hover:text-red-500 text-[#9A9A9A] transition-colors shrink-0"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {item.variant && (
                    <p className="text-xs font-semibold text-[#0A0A0A]/75 bg-[#F5F5F5] px-2.5 py-1 rounded-lg w-fit mt-2">
                      {item.variant}
                    </p>
                  )}

                  {(() => {
                    const parsed = parseCustomSummary(item.customSummary);
                    return (
                      <div className="mt-3 space-y-2.5">
                        {/* Options chips */}
                        {parsed.options && (
                          <div className="flex flex-wrap gap-1">
                            {parsed.options.split(", ").map((opt, idx) => (
                              <span key={idx} className="text-[10px] text-[#555] bg-gray-100 px-2 py-0.5 rounded-md">
                                {opt}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Specs */}
                        {parsed.specs && (
                          <p className="text-xs text-[#6B6B6B]">
                            <strong>Specs:</strong> {parsed.specs}
                          </p>
                        )}

                        {/* Artworks List */}
                        {parsed.artworks.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-bold text-[#9A9A9A] tracking-wider block">Uploaded Artwork</span>
                            <div className="space-y-1">
                              {parsed.artworks.map((art, idx) => (
                                <div key={idx} className="flex items-center gap-1.5 text-xs text-[#555] bg-gray-50 border border-gray-100 rounded-lg p-1.5">
                                  <FileText size={12} className="text-gray-400 shrink-0" />
                                  <span className="truncate flex-1 font-medium">{art.name}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Needs design help */}
                        {parsed.needsHelp && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg mt-1">
                            Design Help Requested
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className="mt-5 pt-4 border-t border-[#F0F0F0] flex items-center justify-between">
                  {/* Quantity controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= (item.moq || 1)}
                      className="h-8 w-8 rounded-xl border border-[#E5E5E5] flex items-center justify-center hover:border-[#0A0A0A] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#E5E5E5] transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="text-sm font-bold w-6 text-center text-[#0A0A0A]">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-8 w-8 rounded-xl border border-[#E5E5E5] flex items-center justify-center hover:border-[#0A0A0A] transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Pricing */}
                  <p className="text-base font-extrabold text-[#0A0A0A] font-mono">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sticky top-24">
            <h2 className="font-bold text-lg text-[#0A0A0A] mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Subtotal</span>
                <span className="font-medium">{formatPrice(sub)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">GST (18%)</span>
                <span className="font-medium">{formatPrice(gst)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Shipping</span>
                <span className={shipping === 0 ? "text-green-600 font-medium" : "font-medium"}>
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon ({couponCode})</span>
                  <span>-{formatPrice(couponDiscount)}</span>
                </div>
              )}
              <div className="border-t border-[#E5E5E5] pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {/* Coupon */}
            {!couponCode ? (
              <div className="mb-5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Coupon code"
                    value={couponInput}
                    onChange={(e) => { setCouponInput(e.target.value); setCouponError(""); }}
                    className="flex-1 h-9 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                    aria-label="Coupon code"
                  />
                  <Button variant="outline" size="sm" onClick={handleCoupon}>Apply</Button>
                </div>
                {couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
              </div>
            ) : (
              <div className="flex items-center justify-between bg-green-50 rounded-lg px-3 py-2 mb-5">
                <p className="text-xs text-green-700 font-medium">
                  Coupon &ldquo;{couponCode}&rdquo; applied!
                </p>
                <button onClick={removeCoupon} className="text-xs text-green-600 underline">Remove</button>
              </div>
            )}

            <Link href="/checkout">
              <Button variant="accent" size="lg" className="w-full">
                Proceed to Checkout <ArrowRight size={16} />
              </Button>
            </Link>

            <p className="text-xs text-[#9A9A9A] text-center mt-3">
              Free shipping on orders above ₹1,000
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
