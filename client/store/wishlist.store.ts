import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  toggleItem: (productId: string) => void;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  hasItem: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      toggleItem: (productId) => {
        if (!productId) return;
        const norm = String(productId).toLowerCase().trim();
        const isPresent = get().productIds.some((id) => String(id).toLowerCase().trim() === norm);
        if (isPresent) {
          set((s) => ({
            productIds: s.productIds.filter((id) => String(id).toLowerCase().trim() !== norm),
          }));
        } else {
          set((s) => ({ productIds: [...s.productIds, String(productId).trim()] }));
        }
      },
      addItem: (productId) => {
        if (!productId) return;
        const norm = String(productId).toLowerCase().trim();
        if (!get().productIds.some((id) => String(id).toLowerCase().trim() === norm)) {
          set((s) => ({ productIds: [...s.productIds, String(productId).trim()] }));
        }
      },
      removeItem: (productId) => {
        if (!productId) return;
        const norm = String(productId).toLowerCase().trim();
        set((s) => ({
          productIds: s.productIds.filter((id) => String(id).toLowerCase().trim() !== norm),
        }));
      },
      hasItem: (productId) => {
        if (!productId) return false;
        const norm = String(productId).toLowerCase().trim();
        return get().productIds.some((id) => String(id).toLowerCase().trim() === norm);
      },
      clearWishlist: () => set({ productIds: [] }),
    }),
    { name: "cw-wishlist" }
  )
);
