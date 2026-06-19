"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart.store";
import { toast } from "sonner";

interface ReorderButtonProps {
  items: any[];
  className?: string;
  size?: "sm" | "md" | "lg" | "default";
  variant?: "primary" | "outline" | "secondary" | "accent";
}

export default function ReorderButton({ items, className = "", size = "sm", variant = "primary" }: ReorderButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const cart = useCartStore();

  const handleReorder = async () => {
    try {
      setLoading(true);
      
      if (!items || !items.length) {
        toast.error("No items found to reorder.");
        return;
      }

      // Add each item to the cart
      items.forEach((item) => {
        const productId = item.productId || item.product || "";
        const name = item.productName || item.name || "Custom Product";
        const price = Number(item.unitPrice || item.price || 0);
        const quantity = Number(item.quantity || item.qty || 1);
        
        let variantStr = "Standard";
        if (typeof item.variant === "string") {
          variantStr = item.variant;
        } else if (item.variant && typeof item.variant === "object") {
          const parts = [item.variant.size, item.variant.color, item.variant.material].filter(Boolean);
          if (parts.length > 0) {
            variantStr = parts.join(" / ");
          }
        }

        const customSummary = item.customSummary || 
          (item.customization ? (
            typeof item.customization === "string" ? item.customization : 
            [item.customization.text, item.customization.fontStyle, item.customization.placement].filter(Boolean).join(" | ")
          ) : "");

        cart.addItem({
          productId,
          name,
          image: item.image || "/images/placeholder-product.jpg",
          price,
          quantity,
          variant: variantStr,
          customSummary,
          gstExempt: item.gstExempt || false,
          freeShipping: item.freeShipping || false,
          moq: item.moq || 1,
          gstRate: item.gstRate || 18,
        });
      });

      toast.success("Items copied to your cart! Redirecting...");
      
      // Small timeout to allow toast to show
      setTimeout(() => {
        router.push("/cart");
      }, 800);
    } catch (err) {
      console.error(err);
      toast.error("Failed to copy items to cart. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant as any}
      size={size as any}
      onClick={handleReorder}
      disabled={loading}
      className={`gap-1.5 font-bold shrink-0 ${className}`}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : (
        <RotateCcw size={14} />
      )}
      <span>Reorder</span>
    </Button>
  );
}
