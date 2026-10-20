"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, FileText, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";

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
  const { items, removeItem, updateQuantity, subtotal, total, getShippingCharge, couponCode, couponDiscount } = useCartStore();
  const sub = subtotal();
  const gst = items.filter((item) => !item.gstExempt).reduce((sum, item) => sum + item.price * item.quantity * ((item.gstRate || 18) / 100), 0);
  const freeShipping = items.length > 0 && items.every((item) => item.freeShipping);
  const shipping = freeShipping ? 0 : getShippingCharge();

  if (!items.length) return (
    <main className="min-h-[55vh] bg-[#F5F0E6] px-4 py-14 sm:py-20">
      <section className="mx-auto max-w-3xl border border-[#DED8CC] bg-[#FBF7EF] px-6 py-12 text-center sm:px-12">
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center border border-[#DED8CC] bg-[#F5F0E6]"><ShoppingBag size={24}/></span>
        <p className="font-dm-sans text-[11px] font-bold uppercase tracking-[.18em] text-[#66645E]">Your next great idea starts here</p>
        <h1 className="mt-3 font-anton text-4xl uppercase leading-none text-[#171715] sm:text-5xl">The bag is empty</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#66645E]">Explore the print studio and make something that feels like yours.</p>
        <Link href="/products" className="mt-7 inline-flex"><Button variant="accent" size="lg" className="gap-2 rounded-none border border-[#171715] bg-[#C9FF00] font-dm-sans text-[#171715] shadow-[3px_3px_0_#171715] hover:bg-[#d5ff32]">Shop products <ArrowRight size={16}/></Button></Link>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#F5F0E6] px-4 py-8 text-[#171715] sm:px-6 sm:py-12 lg:px-8 pb-24 lg:pb-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#DED8CC] pb-5 sm:mb-9">
          <div><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.2em] text-[#6B675F]">CustomWorks / Your order</p><h1 className="mt-2 font-anton text-4xl uppercase leading-none sm:text-5xl">Shopping bag <span className="font-dm-sans text-base font-medium normal-case text-[#6B675F]">({items.length})</span></h1></div>
          <Link href="/products" className="text-xs font-bold uppercase tracking-wider underline decoration-[#171715]/30 underline-offset-4 hover:decoration-[#171715]">Continue shopping</Link>
        </div>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <section aria-label="Items in your bag" className="divide-y divide-[#DED8CC] border-y border-[#DED8CC] bg-[#FBF7EF]">
            {items.map((item) => {
              const summary = parseCustomSummary(item.customSummary);
              return <article key={item.id} className="grid grid-cols-[88px_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[136px_minmax(0,1fr)] sm:gap-6 sm:p-6">
                <div className="relative aspect-square overflow-hidden border border-[#DED8CC] bg-white">
                  <Image src={item.image || "/images/placeholder-product.jpg"} alt={item.name} fill sizes="(max-width:640px) 88px, 136px" className="object-contain p-2" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.16em] text-[#77736B]">Custom print</p><h2 className="mt-1 break-words font-anton text-xl uppercase leading-tight sm:text-2xl">{item.name}</h2></div>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name} from bag`} className="grid h-10 w-10 shrink-0 place-items-center border border-[#DED8CC] text-[#615E57] transition-colors hover:border-[#171715] hover:bg-[#171715] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]"><Trash2 size={16}/></button>
                  </div>
                  {item.variant && <p className="mt-2 text-xs font-semibold text-[#504D47]">{item.variant}</p>}
                  {(summary.options || summary.specs || summary.artworks.length > 0 || summary.needsHelp) && <div className="mt-3 space-y-1.5 text-xs leading-5 text-[#625F58]">
                    {summary.options && <p><span className="font-bold text-[#171715]">Options:</span> {summary.options}</p>}
                    {summary.specs && <p><span className="font-bold text-[#171715]">Specs:</span> {summary.specs}</p>}
                    {summary.artworks.map((file, i) => <p key={`${file}-${i}`} className="flex min-w-0 items-center gap-1.5"><FileText size={13} className="shrink-0"/><span className="truncate">{file}</span></p>)}
                    {summary.needsHelp && <p className="font-semibold">Design help requested</p>}
                  </div>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DED8CC] pt-3">
                    <div className="inline-flex h-10 items-center border border-[#DED8CC] bg-white" aria-label={`Quantity for ${item.name}`}>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= (item.moq || 1)} aria-label={`Decrease ${item.name} quantity`} className="grid h-10 w-10 place-items-center disabled:cursor-not-allowed disabled:opacity-40 hover:bg-[#F5F0E6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#171715]"><Minus size={14}/></button>
                      <span aria-live="polite" className="min-w-9 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`} className="grid h-10 w-10 place-items-center hover:bg-[#F5F0E6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#171715]"><Plus size={14}/></button>
                    </div>
                    <p className="font-dm-sans text-sm font-bold tabular-nums sm:text-base">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              </article>;
            })}
          </section>
          <aside className="border border-[#DED8CC] bg-[#FBF7EF] p-5 sm:p-6 lg:sticky lg:top-24">
            <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">The numbers</p>
            <h2 className="mt-1 font-anton text-2xl uppercase">Order summary</h2>
            <div className="mt-5 space-y-3 border-y border-[#DED8CC] py-4 text-sm">
              <div className="flex justify-between gap-3"><span className="text-[#625F58]">Subtotal</span><span className="font-semibold tabular-nums">{formatPrice(sub)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-[#625F58]">GST</span><span className="font-semibold tabular-nums">{formatPrice(gst)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-[#625F58]">Shipping</span><span className="font-semibold tabular-nums">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
              {couponDiscount > 0 && <div className="flex justify-between gap-3 text-[#3F4D00]"><span>Discount{couponCode ? ` (${couponCode})` : ""}</span><span className="font-semibold tabular-nums">−{formatPrice(couponDiscount)}</span></div>}
              <div className="flex justify-between gap-3 border-t border-[#DED8CC] pt-3 text-base font-bold"><span>Total</span><span className="tabular-nums">{formatPrice(total())}</span></div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-[#77736B]">Shipping and final charges are confirmed at checkout. Payment is securely processed through Razorpay.</p>
            <Link href="/checkout" className="mt-5 block"><Button variant="accent" size="lg" className="h-12 w-full justify-between rounded-none border border-[#171715] bg-[#C9FF00] px-4 font-dm-sans font-bold text-[#171715] shadow-[3px_3px_0_#171715] hover:bg-[#d5ff32]">Continue to checkout <ArrowRight size={16}/></Button></Link>
            <Link href="/products" className="mt-4 block text-center text-xs font-bold uppercase tracking-wider underline decoration-[#171715]/30 underline-offset-4 hover:decoration-[#171715]">Keep exploring</Link>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Quick Checkout Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FBF7EF]/95 backdrop-blur-md border-t border-[#DED8CC] p-3.5 shadow-[0_-8px_24px_rgba(23,23,21,0.08)]">
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div>
            <p className="font-dm-sans text-[10px] uppercase font-bold text-[#77736B] tracking-wider">Estimated Total</p>
            <p className="font-dm-sans text-lg font-black text-[#171715] tabular-nums">{formatPrice(total())}</p>
          </div>
          <Link href="/checkout" className="flex-1 max-w-[200px]">
            <Button variant="accent" size="lg" className="h-11 w-full justify-center gap-2 rounded-xl border border-[#171715] bg-[#C9FF00] font-dm-sans font-bold text-xs text-[#171715] shadow-xs hover:bg-[#d5ff32] active:scale-98">
              <span>Checkout</span>
              <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
