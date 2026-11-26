"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/useAuth";

interface OrderPollerProps {
  orderId: string;
  initialStatus: string;
}

export default function OrderPoller({ orderId, initialStatus }: OrderPollerProps) {
  const verifiedRef = useRef(false);
  const { user } = useAuth();

  useEffect(() => {
    // Only poll if the order status is currently pending_payment
    if (initialStatus !== "pending_payment") return;

    console.log(`Setting up payment verification polling for order ${orderId}...`);
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

    const poll = async () => {
      if (verifiedRef.current) return;

      try {
        if (!user) return;
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };

        const res = await fetch(`${apiUrl}/orders/${encodeURIComponent(orderId)}/status`, {
          headers,
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.paymentStatus === "paid") {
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
  }, [orderId, initialStatus, user]);

  return null;
}
