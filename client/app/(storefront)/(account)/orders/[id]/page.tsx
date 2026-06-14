import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Download, MessageSquare, Package, Truck, CheckCircle, Clock, Factory, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order Details" };

const ORDER_STATUSES = [
  { key: "pending_payment", label: "Pending Payment", icon: Clock, desc: "Awaiting payment verification" },
  { key: "designing", label: "Design Review", icon: Clock, desc: "Admin reviewing your design" },
  { key: "processing", label: "Processing", icon: Factory, desc: "In production" },
  { key: "ready_to_ship", label: "Ready to Ship", icon: Package, desc: "Packaged & ready" },
  { key: "dispatched", label: "Dispatched", icon: Truck, desc: "Out for delivery" },
  { key: "delivered", label: "Delivered", icon: CheckCircle, desc: "Order delivered" },
];

const statusConfig: Record<string, { label: string; variant: "default" | "success" | "warning" | "error" | "muted" }> = {
  pending_payment: { label: "Pending Payment", variant: "warning" },
  designing: { label: "Designing", variant: "muted" },
  processing: { label: "Processing", variant: "warning" },
  ready_to_ship: { label: "Ready to Ship", variant: "warning" },
  dispatched: { label: "Dispatched", variant: "success" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "error" },
};

const CONTACT_EMAIL = "orders.customworks@gmail.com";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let order: any = null;
  let error: string | null = null;

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
    const res = await fetch(`${apiUrl}/orders/public/${id}`, { cache: "no-store" });
    if (res.ok) {
      order = await res.json();
    } else {
      error = `Order #${id} not found.`;
    }
  } catch (err: any) {
    console.error("Error fetching order detail:", err);
    error = "Unable to connect to the server. Please try again later.";
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-black text-brand-black mb-2 font-display">Order Not Found</h1>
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

  const currentStatusIndex = ORDER_STATUSES.findIndex((s) => s.key === order.status);
  const orderStatus = statusConfig[order.status] ?? { label: order.status ?? "Designing", variant: "muted" };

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
            <h1 className="text-2xl font-black text-brand-black">Order #{order.id}</h1>
            <Badge variant={orderStatus.variant}>{orderStatus.label}</Badge>
          </div>
          <p className="text-sm text-brand-muted mt-1">Placed on {dateStr}</p>
        </div>
        <div className="flex items-center gap-3">
          {order.swipeInvoiceUrl || order.invoiceUrl ? (
            <Link href={`${apiUrl}/invoices/${order.id}`} target="_blank">
              <Button variant="outline" size="sm" className="gap-1.5 bg-white">
                <Download size={14} /> Invoice
              </Button>
            </Link>
          ) : null}
          <Link
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Modify request for Order #${order.id}`)}&body=${encodeURIComponent(`Hi CustomWorks,\n\nI need to modify Order #${order.id}.`)}`}
          >
            <Button variant="primary" size="sm" className="gap-1.5">
              <MessageSquare size={14} /> Modify Request
            </Button>
          </Link>
        </div>
      </div>

      {/* Invoice pending team confirmation alert */}
      {!(order.swipeInvoiceUrl || order.invoiceUrl) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-sm text-amber-800 mb-6">
          <Clock className="shrink-0 text-amber-500 mt-0.5" size={18} />
          <div>
            <p className="font-semibold">Order Awaiting Verification</p>
            <p className="text-xs text-amber-700 mt-0.5">Your order will be verified and confirmed by our team shortly. The official invoice will be available for download once confirmed.</p>
          </div>
        </div>
      )}

      {/* Status tracker */}
      {currentStatusIndex !== -1 && (
        <div className="bg-white rounded-2xl border border-brand-border p-6 mb-6">
          <h2 className="font-bold text-brand-black mb-6">Order Status</h2>
          <div className="flex items-start gap-0">
            {ORDER_STATUSES.map((status, i) => {
              const completed = i <= currentStatusIndex;
              const active = i === currentStatusIndex;
              const Icon = status.icon;
              return (
                <div key={status.key} className="flex-1 flex flex-col items-center relative">
                  {i < ORDER_STATUSES.length - 1 && (
                    <div className={`absolute top-4 left-1/2 right-0 h-0.5 -translate-y-1/2 ${completed && i < currentStatusIndex ? "bg-[#22C55E]" : "bg-brand-border"}`} />
                  )}
                  <div className={`relative h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                    completed ? (active ? "bg-brand-black" : "bg-[#22C55E]") : "bg-brand-border"
                  }`}>
                    <Icon size={14} className={completed ? "text-white" : "text-[#9A9A9A]"} />
                  </div>
                  <div className="text-center mt-2 px-1">
                    <p className={`text-[10px] sm:text-xs font-semibold ${active ? "text-brand-black font-extrabold" : completed ? "text-[#22C55E]" : "text-[#9A9A9A]"}`}>
                      {status.label}
                    </p>
                    <p className="text-[9px] text-[#9A9A9A] hidden sm:block mt-0.5 max-w-[120px] mx-auto leading-normal">{status.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Shipment Tracking details */}
      {order.trackingNumber && (
        <div className="bg-white rounded-2xl border border-brand-border p-6 mb-6">
          <h2 className="font-bold text-brand-black mb-3">Shipment Tracking</h2>
          <p className="text-sm text-brand-muted mb-4">
            Your order has been dispatched! Tracking Number: <span className="font-semibold text-brand-black">{order.trackingNumber}</span>
          </p>
          {order.trackingUrl && (
            <Link href={order.trackingUrl} target="_blank">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Truck size={14} className="text-brand-orange" /> Track Shipment
              </Button>
            </Link>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="bg-white rounded-2xl border border-brand-border p-6">
          <h2 className="font-bold text-brand-black mb-4">Items Ordered</h2>
          <div className="space-y-4">
            {orderItems.map((item: any, i: number) => {
              const qty = item.quantity ?? item.qty ?? 1;
              const price = item.price ?? 0;
              const itemTotal = price * qty;
              const variant = item.variant ?? "";
              const customization = item.customSummary ?? item.customization ?? item.custom ?? "";
              return (
                <div key={i} className="flex gap-4 items-start">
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
                    <p className="text-sm font-semibold text-brand-black truncate">{item.name}</p>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {variant ? `${variant} · ` : ""}Qty: {qty}
                    </p>
                    {customization && (
                      <p className="text-xs text-[#9A9A9A] line-clamp-2 mt-1 italic leading-normal">
                        &ldquo;{customization}&rdquo;
                      </p>
                    )}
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
          <div className="bg-white rounded-2xl border border-brand-border p-6">
            <h2 className="font-bold text-brand-black mb-3">Delivery Address</h2>
            <p className="text-sm text-brand-muted leading-relaxed whitespace-pre-line">{formattedAddress}</p>
          </div>
          <div className="bg-white rounded-2xl border border-brand-border p-6">
            <h2 className="font-bold text-brand-black mb-3">Need Help?</h2>
            <Link href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Help with Order #${order.id}`)}&body=${encodeURIComponent(`Hi CustomWorks,\n\nI need help with Order #${order.id}.`)}`}>
              <Button variant="outline" size="md" className="w-full gap-2">
                <MessageSquare size={14} className="text-brand-orange" />
                Email Support
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
