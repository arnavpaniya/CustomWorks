"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface OrderPollerProps {
  orderId: string;
  initialStatus: string;
}

export default function OrderPoller({ orderId, initialStatus }: OrderPollerProps) {
  const router = useRouter();
  const verifiedRef = useRef(false);

  useEffect(() => {
    // Only poll if the order status is currently pending_payment
    if (initialStatus !== "pending_payment") return;

    console.log(`Setting up payment verification polling for order ${orderId}...`);
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";

    const poll = async () => {
      if (verifiedRef.current) return;

      try {
        const getCookie = (name: string) => {
          if (typeof document === 'undefined') return '';
          const value = `; ${document.cookie}`;
          const parts = value.split(`; ${name}=`);
          if (parts.length === 2) return parts.pop()?.split(';').shift() || '';
          return '';
        };
        
        const token = getCookie('customerToken');
        const headers: Record<string, string> = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const res = await fetch(`${apiUrl}/orders/${orderId}/verify-payment`, {
          headers,
          credentials: "include"
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.status === "PAID") {
            verifiedRef.current = true;
            toast.success("Payment verified successfully! Updating order details...");
            // Force a reload to fetch the full updated order page state
            setTimeout(() => {
              window.location.reload();
            }, 1500);
          }
        }
      } catch (err) {
        console.error("Failed to verify payment via polling:", err);
      }
    };

    // Run first verification immediately on mount
    poll();

    // Poll every 5 seconds
    const interval = setInterval(poll, 5000);

    return () => clearInterval(interval);
  }, [orderId, initialStatus, router]);

  return null;
}
