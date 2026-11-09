import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { getCachedSiteContent, getStoreProduct } from "@/lib/site-content";
import { calculatePricing } from "@/lib/pricing-engine";

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  variant?: string;
  customSummary?: string;
  designPreviewUrl?: string;
  gstExempt?: boolean;
  freeShipping?: boolean;
  moq?: number;
  increment?: number;
  quantityIncrement?: number;
  gstRate?: number;
}

export interface TaxBreakdown {
  subtotal: number;
  taxableAmount: number;
  pricesIncludeGst: boolean;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  shipping: number;
  discount: number;
  total: number;
  effectiveGstPct: number;
}

interface CartState {
  items: CartItem[];
  couponCode: string;
  couponDiscount: number;
  shippingCharge: number | null;
  shippingMethod: string;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateItem: (id: string, updates: Partial<CartItem>) => void;
  recalculateCartPrices: () => void;
  clearCart: () => void;
  applyCoupon: (code: string, discount: number) => void;
  validateAndApplyCoupon: (code: string) => { success: boolean; message: string; discount?: number };
  removeCoupon: () => void;
  setShippingCharge: (charge: number | null) => void;
  setShippingMethod: (method: string) => void;
  getShippingCharge: () => number;
  subtotal: () => number;
  total: () => number;
  taxBreakdown: () => TaxBreakdown;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: "",
      couponDiscount: 0,
      shippingCharge: null,
      shippingMethod: "standard",

      addItem: (item) => {
        const id = `${item.productId}-${item.variantId ?? "default"}-${Date.now()}`;
        const catalogItem = getStoreProduct(item.productId) || PRODUCTS_CATALOG.find(p => p.id === item.productId || p.slug === item.productId);
        const dynamicGst = Number(getCachedSiteContent()?.variables?.gst_percent) || 18;
        const gstRate = item.gstRate ?? catalogItem?.gstRate ?? dynamicGst;
        const firstTierMin = catalogItem?.priceTiers && catalogItem.priceTiers.length > 0 ? Number(catalogItem.priceTiers[0].min) : undefined;
        const moq = Math.max(1, Number(item.moq ?? catalogItem?.moq ?? (firstTierMin !== undefined && Number.isFinite(firstTierMin) ? firstTierMin : 1)));
        const increment = Math.max(1, Number(item.increment ?? (item as any).quantityIncrement ?? catalogItem?.increment ?? (catalogItem as any)?.quantityIncrement ?? 1));
        let quantity = Math.max(moq, item.quantity);
        if (increment > 1) {
          const remainder = (quantity - moq) % increment;
          if (remainder !== 0) {
            quantity = quantity - remainder + (remainder >= increment / 2 ? increment : 0);
            if (quantity < moq) quantity = moq;
          }
        }
        let price = item.price;
        if (catalogItem) {
          const pricing = calculatePricing(catalogItem as any, item.variantId, quantity);
          if (pricing && pricing.unitPrice > 0) {
            price = pricing.unitPrice;
          }
        }
        set((s) => ({
          items: [...s.items, { ...item, id, gstRate, moq, increment, quantityIncrement: increment, quantity, price }]
        }));
      },

      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      updateQuantity: (id, quantity) =>
        set((s) => ({
          items:
            quantity < 1
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => {
                  if (i.id !== id) return i;
                  const catalogItem = getStoreProduct(i.productId) || PRODUCTS_CATALOG.find(p => p.id === i.productId || p.slug === i.productId);
                  const firstTierMin = catalogItem?.priceTiers && catalogItem.priceTiers.length > 0 ? Number(catalogItem.priceTiers[0].min) : undefined;
                  const moq = Math.max(1, Number(i.moq ?? catalogItem?.moq ?? (firstTierMin !== undefined && Number.isFinite(firstTierMin) ? firstTierMin : 1)));
                  const inc = Math.max(1, Number(i.increment ?? (i as any).quantityIncrement ?? catalogItem?.increment ?? (catalogItem as any)?.quantityIncrement ?? 1));
                  let validQty = Math.max(moq, quantity);
                  if (inc > 1) {
                    const remainder = (validQty - moq) % inc;
                    if (remainder !== 0) {
                      validQty = validQty - remainder + (remainder >= inc / 2 ? inc : 0);
                      if (validQty < moq) validQty = moq;
                    }
                  }
                  let updatedPrice = i.price;
                  if (catalogItem) {
                    const pricing = calculatePricing(catalogItem as any, i.variantId, validQty);
                    if (pricing && pricing.unitPrice > 0) {
                      updatedPrice = pricing.unitPrice;
                    }
                  }
                  return {
                    ...i,
                    quantity: validQty,
                    moq,
                    increment: inc,
                    quantityIncrement: inc,
                    price: updatedPrice
                  };
                }),
        })),

      recalculateCartPrices: () =>
        set((s) => ({
          items: s.items.map((i) => {
            const catalogItem = getStoreProduct(i.productId) || PRODUCTS_CATALOG.find(p => p.id === i.productId || p.slug === i.productId);
            const firstTierMin = catalogItem?.priceTiers && catalogItem.priceTiers.length > 0 ? Number(catalogItem.priceTiers[0].min) : undefined;
            const moq = Math.max(1, Number(i.moq ?? catalogItem?.moq ?? (firstTierMin !== undefined && Number.isFinite(firstTierMin) ? firstTierMin : 1)));
            const inc = Math.max(1, Number(catalogItem?.increment ?? (catalogItem as any)?.quantityIncrement ?? i.increment ?? (i as any).quantityIncrement ?? 1));
            let validQty = Math.max(moq, i.quantity);
            if (inc > 1) {
              const remainder = (validQty - moq) % inc;
              if (remainder !== 0) {
                validQty = validQty - remainder + (remainder >= inc / 2 ? inc : 0);
                if (validQty < moq) validQty = moq;
              }
            }
            let updatedPrice = i.price;
            if (catalogItem) {
              const pricing = calculatePricing(catalogItem as any, i.variantId, validQty);
              if (pricing && pricing.unitPrice > 0) {
                updatedPrice = pricing.unitPrice;
              }
            }
            return {
              ...i,
              quantity: validQty,
              moq,
              increment: inc,
              quantityIncrement: inc,
              price: updatedPrice
            };
          }),
        })),

      updateItem: (id, updates) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, ...updates } : i
          ),
        })),

      clearCart: () => set({ items: [], couponCode: "", couponDiscount: 0, shippingCharge: null, shippingMethod: "standard" }),

      applyCoupon: (code, discount) =>
        set({ couponCode: code, couponDiscount: discount }),

      validateAndApplyCoupon: (code: string) => {
        const clean = code.trim().toUpperCase();
        if (!clean) {
          return { success: false, message: "Please enter a valid coupon code." };
        }
        const s = get();
        const content = getCachedSiteContent();
        const sub = s.subtotal();

        const availableCoupons = content.coupons && content.coupons.length > 0
          ? content.coupons
          : [
              { id: "c1", code: "WELCOME10", discountType: "percentage" as const, discountValue: 10, minOrder: 500, maxDiscount: 500, active: true },
              { id: "c2", code: "BULK500", discountType: "flat" as const, discountValue: 500, minOrder: 3000, maxDiscount: 500, active: true },
              { id: "c3", code: "FESTIVE15", discountType: "percentage" as const, discountValue: 15, minOrder: 1500, maxDiscount: 1000, active: true },
              { id: "c4", code: "FREESHIP", discountType: "flat" as const, discountValue: 50, minOrder: 500, maxDiscount: 50, active: true },
            ];

        const coupon = availableCoupons.find((c) => c.code.toUpperCase() === clean);
        if (!coupon) {
          return { success: false, message: `Coupon code '${clean}' is invalid or expired.` };
        }
        if (!coupon.active) {
          return { success: false, message: `Coupon code '${clean}' is currently inactive.` };
        }
        if (coupon.minOrder && sub < coupon.minOrder) {
          return { success: false, message: `Minimum order value of ₹${coupon.minOrder} required for '${clean}'.` };
        }

        let discount = 0;
        if (coupon.discountType === "percentage") {
          discount = Math.round((sub * coupon.discountValue) / 100);
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        } else {
          discount = coupon.discountValue;
        }

        discount = Math.min(discount, sub);
        set({ couponCode: clean, couponDiscount: discount });
        return { success: true, message: `Coupon '${clean}' applied! Saved ₹${discount}`, discount };
      },

      removeCoupon: () => set({ couponCode: "", couponDiscount: 0 }),

      setShippingCharge: (charge) => set({ shippingCharge: charge }),

      setShippingMethod: (method) => set({ shippingMethod: method }),

      getShippingCharge: () => {
        const s = get();
        if (s.shippingCharge !== null) {
          return s.shippingCharge;
        }
        const sub = s.subtotal();
        const content = getCachedSiteContent();
        const methods = content.shippingMethods || [];
        const methodId = s.shippingMethod || "standard";
        const matched = methods.find(m => m.id === methodId);

        if (matched) {
          if (matched.freeAbove && sub >= matched.freeAbove) return 0;
          return Number(matched.price) || 0;
        }

        const minFreeShipping = Number(content?.variables?.min_order_free_shipping) || 1000;
        const stdFee = Number(content?.variables?.standard_delivery_fee) || 50;

        if (methodId === "standard") {
          return sub >= minFreeShipping ? 0 : stdFee;
        } else if (methodId === "express") {
          return sub >= 5000 ? 0 : 150;
        }
        return stdFee;
      },

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      total: () => {
        const s = get();
        return s.taxBreakdown().total;
      },

      taxBreakdown: () => {
        const s = get();
        const sub = s.subtotal();
        const content = getCachedSiteContent();
        const dynamicGst = Number(content?.variables?.gst_percent) || 18;
        const pricesIncludeGst = content?.taxConfig?.pricesIncludeGst !== false;

        let totalTaxable = 0;
        let gstAmount = 0;

        s.items.forEach((item) => {
          const lineTotal = item.price * item.quantity;
          if (item.gstExempt) {
            totalTaxable += lineTotal;
            return;
          }
          const rate = (item.gstRate ?? dynamicGst) / 100;
          if (pricesIncludeGst) {
            const itemGst = rate > 0 ? (lineTotal * rate) / (1 + rate) : 0;
            const itemTaxable = lineTotal - itemGst;
            totalTaxable += itemTaxable;
            gstAmount += itemGst;
          } else {
            const itemGst = lineTotal * rate;
            totalTaxable += lineTotal;
            gstAmount += itemGst;
          }
        });

        const allFreeShipping = s.items.length > 0 && s.items.every((i) => i.freeShipping);
        const shipping = allFreeShipping ? 0 : s.getShippingCharge();
        const discount = s.couponDiscount || 0;

        const cgst = Math.round((gstAmount / 2) * 100) / 100;
        const sgst = Math.round((gstAmount / 2) * 100) / 100;
        const igst = Math.round(gstAmount * 100) / 100;

        const finalTotal = pricesIncludeGst
          ? Math.max(0, Math.round((sub + shipping - discount) * 100) / 100)
          : Math.max(0, Math.round((sub + gstAmount + shipping - discount) * 100) / 100);

        return {
          subtotal: Math.round(sub * 100) / 100,
          taxableAmount: Math.round(totalTaxable * 100) / 100,
          pricesIncludeGst,
          gstAmount: Math.round(gstAmount * 100) / 100,
          cgst,
          sgst,
          igst,
          shipping: Math.round(shipping * 100) / 100,
          discount: Math.round(discount * 100) / 100,
          total: finalTotal,
          effectiveGstPct: totalTaxable > 0 ? Math.round((gstAmount / totalTaxable) * 100) : dynamicGst
        };
      },

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "cw-cart" },
  ),
);
