import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";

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
  gstRate?: number;
}

interface CartState {
  items: CartItem[];
  couponCode: string;
  couponDiscount: number;
  shippingCharge: number | null;
  shippingMethod: "standard" | "express" | "founder";
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateItem: (id: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discount: number) => void;
  removeCoupon: () => void;
  setShippingCharge: (charge: number | null) => void;
  setShippingMethod: (method: "standard" | "express" | "founder") => void;
  getShippingCharge: () => number;
  subtotal: () => number;
  total: () => number;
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
        const catalogItem = PRODUCTS_CATALOG.find(p => p.id === item.productId);
        const gstRate = item.gstRate ?? catalogItem?.gstRate ?? 18;
        set((s) => ({ items: [...s.items, { ...item, id, gstRate }] }));
      },

      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      updateQuantity: (id, quantity) =>
        set((s) => ({
          items:
            quantity < 1
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) =>
                  i.id === id ? { ...i, quantity: Math.max(i.moq || 1, quantity) } : i
                ),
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

      removeCoupon: () => set({ couponCode: "", couponDiscount: 0 }),

      setShippingCharge: (charge) => set({ shippingCharge: charge }),

      setShippingMethod: (method) => set({ shippingMethod: method }),

      getShippingCharge: () => {
        const s = get();
        if (s.shippingCharge !== null) {
          return s.shippingCharge;
        }
        const sub = s.subtotal();
        const method = s.shippingMethod || "standard";
        if (method === "standard") {
          return sub >= 1000 ? 0 : 50;
        } else if (method === "express") {
          return sub >= 5000 ? 0 : 99;
        } else if (method === "founder") {
          return 25000;
        }
        return 50;
      },

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      total: () => {
        const s = get();
        const sub = s.subtotal();
        // Compute GST dynamically based on item-specific gstRate
        const gst = s.items
          .filter((i) => !i.gstExempt)
          .reduce((sum, i) => sum + (i.price * i.quantity) * ((i.gstRate || 18) / 100), 0);
        // If ALL items are free-shipping, force shipping to 0
        const allFreeShipping = s.items.length > 0 && s.items.every((i) => i.freeShipping);
        const shipping = allFreeShipping ? 0 : s.getShippingCharge();
        return sub + gst + shipping - s.couponDiscount;
      },

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "cw-cart" },
  ),
);
