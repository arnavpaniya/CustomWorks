"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileText, Minus, Plus, ShoppingBag, Trash2, Tag, Truck, ShieldCheck, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";
import { useShippingMethods, useTaxConfig, ShippingMethodItem } from "@/lib/site-content";
import { toast } from "sonner";

interface ParsedSummary { options: string; artworks: string[]; needsHelp: boolean; specs: string }
function parseCustomSummary(summary?: string): ParsedSummary {
  const result: ParsedSummary = { options: "", artworks: [], needsHelp: false, specs: "" };
  if (!summary) return result;
  const options: string[] = [];
  for (const raw of summary.split(" | ")) {
    const part = raw.trim();
    if (part.startsWith("Artwork:")) result.artworks = part.slice(8).split(",").map((s) => s.trim()).filter(Boolean);
    else if (part.startsWith("ArtworkUrl:")) continue;
    else if (part === "Needs Design Help") result.needsHelp = true;
    else if (part.startsWith("Specs:")) result.specs = part.slice(6).trim();
    else options.push(part);
  }
  result.options = options.join(" | ");
  return result;
}

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    taxBreakdown,
    couponCode,
    couponDiscount,
    validateAndApplyCoupon,
    removeCoupon,
    shippingMethod,
    setShippingMethod,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState("");
  const shippingMethods = useShippingMethods();
  const taxConfig = useTaxConfig();
  const breakdown = taxBreakdown();

  const activeShippingMethods = shippingMethods.filter((m: ShippingMethodItem) => m.active);
  const selectedMethod = activeShippingMethods.find((m: ShippingMethodItem) => m.id === shippingMethod) || activeShippingMethods[0];
  const freeThreshold = selectedMethod?.freeAbove || 1000;
  const progressToFreeShipping = Math.min(100, Math.round((breakdown.subtotal / freeThreshold) * 100));
  const amountNeededForFree = Math.max(0, freeThreshold - breakdown.subtotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = validateAndApplyCoupon(couponInput);
    if (res.success) {
      toast.success(res.message);
      setCouponInput("");
    } else {
      toast.error(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    toast.info("Coupon removed.");
  };

  if (!items.length) return (
    <main className="min-h-[55vh] bg-[color:var(--cw-paper3)] px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-3xl border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] px-6 py-12 text-center sm:px-12">
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center border border-[color:var(--cw-line)] bg-[color:var(--cw-paper3)]"><ShoppingBag size={24}/></span>
        <p className="font-dm-sans text-[11px] font-bold uppercase tracking-[.18em] text-[#66645E]">Your next great idea starts here</p>
        <h1 className="mt-3 font-anton text-4xl uppercase leading-none text-[color:var(--cw-ink)] sm:text-5xl">The bag is empty</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#66645E]">Explore the print studio and make something that feels like yours.</p>
        <Link href="/products" className="mt-7 inline-flex"><Button variant="accent" size="lg" className="gap-2 rounded-none border border-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] font-dm-sans text-[color:var(--cw-ink)] shadow-[3px_3px_0_#171715] hover:bg-[#d5ff32]">Shop products <ArrowRight size={16}/></Button></Link>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-[color:var(--cw-paper3)] px-4 py-8 text-[color:var(--cw-ink)] sm:px-6 sm:py-12 lg:px-8 pb-24 lg:pb-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[color:var(--cw-line)] pb-5 sm:mb-9">
          <div><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.2em] text-[#6B675F]">CustomWorks / Your order</p><h1 className="mt-2 font-anton text-4xl uppercase leading-none sm:text-5xl">Shopping bag <span className="font-dm-sans text-base font-medium normal-case text-[#6B675F]">({items.length})</span></h1></div>
          <Link href="/products" className="text-xs font-bold uppercase tracking-wider underline decoration-[color:var(--cw-ink)]/30 underline-offset-4 hover:decoration-[color:var(--cw-ink)]">Continue shopping</Link>
        </div>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <section aria-label="Items in your bag" className="divide-y divide-[color:var(--cw-line)] border-y border-[color:var(--cw-line)] bg-[color:var(--cw-paper)]">
            {items.map((item) => {
              const summary = parseCustomSummary(item.customSummary);
              return <article key={item.id} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[136px_minmax(0,1fr)] sm:gap-6 sm:p-6">
                <div className="relative aspect-square overflow-hidden border border-[color:var(--cw-line)] bg-white">
                  <Image src={item.image || "/images/placeholder-product.jpg"} alt={item.name} fill sizes="(max-width:640px) 88px, 136px" className="object-contain p-2" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.16em] text-[#77736B]">Custom print</p><h2 className="mt-1 break-words font-anton text-xl uppercase leading-tight sm:text-2xl">{item.name}</h2></div>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name} from bag`} className="grid h-10 w-10 shrink-0 place-items-center border border-[color:var(--cw-line)] text-[#615E57] transition-colors hover:border-[color:var(--cw-ink)] hover:bg-[color:var(--cw-ink)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--cw-ink)]"><Trash2 size={16}/></button>
                  </div>
                  {item.variant && <p className="mt-2 text-xs font-semibold text-[#504D47]">{item.variant}</p>}
                  {(summary.options || summary.specs || summary.artworks.length > 0 || summary.needsHelp) && <div className="mt-3 space-y-1.5 text-xs leading-5 text-[#625F58]">
                    {summary.options && <p><span className="font-bold text-[color:var(--cw-ink)]">Options:</span> {summary.options}</p>}
                    {summary.specs && <p><span className="font-bold text-[color:var(--cw-ink)]">Specs:</span> {summary.specs}</p>}
                    {summary.artworks.map((file, i) => <p key={`${file}-${i}`} className="flex min-w-0 items-center gap-1.5"><FileText size={13} className="shrink-0"/><span className="truncate">{file}</span></p>)}
                    {summary.needsHelp && <p className="font-semibold">Design help requested</p>}
                  </div>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--cw-line)] pt-3">
                    <div className="flex items-center gap-2">
                      <div className="inline-flex h-10 items-center border border-[color:var(--cw-line)] bg-white" aria-label={`Quantity for ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => {
                            const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                            const moq = Math.max(1, Number(item.moq || 1));
                            updateQuantity(item.id, Math.max(moq, item.quantity - step));
                          }}
                          disabled={item.quantity <= (item.moq || 1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="grid h-10 w-10 place-items-center disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[color:var(--cw-paper3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[color:var(--cw-ink)]"
                        >
                          <Minus size={14}/>
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val)) updateQuantity(item.id, val);
                          }}
                          onBlur={() => {
                            const moq = Math.max(1, Number(item.moq || 1));
                            const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                            if (item.quantity < moq) {
                              updateQuantity(item.id, moq);
                            } else if (step > 1) {
                              const rem = (item.quantity - moq) % step;
                              if (rem !== 0) {
                                const snapped = item.quantity - rem + (rem >= step / 2 ? step : 0);
                                updateQuantity(item.id, Math.max(moq, snapped));
                              }
                            }
                          }}
                          min={item.moq || 1}
                          step={item.increment || (item as any).quantityIncrement || 1}
                          className="w-16 text-center font-mono text-sm font-bold border-x border-[color:var(--cw-line)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                            updateQuantity(item.id, item.quantity + step);
                          }}
                          aria-label={`Increase ${item.name} quantity`}
                          className="grid h-10 w-10 place-items-center hover:bg-[color:var(--cw-paper3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[color:var(--cw-ink)]"
                        >
                          <Plus size={14}/>
                        </button>
                      </div>
                      {((item.increment && item.increment > 1) || ((item as any).quantityIncrement && (item as any).quantityIncrement > 1)) ? (
                        <span className="text-[10px] text-[#77736B] font-mono">
                          (Batch of {item.increment || (item as any).quantityIncrement})
                        </span>
                      ) : null}
                    </div>
                    <p className="font-dm-sans text-sm font-bold tabular-nums sm:text-base">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              </article>;
            })}
          </section>
          <aside className="border border-[color:var(--cw-line)] bg-[color:var(--cw-paper)] p-5 sm:p-6 lg:sticky lg:top-24 space-y-5">
            <div>
              <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">The numbers</p>
              <h2 className="mt-1 font-anton text-2xl uppercase">Order summary</h2>
            </div>

            {/* Free Shipping Progress Bar */}
            <div className="p-3 bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs font-dm-sans">
                <span className="font-bold text-[color:var(--cw-ink)] flex items-center gap-1.5">
                  <Truck size={14} className="text-[#473BBA]" />
                  <span>{amountNeededForFree === 0 ? "FREE Delivery Unlocked! 🎉" : `Add ${formatPrice(amountNeededForFree)} for FREE Delivery`}</span>
                </span>
                <span className="font-bold text-[11px] text-[#77736B]">{progressToFreeShipping}%</span>
              </div>
              <div className="w-full bg-[#E8E2D5] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[color:var(--cw-lime)] h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressToFreeShipping}%` }}
                />
              </div>
            </div>

            {/* Shipping Options Selector */}
            {activeShippingMethods.length > 0 && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase font-dm-sans text-[#77736B] tracking-wider">
                  Select Shipping Method
                </label>
                <div className="space-y-1.5">
                  {activeShippingMethods.map((method: ShippingMethodItem) => {
                    const isSelected = (shippingMethod || "standard") === method.id;
                    const isFree = method.freeAbove && breakdown.subtotal >= method.freeAbove;
                    const cost = isFree ? 0 : method.price;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setShippingMethod(method.id)}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between text-xs ${
                          isSelected
                            ? "bg-white border-[color:var(--cw-ink)] shadow-xs"
                            : "bg-[color:var(--cw-paper2)] border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]"
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-[color:var(--cw-ink)] truncate">{method.name}</p>
                          {method.estimatedDays && (
                            <p className="text-[10px] text-[#77736B]">{method.estimatedDays}</p>
                          )}
                        </div>
                        <span className="font-bold font-mono shrink-0">
                          {cost === 0 ? (
                            <span className="text-emerald-700 font-extrabold">FREE</span>
                          ) : (
                            formatPrice(cost)
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Coupon Code Input & Applied State */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold uppercase font-dm-sans text-[#77736B] tracking-wider">
                Discount Coupon
              </label>
              {couponCode ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold font-mono">
                    <Tag size={13} />
                    <span>{couponCode}</span>
                    <span className="text-[10px] font-sans font-normal text-emerald-700">
                      (−{formatPrice(couponDiscount)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer flex items-center gap-0.5"
                  >
                    <X size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter Coupon (e.g. WELCOME10)"
                    className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-white border border-[color:var(--cw-line)] rounded-xl text-[color:var(--cw-ink)] focus:outline-none focus:border-[color:var(--cw-ink)]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[color:var(--cw-ink)] hover:bg-[#333] text-white font-dm-sans font-bold text-xs cursor-pointer transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            {/* Detailed Tax & Charges Breakdown */}
            <div className="space-y-2.5 border-y border-[color:var(--cw-line)] py-3.5 text-xs font-dm-sans">
              <div className="flex justify-between gap-3 text-[#625F58]">
                <span>{breakdown.pricesIncludeGst ? "Items Subtotal (Incl. GST)" : "Taxable Subtotal"}</span>
                <span className="font-semibold tabular-nums text-[color:var(--cw-ink)]">{formatPrice(breakdown.subtotal)}</span>
              </div>

              {breakdown.pricesIncludeGst && (
                <div className="flex justify-between gap-3 text-[#77736B] text-[11px]">
                  <span>Taxable Value (Excl. Tax)</span>
                  <span className="font-mono">{formatPrice(breakdown.taxableAmount)}</span>
                </div>
              )}

              {/* GST Breakdown (CGST + SGST or IGST) */}
              <div className="space-y-1 bg-[color:var(--cw-paper2)] p-2 rounded-lg border border-[#E8E2D5] text-[11px]">
                <div className="flex justify-between text-[#77736B]">
                  <span>CGST</span>
                  <span className="font-mono">{formatPrice(breakdown.cgst)}</span>
                </div>
                <div className="flex justify-between text-[#77736B]">
                  <span>SGST</span>
                  <span className="font-mono">{formatPrice(breakdown.sgst)}</span>
                </div>
                <div className="flex justify-between text-[color:var(--cw-ink)] font-bold border-t border-[#E8E2D5] pt-1 mt-1">
                  <span>Total GST ({breakdown.effectiveGstPct}% {breakdown.pricesIncludeGst ? "included" : "added"})</span>
                  <span className="font-mono">{formatPrice(breakdown.gstAmount)}</span>
                </div>
              </div>

              <div className="flex justify-between gap-3 text-[#625F58]">
                <span>Estimated Shipping</span>
                <span className="font-semibold tabular-nums text-[color:var(--cw-ink)]">
                  {breakdown.shipping === 0 ? <span className="text-emerald-700 font-bold">FREE</span> : formatPrice(breakdown.shipping)}
                </span>
              </div>

              {breakdown.discount > 0 && (
                <div className="flex justify-between gap-3 text-emerald-800 font-bold">
                  <span>Coupon Savings ({couponCode})</span>
                  <span className="tabular-nums font-mono">−{formatPrice(breakdown.discount)}</span>
                </div>
              )}

              <div className="flex justify-between gap-3 border-t border-[color:var(--cw-line)] pt-2.5 text-base font-bold text-[color:var(--cw-ink)]">
                <span>Total Amount</span>
                <span className="tabular-nums font-black font-mono">{formatPrice(breakdown.total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#77736B] leading-tight">
              <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
              <span>Inclusive of all GST. Instant B2B tax invoice generated upon order confirmation.</span>
            </div>

            <Link href="/checkout" className="block">
              <Button variant="accent" size="lg" className="h-12 w-full justify-between rounded-xl border border-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] px-4 font-dm-sans font-bold text-[color:var(--cw-ink)] shadow-[0_4px_16px_color-mix(in_srgb,var(--cw-lime)_35%,transparent)] hover:bg-[#d5ff32] cursor-pointer">
                <span>Continue to Checkout</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/products" className="block text-center text-xs font-bold uppercase tracking-wider underline decoration-[color:var(--cw-ink)]/30 underline-offset-4 hover:decoration-[color:var(--cw-ink)]">
              Keep Exploring Products
            </Link>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Quick Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[color:var(--cw-paper)]/95 backdrop-blur-md border-t border-[color:var(--cw-line)] p-3.5 shadow-[0_-8px_24px_rgba(23,23,21,0.08)]">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div>
            <p className="font-dm-sans text-[10px] uppercase font-bold text-[#77736B] tracking-wider">Estimated Total</p>
            <p className="font-dm-sans text-lg font-black text-[color:var(--cw-ink)] tabular-nums">{formatPrice(breakdown.total)}</p>
          </div>
          <Link href="/checkout" className="flex-1 max-w-[200px]">
            <Button variant="accent" size="lg" className="h-11 w-full justify-center gap-2 rounded-xl border border-[color:var(--cw-ink)] bg-[color:var(--cw-lime)] font-dm-sans font-bold text-xs text-[color:var(--cw-ink)] shadow-xs hover:bg-[#d5ff32] active:scale-98">
              <span>Checkout</span>
              <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
