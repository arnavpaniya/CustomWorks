"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart.store";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, subtotal, total, getShippingCharge } = useCartStore();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Prevent scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close drawer on pressing Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Drawer Backdrop Overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 bg-[color:var(--cw-ink2)]/60 z-[100] backdrop-blur-xs cursor-pointer"
        />
      )}

      {/* Drawer Slider Panel */}
      {isOpen && (
        <motion.div
          ref={drawerRef}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 340, damping: 32 }}
          className="fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-[color:var(--cw-paper)] text-[color:var(--cw-ink2)] border-l border-[color:var(--cw-line)] shadow-[0_20px_60px_rgba(33,27,43,0.18)] z-[110] flex flex-col justify-between overflow-hidden select-none"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-[color:var(--cw-line)] flex items-center justify-between bg-[color:var(--cw-paper2)]/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[color:var(--cw-coral)]/10 border border-[color:var(--cw-coral)]/20 flex items-center justify-center text-[color:var(--cw-coral)]">
                <ShoppingBag size={18} />
              </div>
              <h2 className="font-anton uppercase tracking-tight text-xl text-[color:var(--cw-ink2)]">
                Shopping Bag
              </h2>
              <span className="font-mono font-bold text-xs bg-[color:var(--cw-yellow)] text-[color:var(--cw-ink2)] px-2.5 py-0.5 rounded-full border border-[color:var(--cw-ink2)]/10 shadow-3xs">
                {itemsCount}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[#777168] hover:text-[color:var(--cw-ink2)] hover:bg-[#EAE4D9] rounded-full transition-colors cursor-pointer"
              aria-label="Close cart drawer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-20 h-20 rounded-full bg-[color:var(--cw-paper2)] border-2 border-[color:var(--cw-line)] flex items-center justify-center text-[color:var(--cw-ink2)] shadow-inner mb-1">
                  <ShoppingBag size={28} className="text-[color:var(--cw-coral)]" />
                </div>
                <div>
                  <h3 className="font-anton uppercase tracking-tight text-xl text-[color:var(--cw-ink2)]">
                    Your bag is empty
                  </h3>
                  <p className="font-dm-sans text-xs sm:text-sm text-[#655E6B] mt-1.5 max-w-[260px] leading-relaxed">
                    Looks like you haven&apos;t added any custom prints to your bag yet.
                  </p>
                </div>
                <span className="font-caveat text-lg text-[#777168] rotate-[-2deg] block pt-1">
                  ready for your custom designs ✦
                </span>
                <Link
                  href="/products"
                  onClick={onClose}
                  className="w-full max-w-[220px] pt-3"
                >
                  <button className="w-full py-3 px-5 bg-[color:var(--cw-ink2)] hover:bg-black text-[#FFF8EE] rounded-xl text-xs sm:text-sm font-dm-sans font-bold shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-2">
                    <span>Browse Catalogue</span>
                    <ArrowRight size={14} />
                  </button>
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-white border border-[color:var(--cw-line)] rounded-2xl relative group hover:border-[color:var(--cw-ink2)]/30 shadow-xs transition-colors duration-200"
                >
                  {/* Item Image */}
                  <div className="w-20 h-20 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl relative overflow-hidden shrink-0 flex items-center justify-center p-1.5">
                    <Image
                      src={item.image || "/images/placeholder-product.jpg"}
                      alt={item.name}
                      width={80}
                      height={80}
                      className="object-contain max-h-full max-w-full drop-shadow-2xs"
                    />
                  </div>

                  {/* Item Metadata */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-dm-sans font-bold text-xs sm:text-sm text-[color:var(--cw-ink2)] line-clamp-1 pr-6">
                        {item.name}
                      </h4>
                      {item.variant && (
                        <p className="font-mono text-[10px] text-[#777168] mt-0.5 uppercase tracking-wider font-semibold">
                          Option: {item.variant}
                        </p>
                      )}
                      {item.customSummary && (
                        <p className="font-dm-sans text-[10px] text-[#655E6B] line-clamp-1 mt-0.5">
                          {item.customSummary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[color:var(--cw-line)]/50">
                      {/* Quantity Selector */}
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center border border-[color:var(--cw-line)] rounded-lg bg-[color:var(--cw-paper2)] p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                              const moq = Math.max(1, Number(item.moq || 1));
                              updateQuantity(item.id, Math.max(moq, item.quantity - step));
                            }}
                            disabled={item.quantity <= (item.moq || 1)}
                            className="p-1 rounded text-[#777168] hover:text-[color:var(--cw-ink2)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="font-mono text-[10px] font-bold text-[color:var(--cw-ink2)] px-2 min-w-8 text-center select-none">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                              updateQuantity(item.id, item.quantity + step);
                            }}
                            className="p-1 rounded text-[#777168] hover:text-[color:var(--cw-ink2)] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                        {((item.increment && item.increment > 1) || ((item as any).quantityIncrement && (item as any).quantityIncrement > 1)) && (
                          <span className="text-[9px] font-mono text-[#777168]">
                            (+{item.increment || (item as any).quantityIncrement})
                          </span>
                        )}
                      </div>

                      {/* Item Total Price */}
                      <div className="text-right">
                        <span className="font-dm-sans text-xs sm:text-sm font-bold text-[color:var(--cw-ink2)]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-3 right-3 p-1.5 text-[#777168] hover:text-red-500 hover:bg-[color:var(--cw-paper2)] rounded-lg opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity border border-transparent hover:border-[color:var(--cw-line)] shadow-2xs cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Summaries */}
          {items.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-[color:var(--cw-line)] bg-[color:var(--cw-paper2)]/80 space-y-3.5">
              <div className="space-y-1.5 text-xs text-[color:var(--cw-ink2)] font-semibold">
                <div className="flex justify-between">
                  <span className="text-[#777168] font-normal">Subtotal</span>
                  <span className="font-mono">{formatPrice(subtotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777168] font-normal">Standard Doorstep Shipping</span>
                  <span className="font-mono">{formatPrice(getShippingCharge())}</span>
                </div>
                <div className="border-t border-[color:var(--cw-line)] mt-2 pt-2.5 flex items-baseline justify-between font-anton uppercase text-base sm:text-lg text-[color:var(--cw-ink2)]">
                  <span>Total (Inc. GST)</span>
                  <span className="text-[color:var(--cw-coral)] font-mono text-lg font-bold">
                    {formatPrice(total())}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/checkout" onClick={onClose} className="w-full">
                  <button className="w-full h-11 bg-[color:var(--cw-coral)] hover:bg-[color:var(--cw-coral-hover)] text-[#FFF8EE] font-dm-sans font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer">
                    <span>Secure Checkout</span>
                    <ArrowRight size={15} className="stroke-[2.5]" />
                  </button>
                </Link>
                <Link href="/cart" onClick={onClose} className="w-full">
                  <button className="w-full h-10 bg-white hover:bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink2)] text-[color:var(--cw-ink2)] font-dm-sans font-bold text-xs sm:text-sm rounded-xl transition-all duration-200 cursor-pointer">
                    View Shopping Bag
                  </button>
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </>
  );
}