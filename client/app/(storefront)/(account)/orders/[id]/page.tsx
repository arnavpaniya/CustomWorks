"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ChevronRight, Download, MessageSquare, Package, Truck, CheckCircle, Clock, Factory, AlertCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import ReorderButton from "@/components/common/ReorderButton";
import OrderPoller from "@/components/common/OrderPoller";
import InvoiceDownload from "@/components/common/InvoiceDownload";
import { CONTACT_EMAIL } from "@/config/contact";
import { useAuth } from "@/lib/useAuth";

const ORDER_STATUSES = [
  { key: "order_received", label: "Order Received", icon: Clock, desc: "Payment completed successfully" },
  { key: "processing", label: "Processing", icon: Factory, desc: "Order confirmed & processing" },
  { key: "artwork_review", label: "Artwork Review", icon: RefreshCw, desc: "Design files under review" },
  { key: "approved_for_printing", label: "Approved for Printing", icon: CheckCircle, desc: "Ready for printing production" },
  { key: "printing_in_progress", label: "Printing in Progress", icon: Factory, desc: "Production queue" },
  { key: "packed", label: "Packed", icon: Package, desc: "Packaged & sealed" },
  { key: "dispatched", label: "Dispatched", icon: Truck, desc: "Shipped & out for delivery" },
  { key: "delivered", label: "Delivered", icon: CheckCircle, desc: "Order delivered safely" },
];

function safeHttpsUrl(value?: string) {
  try {
    const url = new URL(value || '');
    return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}

const statusConfig: Record<string, { label: string; variant: "default" | "success" | "warning" | "error" | "muted" }> = {
  pending_payment: { label: "Pending Payment", variant: "warning" },
  order_received: { label: "Order Received", variant: "default" },
  processing: { label: "Processing", variant: "warning" },
  artwork_review: { label: "Artwork Review", variant: "warning" },
  approved_for_printing: { label: "Approved for Printing", variant: "success" },
  printing_in_progress: { label: "Printing in Progress", variant: "warning" },
  packed: { label: "Packed", variant: "warning" },
  dispatched: { label: "Dispatched", variant: "success" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "error" },
  processing_order: { label: "Processing Order", variant: "warning" }
};



export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [orderLoading, setOrderLoading] = useState(true);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

  useEffect(() => {
    let cancelled = false;
    const loadOrder = async () => {
      if (authLoading) return;
      if (!user) {
        setError("Sign in to view this order.");
        setOrderLoading(false);
        return;
      }
      try {
        const token = await user.getIdToken();
        const res = await fetch(`${apiUrl}/orders/public/${encodeURIComponent(id)}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store"
        });
        const result = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(result?.code === "CUSTOMER_EMAIL_NOT_VERIFIED"
            ? "Verify your email address to view your orders. Check your inbox for Firebase's verification email."
            : `Order #${id} not found.`);
        }
        if (!cancelled) setOrder(result);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to connect to the server. Please try again later.");
      } finally {
        if (!cancelled) setOrderLoading(false);
      }
    };
    void loadOrder();
    return () => { cancelled = true; };
  }, [apiUrl, authLoading, id, user]);

  if (orderLoading) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-center text-brand-muted">Loading order details...</div>;
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-black text-brand-black mb-2 font-display font-bold">Order Not Found</h1>
        <p className="text-brand-muted mb-6">{error || "This order details page is not available."}</p>
        <Link href="/dashboard">
          <Button variant="primary">Back to Account</Button>
        </Link>
      </div>
    );
  }

  // Format date safely
  const dateStr = order.date
    ? new Date(order.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "N/A";

  const hasInvoice = !!(order.swipeInvoiceUrl || order.invoiceUrl);
  
  // Invoice Lock: Until an invoice is uploaded, status displayed to customer is "Processing Order"
  // Exception: If payment is pending, show "Pending Payment"
  const currentStatusKey = (order.status === 'pending_payment') 
    ? 'pending_payment' 
    : (hasInvoice ? order.status : 'processing_order');
  const orderStatus = statusConfig[currentStatusKey] ?? { label: "Processing Order", variant: "warning" };

  // Calculate timeline events dynamically
  const hasInitialArtwork = order.items?.some((item: any) => {
    const summary = item.customSummary || item.customization || "";
    return summary.includes("ArtworkUrl:") || summary.includes("Artwork:");
  });

  const firstArtworkReviewDate = order.artworkReview?.[0]?.uploadedAt || order.artworkReview?.[0]?.createdAt;

  const timelineEvents = [
    { 
      label: "Order Placed", 
      date: order.date, 
      completed: true 
    },
    { 
      label: "Invoice Uploaded", 
      date: order.statusHistory?.find((h: any) => h.note?.toLowerCase().includes("invoice") || h.status === 'invoice_uploaded')?.changedAt || null, 
      completed: hasInvoice 
    },
    { 
      label: "Artwork Uploaded", 
      date: order.artworkReview?.find((r: any) => r.type === 'designer_revised')?.uploadedAt || firstArtworkReviewDate || (hasInitialArtwork ? order.date : null),
      completed: hasInitialArtwork || 
                 !!order.artworkReview?.length || 
                 !!order.artworkReview?.some((r: any) => r.approvedAt || r.whatsappScreenshotUrl) || 
                 ['approved_for_printing', 'printing_in_progress', 'packed', 'dispatched', 'delivered'].includes(order.status)
    },
    { 
      label: "Artwork Approved", 
      date: order.artworkReview?.find((r: any) => r.approvedAt)?.approvedAt || null,
      completed: !!order.artworkReview?.some((r: any) => r.approvedAt || r.whatsappScreenshotUrl) || ['approved_for_printing', 'printing_in_progress', 'packed', 'dispatched', 'delivered'].includes(order.status)
    },
    { 
      label: "Printing Started", 
      date: order.statusHistory?.find((h: any) => h.status === 'printing_in_progress')?.changedAt || null,
      completed: ['printing_in_progress', 'packed', 'dispatched', 'delivered'].includes(order.status)
    },
    { 
      label: "Dispatched", 
      date: order.statusHistory?.find((h: any) => h.status === 'dispatched')?.changedAt || null,
      completed: ['dispatched', 'delivered'].includes(order.status)
    },
    { 
      label: "Delivered", 
      date: order.statusHistory?.find((h: any) => h.status === 'delivered')?.changedAt || null,
      completed: order.status === 'delivered'
    }
  ];

  const orderItems = order.items || [];
  const subtotal = order.pricing?.subtotal ?? 0;
  const gst = order.pricing?.gst ?? 0;
  const shippingCharge = order.pricing?.shippingCharge ?? 0;
  const totalAmount = order.pricing?.totalAmount ?? 0;

  // Address assembly
  const addressParts = [
    order.shippingAddress?.name,
    order.shippingAddress?.phone ? `(${order.shippingAddress.phone})` : "",
    order.shippingAddress?.line1,
    order.shippingAddress?.line2,
    order.shippingAddress?.city,
    order.shippingAddress?.state,
    order.shippingAddress?.pincode,
  ].filter(Boolean);
  const formattedAddress = addressParts.join(", ");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-brand-muted mb-6" aria-label="Breadcrumb">
        <Link href="/dashboard" className="hover:text-brand-black">Account</Link>
        <ChevronRight size={12} />
        <Link href="/orders" className="hover:text-brand-black">Orders</Link>
        <ChevronRight size={12} />
        <span className="text-brand-black font-medium">#{order.id}</span>
      </nav>

      <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-brand-black font-bold">Order #{order.id}</h1>
            <Badge variant={orderStatus.variant}>{orderStatus.label}</Badge>
          </div>
          <p className="text-sm text-brand-muted mt-1">Placed on {dateStr}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Reorder Button */}
          <ReorderButton items={orderItems} variant="outline" size="sm" />
          
          {hasInvoice && (
            <InvoiceDownload orderId={order.id} />
          )}
          <Link
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Modify request for Order #${order.id}`)}&body=${encodeURIComponent(`Hi CustomWorks,\n\nI need to modify Order #${order.id}.`)}`}
          >
            <Button variant="primary" size="sm" className="gap-1.5 font-bold">
              <MessageSquare size={14} /> Modify Request
            </Button>
          </Link>
        </div>
      </div>

      {/* Invoice pending team confirmation alert */}
      {!hasInvoice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-sm text-amber-800 mb-6">
          <Clock className="shrink-0 text-amber-500 mt-0.5" size={18} />
          <div>
            <p className="font-semibold">Processing Order</p>
            <p className="text-xs text-amber-700 mt-0.5">Your order is being reviewed by our team. The official invoice will be available for download once confirmed.</p>
          </div>
        </div>
      )}

      {/* Order Activity Timeline */}
      <div className="bg-white rounded-2xl border border-brand-border p-6 mb-6 shadow-sm">
        <h2 className="font-bold text-brand-black mb-6 text-lg font-display">Order Timeline</h2>
        <div className="relative border-l-2 border-brand-border ml-3 pl-6 space-y-6">
          {timelineEvents.map((event, i) => (
            <div key={i} className="relative">
              <div className={`absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 bg-white flex items-center justify-center ${
                event.completed ? "border-green-500 bg-green-500" : "border-brand-border"
              }`}>
                {event.completed && <CheckCircle size={10} className="text-white bg-green-500 rounded-full" />}
              </div>
              <div>
                <p className={`text-sm font-semibold ${event.completed ? "text-brand-black" : "text-brand-muted"}`}>
                  {event.label}
                </p>
                {event.completed && event.date && (
                  <p className="text-[10px] text-brand-muted mt-0.5">
                    {new Date(event.date).toLocaleString("en-IN")}
                  </p>
                )}
                {!event.completed && (
                  <p className="text-[10px] text-zinc-400 mt-0.5">Pending</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Artwork Reviews & Revisions Details */}
      {order.artworkReview && order.artworkReview.length > 0 && (
        <div className="bg-white rounded-2xl border border-brand-border p-6 mb-6 shadow-sm">
          <h2 className="font-bold text-brand-black mb-4 text-lg font-display">Artwork Revisions & Approval</h2>
          <div className="space-y-4">
            {order.artworkReview.map((rev: any, idx: number) => (
              <div key={idx} className="border-b border-brand-border last:border-b-0 pb-4 last:pb-0">
                <h4 className="text-sm font-bold text-brand-black mb-2">{rev.productName}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {rev.revisedArtworkUrl && (
                    <div className="bg-brand-surface p-3 rounded-xl border border-brand-border">
                      <span className="text-brand-muted block font-semibold mb-1">Revised Artwork File:</span>
                      <a href={`${apiUrl}${rev.revisedArtworkUrl}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="text-brand-orange font-bold hover:underline flex items-center gap-1">
                        <Download size={12} /> Download Revised File
                      </a>
                      {rev.notes && <p className="text-[11px] text-gray-500 mt-2 font-mono">Designer Notes: {rev.notes}</p>}
                    </div>
                  )}
                  {rev.whatsappScreenshotUrl && (
                    <div className="bg-brand-surface p-3 rounded-xl border border-brand-border">
                      <span className="text-brand-muted block font-semibold mb-1">WhatsApp Approval Screenshot:</span>
                      <a href={`${apiUrl}${rev.whatsappScreenshotUrl}`} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="text-brand-orange font-bold hover:underline flex items-center gap-1">
                        <Download size={12} /> View Screenshot
                      </a>
                      {rev.approvedAt && (
                        <p className="text-[11px] text-gray-500 mt-2">
                          Approved on: {new Date(rev.approvedAt).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shipment Tracking details */}
      {order.trackingNumber && (
        <div className="bg-white rounded-2xl border border-brand-border p-6 mb-6 shadow-sm">
          <h2 className="font-bold text-brand-black mb-3 text-lg font-display">Shipment Tracking</h2>
          <p className="text-sm text-brand-muted mb-4">
            Your order has been dispatched! Tracking Number: <span className="font-semibold text-brand-black">{order.trackingNumber}</span>
          </p>
          {safeHttpsUrl(order.trackingUrl) && (
            <Link href={safeHttpsUrl(order.trackingUrl)!} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="gap-1.5 font-bold">
                <Truck size={14} className="text-brand-orange" /> Track Shipment
              </Button>
            </Link>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="bg-white rounded-2xl border border-brand-border p-6 shadow-sm">
          <h2 className="font-bold text-brand-black mb-4 text-lg font-display">Items Ordered</h2>
          <div className="space-y-4">
            {orderItems.map((item: any, i: number) => {
              const qty = item.quantity ?? item.qty ?? 1;
              const price = item.price ?? item.unitPrice ?? 0;
              const itemTotal = price * qty;
              const variant = item.variant ?? "";
              const customization = item.customSummary ?? item.customization ?? item.custom ?? "";

              return (
                <div key={i} className="flex gap-4 items-start border-b border-brand-border last:border-b-0 pb-3 last:pb-0">
                  {item.image ? (
                    <div className="w-14 h-14 rounded-xl bg-brand-surface shrink-0 overflow-hidden relative border border-brand-border">
                      <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#FAFAFA] shrink-0 flex items-center justify-center border border-brand-border">
                      <Package size={18} className="text-brand-muted" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-brand-black truncate">{item.name || item.productName}</p>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {variant ? `${variant} · ` : ""}Qty: {qty}
                    </p>
                    {(() => {
                      if (!customization) return null;
                      let displayCustom = customization;
                      if (variant && displayCustom.startsWith(variant)) {
                        displayCustom = displayCustom.replace(variant, "").replace(/^\s*\|\s*/, "").trim();
                      }
                      if (!displayCustom) return null;
                      return (
                        <p className="text-xs text-[#9A9A9A] line-clamp-2 mt-1 italic leading-normal">
                          &ldquo;{displayCustom}&rdquo;
                        </p>
                      );
                    })()}
                  </div>
                  <p className="text-sm font-bold shrink-0">{formatPrice(itemTotal)}</p>
                </div>
              );
            })}
          </div>

          <div className="border-t border-brand-border mt-4 pt-4 space-y-2 text-sm text-brand-muted">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (18%)</span>
              <span>{formatPrice(gst)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shippingCharge === 0 ? "FREE" : formatPrice(shippingCharge)}</span>
            </div>
            <div className="flex justify-between font-bold text-brand-black text-base pt-2 border-t border-brand-border/60">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Delivery info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-brand-border p-6 shadow-sm">
            <h2 className="font-bold text-brand-black mb-3 text-lg font-display">Delivery Address</h2>
            <p className="text-sm text-brand-muted leading-relaxed whitespace-pre-line">{formattedAddress}</p>
          </div>
          <div className="bg-white rounded-2xl border border-brand-border p-6 shadow-sm">
            <h2 className="font-bold text-brand-black mb-3 text-lg font-display">Need Help?</h2>
            <Link href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Help with Order #${order.id}`)}&body=${encodeURIComponent(`Hi CustomWorks,\n\nI need help with Order #${order.id}.`)}`}>
              <Button variant="outline" size="md" className="w-full gap-2 font-bold bg-white">
                <MessageSquare size={14} className="text-brand-orange" />
                Email Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <OrderPoller orderId={order.id} initialStatus={order.status} />
    </div>
  );
}
