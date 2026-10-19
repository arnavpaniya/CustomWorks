"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/useAuth";

export default function InvoiceDownload({ orderId }: { orderId: string }) {
  const { user } = useAuth();

  const download = async () => {
    try {
      if (!user) throw new Error("Sign in to download this invoice.");
      const token = await user.getIdToken();
      const response = await fetch(`/api/invoices/${encodeURIComponent(orderId)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Invoice is unavailable.");
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `invoice-${orderId}`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to download invoice.");
    }
  };

  return (
    <Button onClick={download} variant="outline" size="sm" className="gap-1.5 bg-white font-bold">
      <Download size={14} /> Invoice
    </Button>
  );
}
