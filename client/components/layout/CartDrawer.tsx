"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/cart.store";
import { Button } from "@/components/ui/button";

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
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-3xs cursor-pointer"
        />
      )}

      {/* Drawer Slider Panel */}
      {isOpen && (
        <motion.div
          ref={drawerRef}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 350, damping: 32 }}
          className="fixed top-0 right-0 bottom-0 w-full sm:w-[450px] bg-white/95 backdrop-blur-md border-l border-zinc-200 shadow-[0_-10px_40px_rgba(0,0,0,0.15)] z-[110] flex flex-col justify-between overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-brand-orange" />
              <h2 className="font-serif text-lg font-light text-brand-black">
                Shopping Bag <span className="font-sans font-bold text-xs bg-zinc-200 text-brand-black px-2 py-0.5 rounded-full ml-1">{itemsCount}</span>
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-brand-black hover:bg-zinc-100 rounded-full transition-all cursor-pointer"
              aria-label="Close cart drawer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 opacity-75">
                <div className="w-16 h-16 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center text-brand-muted">
                  <ShoppingBag size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-brand-black text-sm">Your bag is empty</h3>
                  <p className="text-xs text-brand-muted mt-1 max-w-[240px]">
                    Looks like you haven't added any custom prints to your bag yet.
                  </p>
                </div>
                <Link href="/products" onClick={onClose} className="w-full max-w-[200px]">
                  <Button variant="outline" className="w-full rounded-xl text-xs font-bold border-zinc-200 hover:border-brand-black">
                    Browse Catalogue
                  </Button>
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-zinc-50/40 border border-brand-border/60 rounded-2xl relative group hover:bg-zinc-50/80 transition-colors duration-200"
                >
                  {/* Item Image */}
                  <div className="w-20 h-20 bg-white border border-zinc-200/80 rounded-xl relative overflow-hidden shrink-0 flex items-center justify-center p-1">
                    <Image
                      src={item.image || "/images/placeholder-product.jpg"}
                      alt={item.name}
                      width={80}
                      height={80}
                      className="object-contain max-h-full max-w-full"
                    />
                  </div>

                  {/* Item Metadata */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-brand-black line-clamp-1">
                        {item.name}
                      </h4>
                      {item.variant && (
                        <p className="text-[10px] text-brand-muted mt-0.5 uppercase tracking-wider font-semibold">
                          Option: {item.variant}
                        </p>
                      )}
                      {item.customSummary && (
                        <p className="text-[9px] text-zinc-400 line-clamp-1 mt-0.5">
                          {item.customSummary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-zinc-200 rounded-lg bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 100)}
                          disabled={item.quantity <= (item.moq || 100)}
                          className="p-1 rounded text-zinc-400 hover:text-brand-black disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="text-[10px] font-black text-brand-black px-2 min-w-8 text-center select-none">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 100)}
                          className="p-1 rounded text-zinc-400 hover:text-brand-black cursor-pointer"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      {/* Item Total Price */}
                      <div className="text-right">
                        <span className="text-xs font-black text-brand-black">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-3 right-3 p-1.5 text-zinc-400 hover:text-red-500 hover:bg-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-transparent hover:border-zinc-200 shadow-2xs cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer Summaries */}
          {items.length > 0 && (
            <div className="p-6 border-t border-zinc-100 bg-zinc-50/50 space-y-4">
              <div className="space-y-1.5 text-xs text-brand-black font-semibold">
                <div className="flex justify-between">
                  <span className="text-brand-muted font-medium">Subtotal</span>
                  <span>{formatPrice(subtotal())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-muted font-medium">Standard Shipping</span>
                  <span>{formatPrice(getShippingCharge())}</span>
                </div>
                <div className="border-t border-zinc-200 mt-2 pt-2 flex justify-between text-sm font-black">
                  <span>Total (Inc. GST)</span>
                  <span className="text-brand-orange">{formatPrice(total())}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/checkout" onClick={onClose} className="w-full">
                  <Button className="w-full h-11 bg-brand-orange hover:bg-brand-orange/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] active:scale-[0.99]">
                    Secure Checkout
                    <ArrowRight size={14} className="stroke-[2.5]" />
                  </Button>
                </Link>
                <Link href="/cart" onClick={onClose} className="w-full">
                  <Button variant="outline" className="w-full h-11 border-zinc-200 text-brand-black hover:bg-white hover:border-brand-black rounded-xl font-bold">
                    View Shopping Bag
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </>
  );
}
