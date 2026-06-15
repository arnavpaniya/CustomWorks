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
        const isPresent = get().productIds.includes(productId);
        if (isPresent) {
          set((s) => ({ productIds: s.productIds.filter((id) => id !== productId) }));
        } else {
          set((s) => ({ productIds: [...s.productIds, productId] }));
        }
      },
      addItem: (productId) => {
        if (!get().productIds.includes(productId)) {
          set((s) => ({ productIds: [...s.productIds, productId] }));
        }
      },
      removeItem: (productId) => {
        set((s) => ({ productIds: s.productIds.filter((id) => id !== productId) }));
      },
      hasItem: (productId) => {
        return get().productIds.includes(productId);
      },
      clearWishlist: () => set({ productIds: [] }),
    }),
    { name: "cw-wishlist" }
  )
);
