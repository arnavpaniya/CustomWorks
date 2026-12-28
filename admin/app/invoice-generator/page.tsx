"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer, Plus, Trash2, FileText, Save } from "lucide-react";
import { toast, Toaster } from "sonner";
import * as QRCode from "qrcode";
import { createAdminFetch, setAdminCsrfToken } from "@/lib/adminFetch";

interface LineItem {
  id: string;
  name: string;
  hsn: string;
  rate: number;
  qty: number;
  unit: string; // e.g. "SQF" or "Unit"
  designStatus?: string;
  productId?: string;
  variant?: string;
}

// Indian Rupees to Words Converter
function numberToWords(num: number): string {
  if (num === 0) return "INR Zero Rupees Only";
  
  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  
  function g(n: number): string {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? " " + a[digit] : "");
  }
  
  function h(n: number): string {
    if (n < 100) return g(n);
    const tenStr = n % 100;
    return a[Math.floor(n / 100)] + " Hundred" + (tenStr ? " and " + g(tenStr) : "");
  }
  
  let rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  
  let str = "";
  
  if (rupees >= 10000000) {
    str += h(Math.floor(rupees / 10000000)) + " Crore ";
    rupees %= 10000000;
  }
  if (rupees >= 100000) {
    str += h(Math.floor(rupees / 100000)) + " Lakh ";
    rupees %= 100000;
  }
  if (rupees >= 1000) {
    str += h(Math.floor(rupees / 1000)) + " Thousand ";
    rupees %= 1000;
  }
  if (rupees > 0) {
    str += h(rupees);
  }
  
  str = str.trim() + " Rupees";
  
  if (paise > 0) {
    str += " and " + g(paise) + " Paise";
  }
  
  return "INR " + str + " Only";
}

export default function InvoiceGenerator() {
  const router = useRouter();

  // Order & Authentication states
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderEmail, setOrderEmail] = useState("");
  const [shippingCharge, setShippingCharge] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [adminSession, setAdminSession] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");

  // Business Information States
  const [businessName, setBusinessName] = useState("CustomWorks");
  const [businessGSTIN, setBusinessGSTIN] = useState("29FLRPA0420H1Z8");
  const [businessAddress, setBusinessAddress] = useState(
    "357, ANKITHA, Jaraganahalli Main Road, Bengaluru, Bengaluru Urban, KARNATAKA, 560078"
  );
  const [businessMobile, setBusinessMobile] = useState("+91 9606802529, 9632022529");
  const [businessEmail, setBusinessEmail] = useState("customworks.blr@gmail.com");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Invoice Details States
  const [invoiceNumber, setInvoiceNumber] = useState("INV-71");
  const [invoiceDate, setInvoiceDate] = useState("2026-06-01");
  const [invoiceDueDate, setInvoiceDueDate] = useState("2026-06-01");

  // Customer Details States
  const [customerName, setCustomerName] = useState("HM GHS NARASIPURA BANGALORE NORT-H");
  const [customerPhone, setCustomerPhone] = useState("9008868672");
  const [placeOfSupply, setPlaceOfSupply] = useState("29-KARNATAKA");

  // Tax Rates States
  const [cgstRate, setCgstRate] = useState(9);
  const [sgstRate, setSgstRate] = useState(9);

  // Bank Details States
  const [bankName, setBankName] = useState("State Bank of India");
  const [accountNumber, setAccountNumber] = useState("43279732551");
  const [ifscCode, setIfscCode] = useState("SBIN0014951");
  const [bankBranch, setBankBranch] = useState("HULIMAVU, BANGALORE");
  const [upiId, setUpiId] = useState("9606802529@ybl");

  // Terms and Conditions States
  const [terms, setTerms] = useState(
    "-Goods once sold will not be taken back or exchanged.\n-All disputes are subject to Bangalore jurisdiction only.\n-Transportation charges are extra.\n-50% advance is required to confirm the order. Full payment must be made before delivery.\n-Prices may change without prior notice due to material or market fluctuations.\n-The company is not responsible for delays caused by external factors (supplier issues, power failures, client-side delays, incorrect files, etc.).\n-The company is not liable for loss, damage, or delay caused during third-party transport or courier delivery.\n-Clients must verify all artwork, spellings, sizes, and specifications before approval. The company is not responsible for any errors—whether existing in the client-provided files or overlooked by the client—after approval.\n-Invoices must be cleared within the specified time. Late payments may attract additional charges.\n-Once production has started, advance payments are non-refundable."
  );

  // Order and Items Raw States for preserving metadata
  const [orderStatus, setOrderStatus] = useState<string>("order_received");
  const [rawOrderItems, setRawOrderItems] = useState<any[]>([]);

  // Line Items States
  const [lineItems, setLineItems] = useState<LineItem[]>([
    {
      id: "1",
      name: "Banner",
      hsn: "491110",
      rate: 31.25,
      qty: 24,
      unit: "SQF",
    },
  ]);

  // Session Check & Global Fetch credentials wrap
  useEffect(() => {
    const originalFetch = window.fetch;
    const apiUrl = "/api";
    window.fetch = createAdminFetch(apiUrl, originalFetch.bind(window));

    const checkSession = async () => {
      try {
        const apiUrl = "/api";
        const headers: Record<string, string> = { "Content-Type": "application/json" };

        const response = await fetch(`${apiUrl}/auth/admin-me`, {
          method: "GET",
          headers,
          credentials: "include"
        });
        if (response.ok) {
          const session = await response.json();
          setAdminCsrfToken(session.csrfToken);
          setAdminSession(true);
        } else {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error || "Admin session missing or expired";
          toast.error(`Access Denied: ${errMsg}`);
          router.push("/");
        }
      } catch (err) {
        console.error("Session verification failed:", err);
        toast.error("Failed to verify session with security service.");
        router.push("/");
      }
    };
    checkSession();

    return () => {
      window.fetch = originalFetch;
    };
  }, [router]);

  // Fetch Order details if orderId is in URL
  useEffect(() => {
    if (!adminSession) return;

    const params = new URLSearchParams(window.location.search);
    const oId = params.get("orderId");
    if (!oId) return;


    const fetchOrder = async () => {
      try {
        const apiUrl = "/api";
        const response = await fetch(`${apiUrl}/orders/${oId}`);
        if (!response.ok) throw new Error("Failed to fetch order");
        const order = await response.json();
        setOrderId(oId);

        // Populate fields
        setInvoiceNumber(`INV-${order.id}`);
        setOrderStatus(order.status || "order_received");
        setRawOrderItems(order.items || []);

        if (order.date) {
          const dateOnly = new Date(order.date).toISOString().split('T')[0];
          setInvoiceDate(dateOnly);
          setInvoiceDueDate(dateOnly);
        }

        const customer = order.customerSnapshot || {};
        const address = order.shippingAddress || {};
        setOrderEmail(customer.email || "");
        setCustomerPhone(customer.phone || address.phone || "");

        // Format multiline customer name/address block
        const namePart = customer.name || address.name || "";
        const addressLines = [
          namePart,
          address.line1,
          address.line2,
          address.city,
          address.state ? `${address.state} - ${address.pincode || ""}` : address.pincode
        ].filter(Boolean);

        setCustomerName(addressLines.join("\n"));

        // Place of Supply
        if (address.state) {
          const cleanState = address.state.trim().toUpperCase();
          if (cleanState.includes("KARNATAKA")) {
            setPlaceOfSupply("29-KARNATAKA");
          } else {
            setPlaceOfSupply(address.state);
          }
        }

        // Shipping charge
        if (order.pricing) {
          setShippingCharge(Number(order.pricing.shippingCharge || 0));
        }

        // Line Items
        if (order.items && order.items.length > 0) {
          const mappedItems = order.items.map((item: any, idx: number) => ({
            id: item.id || idx.toString(),
            name: item.name + (item.variant ? ` (${item.variant})` : ""),
            hsn: item.hsn || "491110",
            rate: Number(item.price ?? item.unitPrice ?? (item.totalPrice && item.quantity ? item.totalPrice / item.quantity : 0)),
            qty: Number(item.quantity || 1),
            unit: item.unit || "Pcs"
          }));
          setLineItems(mappedItems);
        }
      } catch (err) {
        console.error("Error loading order for invoice builder:", err);
        toast.error("Failed to load order information.");
      }
    };

    fetchOrder();
  }, [adminSession]);

  // Save changes to order details back to database
  const handleSaveOrder = async () => {
    if (!orderId) {
      toast.error("No active Order ID associated with this session.");
      return;
    }

    setIsSaving(true);
    try {
      const lines = customerName.split("\n").map(l => l.trim()).filter(Boolean);
      const name = lines[0] || "";
      const line1 = lines[1] || "";
      const line2 = lines.length > 3 ? lines.slice(2, -1).join(", ") : "";
      const lastLine = lines.length > 2 ? lines[lines.length - 1] : "";
      const pinMatch = lastLine.match(/\d{6}/);
      const pincode = pinMatch ? pinMatch[0] : "";
      const city = lastLine.replace(pincode, "").replace(/[\s,-]+$/, "").trim();

      const payload = {
        customerSnapshot: {
          name,
          phone: customerPhone,
          email: orderEmail
        },
        shippingAddress: {
          name,
          phone: customerPhone,
          line1,
          line2,
          city,
          state: placeOfSupply.replace(/^\d+[-_]*/, ""), // Strip code prefix
          pincode
        },
        items: lineItems.map((item, idx) => {
          const raw = rawOrderItems[idx] || {};
          return {
            ...raw,
            id: item.id || idx.toString(),
            productId: raw.productId || null,
            name: item.name.replace(/\s*\(.*\)$/, ""), // Strip variant parenthesis
            variant: item.name.match(/\((.*)\)$/)?.[1] || raw.variant || "",
            price: item.rate,
            unitPrice: item.rate,
            totalPrice: item.rate * item.qty,
            quantity: item.qty,
            unit: item.unit,
            hsn: item.hsn,
            designStatus: raw.designStatus || item.designStatus || (orderStatus === 'artwork_review' ? 'pending_approval' : 'not_required')
          };
        }),
        pricing: {
          subtotal: taxableTotal,
          taxableAmount: taxableTotal,
          gst: cgstAmount + sgstAmount,
          shippingCharge: shippingCharge,
          totalAmount: grandTotal
        },
        status: orderStatus || "order_received"
      };

      const apiUrl = "/api";
      const response = await fetch(`${apiUrl}/orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to save order details.");
      }

      toast.success("Order details saved successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save order changes.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Line Item
  const addLineItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      name: "",
      hsn: "",
      rate: 0,
      qty: 1,
      unit: "Unit",
    };
    setLineItems([...lineItems, newItem]);
  };

  // Remove Line Item
  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter((item) => item.id !== id));
    }
  };

  // Update Line Item Field
  const updateLineItem = (id: string, field: keyof LineItem, val: any) => {
    setLineItems(
      lineItems.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: val };
        }
        return item;
      })
    );
  };

  // Calculations
  const taxableTotal = lineItems.reduce((sum, item) => sum + item.rate * item.qty, 0);
  const cgstAmount = (taxableTotal * cgstRate) / 100;
  const sgstAmount = (taxableTotal * sgstRate) / 100;
  const grandTotal = taxableTotal + cgstAmount + sgstAmount;
  const totalQty = lineItems.reduce((sum, item) => sum + item.qty, 0);

  // Format Date to "DD MMM YYYY"
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = String(date.getDate()).padStart(2, "0");
    return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Format Currency
  const formatCurrency = (val: number) => {
    return "₹" + val.toFixed(2);
  };

  useEffect(() => {
    const params = new URLSearchParams({ pa: upiId, pn: businessName, am: grandTotal.toFixed(2), cu: "INR", tn: `Invoice ${invoiceNumber}` });
    const payload = `upi://pay?${params.toString()}`;
    let active = true;
    QRCode.toDataURL(payload, { width: 256, margin: 1, errorCorrectionLevel: "M" })
      .then((dataUrl) => { if (active) setQrCodeUrl(dataUrl); })
      .catch(() => { if (active) setQrCodeUrl(""); });
    return () => { active = false; };
  }, [upiId, businessName, grandTotal, invoiceNumber]);

  return (
    <div className="clay-dashboard flex h-screen w-screen bg-[#F4F1EA] text-[#1C1E23] font-sans overflow-hidden select-none">

      {/* Main Container */}
      <div className="flex flex-1 h-full overflow-hidden no-print">
        {/* Left Panel: Form Controls */}
        <div className="w-[38%] h-full bg-[#FAF8F5] border-r border-[#E8E4DC] shadow-[6px_0_24px_rgba(70,60,50,0.04)] flex flex-col justify-between overflow-y-auto custom-scrollbar no-print">
          <div className="p-6 space-y-6 pb-20">
            {/* Header controls */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => router.push("/dashboard")}
                className="flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </button>

              <div className="flex gap-2">
                {orderId && (
                  <button
                    onClick={handleSaveOrder}
                    disabled={isSaving}
                    className="glow-button-secondary px-3 py-2 rounded-xl text-xs font-bold font-mono inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{isSaving ? "Saving..." : "Save Order"}</span>
                  </button>
                )}
                <button
                  onClick={() => window.print()}
                  className="glow-button px-4 py-2 rounded-xl text-xs font-bold font-mono inline-flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-1 font-mono">Invoice Builder</h2>
              <p className="text-[10px] text-gray-400 font-medium">Populate details below to construct the tax invoice dynamically</p>
            </div>

            {/* Business Details Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Business Information</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Business Name</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">GSTIN</label>
                  <input
                    type="text"
                    value={businessGSTIN}
                    onChange={(e) => setBusinessGSTIN(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Address</label>
                <textarea
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  className="w-full h-16 p-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Mobile</label>
                  <input
                    type="text"
                    value={businessMobile}
                    onChange={(e) => setBusinessMobile(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Email</label>
                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Logo Upload</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="w-full text-xs text-gray-400 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 cursor-pointer file:cursor-pointer"
                />
              </div>
            </div>

            {/* Invoice Meta Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Invoice Details</h3>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Invoice #</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Date</label>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-[10px] text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Due Date</label>
                  <input
                    type="date"
                    value={invoiceDueDate}
                    onChange={(e) => setInvoiceDueDate(e.target.value)}
                    className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-[10px] text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Customer Details Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Customer Details</h3>
              
              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Customer Name / Address</label>
                <textarea
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-14 p-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 resize-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Phone Number</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Place of Supply</label>
                  <input
                    type="text"
                    value={placeOfSupply}
                    onChange={(e) => setPlaceOfSupply(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>
            </div>

            {/* Line Items Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Line Items</h3>
                <button
                  type="button"
                  onClick={addLineItem}
                  className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 bg-white/5 border border-white/10 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Item
                </button>
              </div>

              <div className="space-y-3">
                {lineItems.map((item, index) => (
                  <div key={item.id} className="border border-white/5 rounded-xl p-3 bg-black/25 relative space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 font-mono">Item #{index + 1}</span>
                      {lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLineItem(item.id)}
                          className="text-rose-400 hover:text-rose-300 transition-colors p-1 rounded hover:bg-white/5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Item Name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateLineItem(item.id, "name", e.target.value)}
                          className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">HSN/SAC</label>
                        <input
                          type="text"
                          value={item.hsn}
                          onChange={(e) => updateLineItem(item.id, "hsn", e.target.value)}
                          className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Rate/Item (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.rate || ""}
                          onChange={(e) => updateLineItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                          className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Quantity</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.qty || ""}
                          onChange={(e) => updateLineItem(item.id, "qty", parseFloat(e.target.value) || 0)}
                          className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Unit</label>
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) => updateLineItem(item.id, "unit", e.target.value)}
                          className="w-full h-8 px-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50"
                          placeholder="SQF, Pcs, etc."
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tax Settings Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Tax Rates</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">CGST Rate (%)</label>
                  <input
                    type="number"
                    value={cgstRate || ""}
                    onChange={(e) => setCgstRate(parseFloat(e.target.value) || 0)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">SGST Rate (%)</label>
                  <input
                    type="number"
                    value={sgstRate || ""}
                    onChange={(e) => setSgstRate(parseFloat(e.target.value) || 0)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Bank Details Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Bank & UPI Details</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Account #</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">IFSC Code</label>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Branch</label>
                  <input
                    type="text"
                    value={bankBranch}
                    onChange={(e) => setBankBranch(e.target.value)}
                    className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">UPI ID (for QR Code)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full h-8 px-2.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500/50 font-mono"
                />
              </div>
            </div>

            {/* Terms and Conditions Section */}
            <div className="space-y-4 bg-white/[0.01] border border-white/5 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">Terms & Conditions</h3>
              <textarea
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full h-44 p-2.5 bg-white/5 border border-white/10 rounded-lg text-[10px] text-white focus:outline-none focus:border-indigo-500/50 resize-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Right Panel: Live Invoice Sheet Preview */}
        <div className="w-[62%] h-full bg-[#0d1222] p-8 overflow-y-auto flex justify-center items-start custom-scrollbar no-print">
          {/* Invoice Page Sheet Container */}
          <div className="w-[794px] min-h-[1123px] bg-white text-black p-10 shadow-2xl relative flex flex-col justify-between select-text" id="invoice-sheet">
            
            {/* Header section */}
            <div>
              <div className="flex justify-between items-start border-b border-gray-200 pb-5 mb-5">
                <div>
                  <h1 className="text-xl font-black text-blue-600 tracking-wider">TAX INVOICE</h1>
                  <span className="text-[8px] font-black uppercase text-gray-500 font-mono tracking-widest block mt-0.5">
                    ORIGINAL FOR RECIPIENT
                  </span>
                  
                  <div className="mt-4 space-y-1 text-[11px] leading-tight text-gray-800">
                    <h2 className="text-xl font-extrabold text-black font-sans tracking-tight">{businessName}</h2>
                    <p className="font-bold font-mono text-[10px]">GSTIN: {businessGSTIN}</p>
                    <p className="max-w-[380px] text-gray-700 font-medium">{businessAddress}</p>
                    <p className="text-gray-700 font-medium">
                      <strong className="text-black font-semibold">Mobile:</strong> {businessMobile} 
                      <span className="mx-2">|</span> 
                      <strong className="text-black font-semibold">Email:</strong> {businessEmail}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end">
                  {/* CustomWorks Logo */}
                  {logoPreview ? (
                    <img src={logoPreview} alt="Uploaded logo" className="max-h-20 max-w-36 object-contain" />
                  ) : (
                    <img src="/images/logo-light.png" alt="CustomWorks Logo" className="max-h-16 max-w-[150px] object-contain" />
                  )}
                </div>
              </div>

              {/* Invoice Meta Row */}
              <div className="grid grid-cols-3 border-y border-gray-200 py-3 mb-5 text-[11px] font-sans">
                <div>
                  <span className="text-gray-500 font-bold block text-[9px] uppercase font-mono">Invoice #</span>
                  <strong className="text-black text-xs font-mono">{invoiceNumber}</strong>
                </div>
                <div>
                  <span className="text-gray-500 font-bold block text-[9px] uppercase font-mono">Invoice Date</span>
                  <strong className="text-black text-xs font-mono">{formatDate(invoiceDate)}</strong>
                </div>
                <div>
                  <span className="text-gray-500 font-bold block text-[9px] uppercase font-mono">Due Date</span>
                  <strong className="text-black text-xs font-mono">{formatDate(invoiceDueDate)}</strong>
                </div>
              </div>

              {/* Customer details block */}
              <div className="mb-5 text-[11px] leading-tight text-gray-800">
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block mb-1 font-mono">Customer Details</span>
                <p className="font-extrabold text-black text-xs uppercase leading-snug whitespace-pre-line max-w-[500px]">
                  {customerName}
                </p>
                <p className="mt-1 font-semibold text-gray-800">Ph: {customerPhone}</p>
                <p className="mt-1 text-black font-bold">
                  Place of Supply: <span className="font-black font-mono">{placeOfSupply}</span>
                </p>
              </div>

              {/* Main Items Table */}
              <table className="w-full text-left border-collapse text-[10px] font-sans mb-5">
                <thead>
                  <tr className="border-y border-gray-300 bg-gray-50/50 text-[9px] text-gray-600 font-bold font-mono tracking-wider">
                    <th className="py-2.5 px-2 w-[4%] text-center">#</th>
                    <th className="py-2.5 px-2 w-[35%]">Item</th>
                    <th className="py-2.5 px-2 text-right">Rate / Item</th>
                    <th className="py-2.5 px-2 text-center">Qty</th>
                    <th className="py-2.5 px-2 text-right">Taxable Value</th>
                    <th className="py-2.5 px-2 text-right">Tax Amount</th>
                    <th className="py-2.5 px-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-[10.5px] font-medium text-gray-800">
                  {lineItems.map((item, idx) => {
                    const taxableVal = item.rate * item.qty;
                    const taxRate = cgstRate + sgstRate;
                    const taxAmt = (taxableVal * taxRate) / 100;
                    const totalAmt = taxableVal + taxAmt;

                    return (
                      <tr key={item.id} className="align-top">
                        <td className="py-3 px-2 text-center text-gray-400 font-mono">{idx + 1}</td>
                        <td className="py-3 px-2">
                          <div className="font-extrabold text-black text-[11px] leading-tight mb-0.5">{item.name || "—"}</div>
                          <div className="text-[9px] font-mono text-gray-500 font-semibold">HSN: {item.hsn || "—"}</div>
                        </td>
                        <td className="py-3 px-2 text-right font-mono font-bold text-gray-900">{item.rate.toFixed(2)}</td>
                        <td className="py-3 px-2 text-center font-mono text-gray-900 font-semibold">{item.qty} {item.unit}</td>
                        <td className="py-3 px-2 text-right font-mono font-bold text-gray-900">{taxableVal.toFixed(2)}</td>
                        <td className="py-3 px-2 text-right font-mono text-gray-500 font-semibold">{taxAmt.toFixed(2)} ({taxRate}%)</td>
                        <td className="py-3 px-2 text-right font-mono font-bold text-black">{totalAmt.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Summary box & total quantity details */}
              <div className="flex justify-between items-start mb-6">
                <div className="text-[10px] text-gray-500 font-semibold font-mono">
                  Total Items / Qty : {lineItems.length} / {totalQty}
                </div>
                
                <div className="w-[280px] space-y-1.5 text-right font-sans">
                  <div className="flex justify-between text-[11px] font-medium text-gray-700">
                    <span className="font-bold">Taxable Amount</span>
                    <strong className="text-black font-mono font-bold">{formatCurrency(taxableTotal)}</strong>
                  </div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-700">
                    <span>CGST {cgstRate.toFixed(1)}%</span>
                    <strong className="text-black font-mono font-bold">{formatCurrency(cgstAmount)}</strong>
                  </div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-700">
                    <span>SGST {sgstRate.toFixed(1)}%</span>
                    <strong className="text-black font-mono font-bold">{formatCurrency(sgstAmount)}</strong>
                  </div>
                  <div className="flex justify-between text-base font-black text-black border-t border-gray-200 pt-2 mt-1">
                    <span>Total</span>
                    <strong className="font-mono">{formatCurrency(grandTotal)}</strong>
                  </div>
                </div>
              </div>

              {/* Amount in words */}
              <div className="text-[10.5px] border border-gray-200 rounded-lg px-4 py-2.5 bg-gray-50/50 mb-6 leading-tight">
                <span className="text-gray-500 font-bold text-[8px] uppercase tracking-wider block font-mono mb-0.5">Total amount (in words)</span>
                <strong className="text-black font-bold font-sans uppercase">
                  {numberToWords(grandTotal)}
                </strong>
              </div>

              {/* HSN/SAC Tax breakdown grid table */}
              <div className="mb-6">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block mb-1 font-mono">HSN/SAC TAX BREAKDOWN</span>
                <table className="w-full text-left border border-gray-250 text-[9.5px] font-sans">
                  <thead>
                    <tr className="border-b border-gray-250 bg-gray-50 text-[8.5px] text-gray-600 font-bold font-mono tracking-wider text-center">
                      <th className="py-2 px-1 w-[20%] border-r border-gray-250 text-left">HSN/SAC</th>
                      <th className="py-2 px-1 w-[20%] border-r border-gray-250 text-right">Taxable Value</th>
                      <th className="py-2 px-1 w-[20%] border-r border-gray-250" colSpan={2}>Central Tax</th>
                      <th className="py-2 px-1 w-[20%] border-r border-gray-250" colSpan={2}>State/UT Tax</th>
                      <th className="py-2 px-1 w-[20%] text-right">Total Tax Amount</th>
                    </tr>
                    <tr className="border-b border-gray-250 bg-gray-50 text-[8px] text-gray-500 font-bold font-mono uppercase text-center">
                      <th className="py-1 px-1 border-r border-gray-250 w-[20%]"></th>
                      <th className="py-1 px-1 border-r border-gray-250 w-[20%]"></th>
                      <th className="py-1 px-1 border-r border-gray-250 w-[8%]">Rate</th>
                      <th className="py-1 px-1 border-r border-gray-250 w-[12%]">Amount</th>
                      <th className="py-1 px-1 border-r border-gray-250 w-[8%]">Rate</th>
                      <th className="py-1 px-1 border-r border-gray-250 w-[12%]">Amount</th>
                      <th className="py-1 px-1 w-[20%]"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-250 text-[10px] text-center font-medium">
                    {/* Render unique HSN totals */}
                    {Array.from(new Set(lineItems.map((item) => item.hsn))).map((hsnCode) => {
                      const hsnItems = lineItems.filter((item) => item.hsn === hsnCode);
                      const hsnTaxable = hsnItems.reduce((sum, item) => sum + item.rate * item.qty, 0);
                      const hsnCgst = (hsnTaxable * cgstRate) / 100;
                      const hsnSgst = (hsnTaxable * sgstRate) / 100;
                      const hsnTotalTax = hsnCgst + hsnSgst;

                      return (
                        <tr key={hsnCode} className="align-middle">
                          <td className="py-2 px-1 text-left border-r border-gray-250 font-mono font-semibold pl-2">{hsnCode || "—"}</td>
                          <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{hsnTaxable.toFixed(2)}</td>
                          <td className="py-2 px-1 border-r border-gray-250 font-mono">{cgstRate}%</td>
                          <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{hsnCgst.toFixed(2)}</td>
                          <td className="py-2 px-1 border-r border-gray-250 font-mono">{sgstRate}%</td>
                          <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{hsnSgst.toFixed(2)}</td>
                          <td className="py-2 px-1 text-right font-mono font-bold pr-2">{(hsnTotalTax).toFixed(2)}</td>
                        </tr>
                      );
                    })}
                    {/* HSN Totals summary row */}
                    <tr className="bg-gray-50/50 font-bold border-t border-gray-250 align-middle">
                      <td className="py-2 px-1 text-center border-r border-gray-250 font-mono font-bold text-[8.5px] uppercase">TOTAL</td>
                      <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{taxableTotal.toFixed(2)}</td>
                      <td className="py-2 px-1 border-r border-gray-250 bg-gray-50"></td>
                      <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{cgstAmount.toFixed(2)}</td>
                      <td className="py-2 px-1 border-r border-gray-250 bg-gray-50"></td>
                      <td className="py-2 px-1 text-right border-r border-gray-250 font-mono pr-2">{sgstAmount.toFixed(2)}</td>
                      <td className="py-2 px-1 text-right font-mono font-extrabold pr-2">{(cgstAmount + sgstAmount).toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Amount Payable */}
              <div className="flex justify-between items-center border-t border-b border-gray-250 py-3 mb-6">
                <span className="text-black font-extrabold text-xs uppercase font-mono">Amount Payable:</span>
                <strong className="text-black font-black text-base font-mono">{formatCurrency(grandTotal)}</strong>
              </div>

              {/* BankDetails, QR, Signature details */}
              <div className="grid grid-cols-12 gap-4 mb-6 leading-tight">
                {/* QR block */}
                <div className="col-span-3">
                  <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block mb-1.5 font-mono">Pay using UPI:</span>
                  <div className="border border-gray-200 rounded-lg p-1.5 bg-white inline-block">
                    {qrCodeUrl && <img src={qrCodeUrl} alt="UPI QR Code" className="w-[85px] h-[85px]" />}
                  </div>
                </div>

                {/* BankDetails block */}
                <div className="col-span-5 text-[10.5px] space-y-1.5">
                  <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block font-mono">Bank Details:</span>
                  <div className="grid grid-cols-12 gap-x-2 font-medium text-gray-700">
                    <span className="col-span-4 text-gray-500 font-semibold">Bank:</span>
                    <strong className="col-span-8 text-black font-extrabold font-sans">{bankName}</strong>
                    
                    <span className="col-span-4 text-gray-500 font-semibold">Account #:</span>
                    <strong className="col-span-8 text-black font-black font-mono text-[11px]">{accountNumber}</strong>
                    
                    <span className="col-span-4 text-gray-500 font-semibold">IFSC Code:</span>
                    <strong className="col-span-8 text-black font-black font-mono text-[11px]">{ifscCode}</strong>
                    
                    <span className="col-span-4 text-gray-500 font-semibold">Branch:</span>
                    <strong className="col-span-8 text-black font-extrabold font-sans uppercase text-[9.5px]">{bankBranch}</strong>
                  </div>
                </div>

                {/* Authorized Signatory signature block */}
                <div className="col-span-4 flex flex-col justify-between items-end text-right min-h-[105px]">
                  <span className="text-[10px] text-gray-700 font-extrabold">For {businessName}</span>
                  
                  {/* Digital Signature */}
                  <div 
                    className="text-blue-700 text-2xl font-bold pr-4 py-1 select-none pointer-events-none"
                    style={{ fontFamily: "cursive", transform: "rotate(-4deg)" }}
                  >
                    Mohith
                  </div>

                  <div className="border-t border-gray-300 w-[160px] pt-1.5">
                    <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block font-mono">Authorized Signatory</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Terms and conditions & Footer */}
            <div>
              <div className="border-t border-gray-200 pt-4 mb-3 text-[9px] leading-relaxed text-gray-700 max-h-[150px] overflow-hidden">
                <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block font-mono mb-1">Terms and Conditions:</span>
                <div className="space-y-0.5 font-medium whitespace-pre-line text-justify font-sans">
                  {terms}
                </div>
              </div>

              {/* Marketing message */}
              <div className="text-center mb-3 pt-2.5 border-t border-dashed border-gray-200 text-[10px] text-gray-800 leading-normal font-sans">
                <strong>Thank you for shopping! Visit us again.</strong>
                <div className="text-gray-500 font-mono text-[9px] mt-0.5">
                  Website: <span className="text-black font-semibold">https://www.customworks.in</span> | Instagram: <span className="text-black font-semibold">@customworks.in</span>
                </div>
              </div>

              {/* Digital receipt footer */}
              <div className="flex justify-between items-center border-t border-gray-200 pt-3 text-[9px] font-mono text-gray-400 font-bold">
                <span>Page 1 / 1</span>
                <span>This is a digitally signed document.</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* CSS rules for printing */}
      <style jsx global>{`
        @media print {
          body, html, #__next, main {
            background: white !important;
            color: black !important;
            height: auto !important;
            overflow: visible !important;
            width: 100% !important;
          }
          .no-print {
            display: none !important;
          }
          #invoice-sheet {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            border: none !important;
            min-height: 0 !important;
            height: auto !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
          }
        }
      `}</style>
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}
