"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { calculateShippingCharge } from "@/lib/shipping-engine";
import { Check, CreditCard, MapPin, ShoppingBag, ShieldCheck, Smartphone, Landmark, Upload, X, Minus, Plus, Trash2, ChevronDown, Tag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart.store";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { useAuth } from "@/lib/useAuth";
import { getUserProfile } from "@/lib/profile-service";
import { useRouter } from "next/navigation";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { calculatePricing } from "@/lib/pricing-engine";
import { useSiteContent, useShippingMethods, useTaxConfig, getStoreProduct } from "@/lib/site-content";
import IndiaLocationFields from "@/components/common/IndiaLocationFields";

const STEPS = [
  { id: 1, label: "Address", icon: MapPin },
  { id: 2, label: "Payment", icon: CreditCard },
  { id: 3, label: "Review", icon: ShoppingBag },
];

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

interface ParsedSummary {
  options: string;
  artworks: { name: string; url: string }[];
  needsHelp: boolean;
  specs: string;
}

const parseCustomSummary = (summary?: string): ParsedSummary => {
  if (!summary) {
    return { options: "", artworks: [], needsHelp: false, specs: "" };
  }

  const parts = summary.split("|").map(p => p.trim()).filter(Boolean);
  const optionsParts: string[] = [];
  let artworkNames: string[] = [];
  let artworkUrls: string[] = [];
  let needsHelp = false;
  let specs = "";

  for (const part of parts) {
    if (part.toLowerCase().startsWith("artwork:")) {
      const val = part.substring("artwork:".length).trim();
      artworkNames = val ? val.split(",").map(s => s.trim()).filter(Boolean) : [];
    } else if (part.toLowerCase().startsWith("artworkurl:")) {
      const val = part.substring("artworkurl:".length).trim();
      artworkUrls = val ? val.split(",").map(s => s.trim()).filter(Boolean) : [];
    } else if (part.toLowerCase().includes("needs design help") || part.toLowerCase().includes("need help")) {
      needsHelp = true;
    } else if (part.toLowerCase().startsWith("specs:")) {
      specs = part.substring("specs:".length).trim();
    } else if (part.toLowerCase().startsWith("notes:")) {
      specs = part.substring("notes:".length).trim();
    } else {
      optionsParts.push(part);
    }
  }

  const artworks: { name: string; url: string }[] = [];
  const maxLen = Math.max(artworkNames.length, artworkUrls.length);
  for (let i = 0; i < maxLen; i++) {
    artworks.push({
      name: artworkNames[i] || (artworkUrls[i] ? artworkUrls[i].split("/").pop() || `File-${i + 1}` : `File-${i + 1}`),
      url: artworkUrls[i] || ""
    });
  }

  return {
    options: optionsParts.join(" | "),
    artworks,
    needsHelp,
    specs
  };
};

const serializeCustomSummary = (parsed: ParsedSummary): string => {
  const parts: string[] = [];
  if (parsed.options.trim()) {
    parts.push(parsed.options.trim());
  }
  if (parsed.artworks.length > 0) {
    parts.push(`Artwork: ${parsed.artworks.map(a => a.name).join(", ")}`);
    parts.push(`ArtworkUrl: ${parsed.artworks.map(a => a.url).join(", ")}`);
  }
  if (parsed.needsHelp) {
    parts.push("Needs Design Help");
  }
  if (parsed.specs.trim()) {
    parts.push(`Specs: ${parsed.specs.trim()}`);
  }
  return parts.join(" | ");
};

const parseOptionsFromString = (variantStr: string, product: any): Record<string, any> => {
  const result: Record<string, any> = {};
  if (!product || !product.options) return result;

  for (const opt of product.options) {
    if (opt.key === "bannerDimensions") {
      const match = variantStr.match(/Size:\s*(\d+)x(\d+)ft/);
      if (match) {
        result[opt.key] = { width: Number(match[1]), height: Number(match[2]) };
      } else {
        result[opt.key] = opt.defaultValue || { width: 6, height: 4 };
      }
      continue;
    }

    for (const choice of opt.choices || []) {
      if (variantStr.includes(choice.label) || variantStr.includes(choice.value)) {
        result[opt.key] = choice.value;
        break;
      }
    }

    if (!result[opt.key]) {
      result[opt.key] = opt.defaultValue;
    }
  }

  return result;
};

const getFullFileUrl = (url: string) => {
  if (!url) return "#";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
  const origin = apiBase.replace(/\/api\/?$/, "");
  return `${origin}${url}`;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const checkoutKeyRef = useRef<string | null>(null);
  const [step, setStep] = useState(1);

  
  const { 
    items, 
    subtotal, 
    total, 
    getShippingCharge, 
    setShippingCharge, 
    shippingMethod, 
    setShippingMethod, 
    updateItem,
    updateQuantity,
    recalculateCartPrices,
    removeItem,
    clearCart,
    taxBreakdown,
    couponCode,
    couponDiscount,
    validateAndApplyCoupon,
    removeCoupon
  } = useCartStore();

  useEffect(() => {
    recalculateCartPrices();
  }, [recalculateCartPrices]);

  const [couponInput, setCouponInput] = useState("");
  const shippingMethods = useShippingMethods();
  const activeShippingMethods = shippingMethods.filter((method) => method.active);
  const taxConfig = useTaxConfig();
  const breakdown = taxBreakdown();
  const [address, setAddress] = useState({
    name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", companyName: "", gstin: "",
  });
  // A delayed checkout response must never supply totals for a different cart.
  const pricingInputs = useMemo(
    () => ({ items, city: address.city, pincode: address.pincode, shippingMethod, couponDiscount }),
    [items, address.city, address.pincode, shippingMethod, couponDiscount],
  );
  const [quote, setQuote] = useState<{
    inputs: typeof pricingInputs;
    pricing: Record<string, number | string>;
  } | null>(null);
  const checkoutPricing = quote?.inputs === pricingInputs ? quote.pricing : null;
  const displayBreakdown = checkoutPricing
    ? {
        ...breakdown,
        subtotal: Number(checkoutPricing.subtotal) || 0,
        taxableAmount: Number(checkoutPricing.taxableAmount) || 0,
        gstAmount: Number(checkoutPricing.gst) || 0,
        shipping: Number(checkoutPricing.shippingCharge) || 0,
        total: Number(checkoutPricing.totalAmount) || Number(checkoutPricing.totalPaisa) / 100 || 0,
        discount: 0,
      }
    : breakdown;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = validateAndApplyCoupon(couponInput);
    if (res.success) {
      toast.success(res.message);
      setCouponInput("");
    } else {
      toast.error(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    toast.info("Coupon removed.");
  };

  useEffect(() => {
    if (!loading && !user) {
      toast.error("Please sign in or register to checkout.");
      router.push("/login?redirect=/checkout");
    }
  }, [user, loading, router]);

  const handleUpdateOptionOrQuantity = (
    itemId: string,
    item: any,
    newQuantity: number,
    changedOptionKey?: string,
    changedOptionValue?: any
  ) => {
    const product = (getStoreProduct(item.productId) || PRODUCTS_CATALOG.find((p) => p.id === item.productId || p.slug === item.productId)) as any;
    if (!product) return;

    const moq = Math.max(1, Number(item.moq || product.moq || 1));
    const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || product.increment || (product as any).quantityIncrement || 1));
    let validQty = Math.max(moq, newQuantity);
    if (step > 1) {
      const rem = (validQty - moq) % step;
      if (rem !== 0) {
        validQty = validQty - rem + (rem >= step / 2 ? step : 0);
        if (validQty < moq) validQty = moq;
      }
    }

    const currentOptions = parseOptionsFromString(item.variant || "Standard", product);

    if (changedOptionKey) {
      currentOptions[changedOptionKey] = changedOptionValue;
    }

    const newVariant = product.options
      ? Object.entries(currentOptions)
          .map(([key, val]) => {
            if (key === "bannerDimensions") {
              const w = Number((val as any).width) || 0;
              const h = Number((val as any).height) || 0;
              const sqft = w * h;
              const effectiveSqft = Math.max(9, sqft);
              return `Size: ${w}x${h}ft (${effectiveSqft.toFixed(1)} sqft billed${sqft < 9 ? " - min 9 sqft applied" : ""}) × ${validQty} pcs`;
            }
            const optDef = product.options?.find((o: any) => o.key === key);
            const choiceLabel = optDef?.choices?.find((c: any) => c.value === val)?.label || val;
            return `${optDef?.name || key}: ${choiceLabel}`;
          })
          .filter(Boolean)
          .join(", ")
      : "Standard";

    const pricing = calculatePricing(product, item.variantId, validQty, currentOptions);
    const newUnitPrice = pricing.unitPrice;

    const parsedSummary = parseCustomSummary(item.customSummary);
    parsedSummary.options = newVariant;
    const newCustomSummary = serializeCustomSummary(parsedSummary);

    updateItem(itemId, {
      quantity: validQty,
      price: newUnitPrice,
      variant: newVariant,
      customSummary: newCustomSummary,
      moq,
      increment: step,
      quantityIncrement: step
    });
  };


  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadingItemId, setUploadingItemId] = useState<string | null>(null);



  const handleUpdateItemField = (itemId: string, item: any, updates: Partial<Omit<ParsedSummary, "options">>) => {
    const parsed = parseCustomSummary(item.customSummary || item.variant || "Standard");
    const merged = { ...parsed, ...updates };
    const newSummary = serializeCustomSummary(merged);
    updateItem(itemId, { customSummary: newSummary });
  };

  const handleDeleteFile = (itemId: string, item: any, indexToDelete: number) => {
    const parsed = parseCustomSummary(item.customSummary || item.variant || "Standard");
    const newArtworks = parsed.artworks.filter((_, idx) => idx !== indexToDelete);
    const newSummary = serializeCustomSummary({ ...parsed, artworks: newArtworks });
    updateItem(itemId, { customSummary: newSummary });
    toast.success("File removed.");
  };

  const handleUploadFiles = async (itemId: string, item: any, files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploadingItemId(itemId);
    const toastId = toast.loading("Uploading files...");

    try {
      const fileUrls: string[] = [];
      const fileNames: string[] = [];
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";

      // Upload all files in parallel
      await Promise.all(
        Array.from(files).map(async (file) => {
          const formData = new FormData();
          formData.append("designFile", file);

          const response = await fetch(`${apiUrl}/designs/upload-temp`, {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Failed to upload design file: ${file.name}`);
          }

          const resData = await response.json();
          fileUrls.push(resData.fileUrl);
          fileNames.push(file.name);
        })
      );

      const parsed = parseCustomSummary(item.customSummary || item.variant || "Standard");
      const newArtworks = [
        ...parsed.artworks,
        ...fileNames.map((name, i) => ({ name, url: fileUrls[i] }))
      ];

      const newSummary = serializeCustomSummary({ ...parsed, artworks: newArtworks });
      updateItem(itemId, { customSummary: newSummary });
      
      toast.success("Files uploaded successfully!", { id: toastId });
    } catch (err: any) {
      console.error("Checkout upload error:", err);
      toast.error(err.message || "Failed to upload files.", { id: toastId });
    } finally {
      setUploadingItemId(null);
    }
  };

  useEffect(() => {
    if (user) {
      getUserProfile(user.uid).then((profile) => {
        if (profile) {
          setAddress({
            name: profile.name || user.displayName || "",
            phone: profile.phone || "",
            line1: profile.line1 || "",
            line2: profile.line2 || "",
            city: profile.city || "",
            state: profile.state || "",
            pincode: profile.pincode || "",
            companyName: profile.companyName || "",
            gstin: profile.gstin || "",
          });
        } else if (user.displayName) {
          setAddress((a) => ({
            ...a,
            name: user.displayName || "",
          }));
        }
      });
    }
  }, [user]);

  const { content } = useSiteContent();
  const dynamicGstPercent = Number(content?.variables?.gst_percent) || 18;

  const sub = subtotal();
  useEffect(() => {
    if (activeShippingMethods.length > 0 && !activeShippingMethods.some((method) => method.id === shippingMethod)) {
      setShippingMethod(activeShippingMethods[0].id);
    }
  }, [activeShippingMethods, setShippingMethod, shippingMethod]);
  // Compute GST dynamically based on item-specific gstRate or global store variable
  const gst = items
    .filter((i) => !i.gstExempt)
    .reduce((sum, i) => sum + (i.price * i.quantity) * ((i.gstRate ?? dynamicGstPercent) / 100), 0);
  const allFreeShipping = items.length > 0 && items.every((i) => i.freeShipping);
  const shipping = allFreeShipping ? 0 : getShippingCharge();
  const finalTotal = total();

  // Reset shipping charge override so cart store uses standard/express/founder calculation
  useEffect(() => {
    setShippingCharge(null);
  }, [setShippingCharge]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[color:var(--cw-black)]"></div>
        <p className="text-sm font-medium text-zinc-500">Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[color:var(--cw-black)]"></div>
        <p className="text-sm font-medium text-zinc-500">Redirecting to login...</p>
      </div>
    );
  }

  const validateAddress = () => {
    const nameTrimmed = address.name.trim();
    if (!nameTrimmed) {
      toast.error("Full name is required.");
      return false;
    }
    if (nameTrimmed.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return false;
    }
    if (!/^[a-zA-Z\s]+$/.test(nameTrimmed)) {
      toast.error("Name can only contain letters and spaces.");
      return false;
    }

    let phoneDigits = address.phone.trim().replace(/\D/g, "");
    if (phoneDigits.length === 12 && phoneDigits.startsWith("91")) {
      phoneDigits = phoneDigits.slice(2);
    }
    if (!address.phone.trim()) {
      toast.error("Phone number is required.");
      return false;
    }
    if (phoneDigits.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number.");
      return false;
    }

    if (!address.line1.trim() || address.line1.trim().length < 5) {
      toast.error("Please enter a valid address (minimum 5 characters).");
      return false;
    }

    const cityTrimmed = address.city.trim();
    if (!cityTrimmed) {
      toast.error("City is required.");
      return false;
    }
    if (cityTrimmed.length < 2 || !/^[a-zA-Z\s\-().,]+$/.test(cityTrimmed)) {
      toast.error("Please enter a valid city name.");
      return false;
    }

    const stateTrimmed = address.state.trim();
    if (!stateTrimmed) {
      toast.error("State is required.");
      return false;
    }
    if (stateTrimmed.length < 2 || !/^[a-zA-Z\s]+$/.test(stateTrimmed)) {
      toast.error("Please enter a valid state name.");
      return false;
    }

    const pincodeDigits = address.pincode.trim().replace(/\D/g, "");
    if (!address.pincode.trim()) {
      toast.error("Pincode is required.");
      return false;
    }
    if (pincodeDigits.length !== 6) {
      toast.error("Pincode must be exactly 6 digits.");
      return false;
    }

    const gstinTrimmed = (address.gstin || "").trim().toUpperCase();
    if (gstinTrimmed) {
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (gstinTrimmed.length !== 15 || !gstinRegex.test(gstinTrimmed)) {
        toast.error("Please enter a valid 15-character GSTIN (e.g. 29AAAAA0000A1Z5) or leave it empty.");
        return false;
      }
    }

    return true;
  };

  const handleCheckout = async () => {
    try {
      setIsProcessing(true);

      for (const item of items) {
        const moq = Math.max(1, item.moq || 1);
        const inc = Math.max(1, item.increment || 1);
        if (item.quantity < moq) {
          toast.error(`"${item.name}" requires a minimum order quantity of ${moq}.`);
          setIsProcessing(false);
          return;
        }
        if (inc > 1 && (item.quantity - moq) % inc !== 0) {
          toast.error(`"${item.name}" quantity must be in multiples of ${inc} starting from ${moq} (e.g. ${moq}, ${moq + inc}, ${moq + inc * 2}).`);
          setIsProcessing(false);
          return;
        }
      }

      const payload = {
        items: items.map((item) => {
          const product = PRODUCTS_CATALOG.find((entry) => entry.id === item.productId);
          const summary = parseCustomSummary(item.customSummary || item.variant || "Standard");
          const finalCustomSummary = serializeCustomSummary(summary) || item.customSummary || item.variant || "";
          const previewUrl = item.designPreviewUrl || (summary.artworks[0]?.url) || "";
          return {
            productId: item.productId,
            ...(item.variantId ? { variant: item.variantId } : {}),
            options: parseOptionsFromString(summary.options, product),
            quantity: item.quantity,
            customizationRefs: [],
            customSummary: finalCustomSummary,
            designPreviewUrl: previewUrl
          };
        }),
        address,
        shippingMethod,
        paymentMethod: "ONLINE"
      };
      checkoutKeyRef.current ||= window.crypto.randomUUID();

      const token = await user?.getIdToken();
      if (!token) throw new Error('Please sign in again to continue.');
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "Idempotency-Key": checkoutKeyRef.current
      };
      headers.Authorization = `Bearer ${token}`;

      const res = await fetch(process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/orders/checkout` : "https://customworks-kmr1.onrender.com/api/orders/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.code === "CUSTOMER_EMAIL_NOT_VERIFIED"
        ? "Please verify your email address before checkout. Check your inbox for Firebase's verification email."
        : data.error || "Failed to initiate checkout");

      const serverAmountPaisa = Number(data.amount);
      const checkoutAmountPaisa = Math.round(displayBreakdown.total * 100);
      if (Number.isSafeInteger(serverAmountPaisa) && serverAmountPaisa !== checkoutAmountPaisa) {
        if (data.pricing) setQuote({ inputs: pricingInputs, pricing: data.pricing });
        setIsProcessing(false);
        toast.info("Delivery and tax totals were refreshed from your order details. Review the updated total and continue to payment.");
        return;
      }


      // Load Razorpay Checkout SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay payment gateway. Please check your internet connection.");
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || "INR",
        name: "CustomWorks",
        description: `Order #${data.orderId}`,
        image: "/images/logo-light-v2.png",
        order_id: data.razorpayOrderId,
        prefill: {
          name: address.name,
          email: user?.email || "",
          contact: address.phone,
        },
        theme: {
          color: "#0A0A0A",
        },
        handler: async function (response: any) {
          try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
            const verification = await fetch(`${apiUrl}/orders/${data.orderId}/verify-payment`, {
              method: "POST",
              headers: { Authorization: headers.Authorization, "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const result = await verification.json();
            if (verification.ok && result.success && result.status === "PAID") clearCart();
          } catch (e) {
            console.error("Verification fetch error:", e);
          }
          window.location.href = `/order-success?order_id=${encodeURIComponent(data.orderId)}`;
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            toast.info("Payment window closed. You can retry when ready.");
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", function (response: any) {
        console.error("Razorpay payment failed:", response.error);
        toast.error(response.error?.description || "Payment failed. Please try another method.");
        setIsProcessing(false);
      });
      rzp.open();

    } catch (err: any) {
      console.error("Checkout submission error:", err);
      const isNetworkError = err?.message === "Failed to fetch" || err?.name === "TypeError";
      const userMessage = isNetworkError
        ? "Unable to reach checkout server. Please ensure the backend is running and try again."
        : err.message || "An error occurred during checkout";
      toast.error(userMessage);
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <h1 className="text-2xl sm:text-3xl font-black text-[color:var(--cw-black)] mb-4 sm:mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6 sm:mb-10">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => step > s.id && setStep(s.id)}
              className={cn(
                "h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold flex-shrink-0 transition-all",
                step > s.id ? "bg-[#22C55E] text-white cursor-pointer" :
                step === s.id ? "bg-[color:var(--cw-black)] text-white" :
                "bg-[#E5E5E5] text-[#9A9A9A] cursor-default",
              )}
              disabled={step <= s.id}
              aria-current={step === s.id ? "step" : undefined}
            >
              {step > s.id ? <Check size={14} className="sm:w-4 sm:h-4" /> : s.id}
            </button>
            <span className={cn("text-xs sm:text-sm font-medium hidden sm:block", step === s.id ? "text-[color:var(--cw-black)]" : "text-[#9A9A9A]")}>
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={cn("flex-1 h-px", step > s.id ? "bg-[#22C55E]" : "bg-[#E5E5E5]")} />
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <div className="bg-white rounded-2xl border border-[#E5E5E5] p-4 sm:p-6">
                  <h2 className="font-bold text-lg text-[color:var(--cw-black)] mb-5">Shipping Address</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Full Name & Phone */}
                    <div className="flex flex-col gap-1.5 sm:col-span-1">
                      <label htmlFor="addr-name" className="text-sm font-medium text-[color:var(--cw-black)]">Full Name</label>
                      <input
                        id="addr-name"
                        type="text"
                        placeholder="John Doe"
                        value={address.name || ""}
                        onChange={(e) => setAddress((a) => ({ ...a, name: e.target.value }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5 sm:col-span-1">
                      <label htmlFor="addr-phone" className="text-sm font-medium text-[color:var(--cw-black)]">Phone Number</label>
                      <input
                        id="addr-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={address.phone || ""}
                        onChange={(e) => setAddress((a) => ({ ...a, phone: e.target.value }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                      />
                    </div>

                    {/* Address Line 1 */}
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label htmlFor="addr-line1" className="text-sm font-medium text-[color:var(--cw-black)]">Address Line 1</label>
                      <input
                        id="addr-line1"
                        type="text"
                        placeholder="Flat/House No., Building, Street"
                        value={address.line1 || ""}
                        onChange={(e) => setAddress((a) => ({ ...a, line1: e.target.value }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                      />
                    </div>

                    {/* Address Line 2 */}
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label htmlFor="addr-line2" className="text-sm font-medium text-[color:var(--cw-black)]">Address Line 2 (Optional)</label>
                      <input
                        id="addr-line2"
                        type="text"
                        placeholder="Landmark, Area, Colony"
                        value={address.line2 || ""}
                        onChange={(e) => setAddress((a) => ({ ...a, line2: e.target.value }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                      />
                    </div>

                    {/* Pincode with Auto-fill, State dropdown, City dropdown */}
                    <IndiaLocationFields
                      pincode={address.pincode}
                      state={address.state}
                      city={address.city}
                      onChange={(updates) => setAddress((a) => ({ ...a, ...updates }))}
                    />

                    {/* Company Name (Optional) */}
                    <div className="flex flex-col gap-1.5 sm:col-span-1">
                      <label htmlFor="addr-companyName" className="text-sm font-medium text-[color:var(--cw-black)]">Company Name (Optional)</label>
                      <input
                        id="addr-companyName"
                        type="text"
                        placeholder="e.g. Acme Media Pvt Ltd"
                        value={address.companyName || ""}
                        onChange={(e) => setAddress((a) => ({ ...a, companyName: e.target.value }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                      />
                    </div>

                    {/* GSTIN (Optional) */}
                    <div className="flex flex-col gap-1.5 sm:col-span-1">
                      <div className="flex items-center justify-between">
                        <label htmlFor="addr-gstin" className="text-sm font-medium text-[color:var(--cw-black)]">GSTIN (Optional)</label>
                        <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          Input Tax Credit
                        </span>
                      </div>
                      <input
                        id="addr-gstin"
                        type="text"
                        placeholder="15-digit GSTIN (e.g. 29ABCDE1234F1Z5)"
                        value={address.gstin || ""}
                        maxLength={15}
                        onChange={(e) => setAddress((a) => ({ ...a, gstin: e.target.value.toUpperCase().replace(/\s/g, "") }))}
                        className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)] font-mono uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:font-sans"
                      />
                    </div>
                    {address.gstin && (
                      <div className="sm:col-span-2 flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                        <span className="font-bold">✦ B2B Tax Invoice:</span>
                        <span>Your 15-character GSTIN will be itemized on the final tax invoice for full Input Tax Credit (ITC).</span>
                      </div>
                    )}
                  </div>

                  {/* Shipping Method Section */}
                  <div className="mt-8 border-t border-[#E5E5E5] pt-6">
                    <h3 className="font-bold text-base text-[color:var(--cw-black)] mb-4">Choose Shipping Method</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {activeShippingMethods.map((method) => {
                        const freeAbove = Number(method.freeAbove) || 0;
                        const isFree = freeAbove > 0 && sub >= freeAbove;
                        const cost = isFree ? 0 : Number(method.price) || 0;
                        const description = [
                          method.description,
                          isFree
                            ? `FREE (above ₹${freeAbove.toLocaleString("en-IN")})`
                            : freeAbove > 0
                              ? `₹${cost} (free above ₹${freeAbove.toLocaleString("en-IN")})`
                              : `₹${cost}`,
                          method.estimatedDays,
                        ].filter(Boolean).join(" · ");
                        return (
                        <label
                          key={method.id}
                          className={cn(
                            "border rounded-xl p-4 flex flex-col justify-between cursor-pointer transition-all hover:bg-zinc-50",
                            shippingMethod === method.id
                              ? "border-[color:var(--cw-black)] bg-[color:var(--cw-black)]/5 ring-1 ring-[color:var(--cw-black)]"
                              : "border-[#E5E5E5] bg-white"
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <input
                              type="radio"
                              name="shippingMethod"
                              value={method.id}
                              checked={shippingMethod === method.id}
                              onChange={() => setShippingMethod(method.id as any)}
                              className="mt-1 h-4 w-4 accent-black text-brand-black cursor-pointer"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[color:var(--cw-black)] truncate">{method.name}</p>
                              <p className="text-xs text-[#6B6B6B] mt-1 leading-normal">{description}</p>
                            </div>
                          </div>
                          <p className="text-sm font-black text-[color:var(--cw-black)] mt-3 text-right">
                            {cost === 0 ? "FREE" : formatPrice(cost)}
                          </p>
                        </label>
                      );})}
                      {activeShippingMethods.length === 0 && (
                        <p className="text-sm text-[#6B6B6B]">No shipping methods are currently available. Please contact us for delivery options.</p>
                      )}
                    </div>
                  </div>

                  <Button variant="accent" size="lg" className="mt-6 w-full" onClick={() => {
                    if (validateAddress()) {
                      setStep(2);
                    }
                  }}>
                    Continue to Payment
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6">
                  <h2 className="font-bold text-lg text-[color:var(--cw-black)] mb-2">Payment Method</h2>
                  <div className="flex items-center gap-2 mb-6 p-3 bg-green-50 rounded-xl">
                    <ShieldCheck size={16} className="text-green-600" />
                    <p className="text-xs text-green-700 font-medium">100% secure checkout. Your payment info is encrypted.</p>
                  </div>
                  
                  <div className="space-y-3">
                    {/* Pay Online */}
                    <div 
                      className="border rounded-xl p-4 border-[color:var(--cw-black)] bg-[color:var(--cw-black)]/5 ring-1 ring-[color:var(--cw-black)]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-5 w-5 rounded-full border-2 border-zinc-300 flex items-center justify-center flex-shrink-0">
                          <div className="h-2.5 w-2.5 rounded-full bg-[color:var(--cw-black)]" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-[color:var(--cw-black)]">Pay Online</p>
                          <p className="text-xs text-[#6B6B6B] mt-0.5">UPI · Credit/Debit Card · Net Banking · Wallets</p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <Smartphone size={16} className="text-[#6B6B6B]" />
                          <CreditCard size={16} className="text-[#6B6B6B]" />
                          <Landmark size={16} className="text-[#6B6B6B]" />
                        </div>
                      </div>
                      <p className="text-xs text-[#6B6B6B] mt-3 ml-8">Complete your payment securely via Razorpay (UPI, Cards, NetBanking, Wallets).</p>
                    </div>
                  </div>

                  <Button variant="accent" size="lg" className="mt-6 w-full" onClick={() => setStep(3)}>
                    Continue to Review
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <div className="bg-white rounded-3xl border border-[#E5E5E5] p-6 space-y-6">
                  <div>
                    <h2 className="font-bold text-lg text-[color:var(--cw-black)] mb-1">Review Your Order</h2>
                    <p className="text-xs text-zinc-500 font-medium">Please review item options, design requirements, and delivery coordinates.</p>
                  </div>

                  <div className="space-y-4">
                    {items.map((item) => {
                      const product = PRODUCTS_CATALOG.find((p) => p.id === item.productId);
                      const parsed = parseCustomSummary(item.customSummary);
                      const currentOptions = parseOptionsFromString(item.variant || "Standard", product);

                      return (
                        <div key={item.id} className="bg-white rounded-3xl border border-[#E5E5E5] p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col gap-5">
                          {/* Product Image & Info Row */}
                          <div className="flex gap-4 sm:gap-5">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-[#F5F5F5] flex-shrink-0 border border-[#E5E5E5]">
                              <img
                                src={item.image || "/images/placeholder-product.jpg"}
                                alt={item.name}
                                className="object-cover w-full h-full"
                              />
                            </div>
                            
                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                              <div>
                                <div className="flex justify-between items-start gap-4">
                                  <h3 className="text-base font-bold text-[color:var(--cw-black)] truncate">{item.name}</h3>
                                  <p className="text-base font-black text-[color:var(--cw-black)] shrink-0">
                                    {formatPrice(item.price * item.quantity)}
                                  </p>
                                </div>
                                <p className="text-xs text-[#6B6B6B] mt-0.5">
                                  {formatPrice(item.price)} each
                                </p>
                              </div>

                              {/* Quantity Controls & Delete */}
                              <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                                      const moq = Math.max(1, Number(item.moq || 1));
                                      handleUpdateOptionOrQuantity(item.id, item, Math.max(moq, item.quantity - step));
                                    }}
                                    disabled={item.quantity <= (item.moq || 1)}
                                    className="h-8 w-8 rounded-xl border border-[#E5E5E5] flex items-center justify-center hover:border-[color:var(--cw-black)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[#E5E5E5] transition-all bg-white cursor-pointer"
                                    aria-label="Decrease quantity"
                                  >
                                    <Minus size={14} />
                                  </button>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value, 10);
                                      if (!isNaN(val)) handleUpdateOptionOrQuantity(item.id, item, val);
                                    }}
                                    onBlur={() => {
                                      const moq = Math.max(1, Number(item.moq || 1));
                                      const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                                      if (item.quantity < moq) {
                                        handleUpdateOptionOrQuantity(item.id, item, moq);
                                      } else if (step > 1) {
                                        const rem = (item.quantity - moq) % step;
                                        if (rem !== 0) {
                                          const snapped = item.quantity - rem + (rem >= step / 2 ? step : 0);
                                          handleUpdateOptionOrQuantity(item.id, item, Math.max(moq, snapped));
                                        }
                                      }
                                    }}
                                    min={item.moq || 1}
                                    step={item.increment || (item as any).quantityIncrement || 1}
                                    className="w-16 text-center text-sm font-semibold border-x border-[#E5E5E5] focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const step = Math.max(1, Number(item.increment || (item as any).quantityIncrement || 1));
                                      handleUpdateOptionOrQuantity(item.id, item, item.quantity + step);
                                    }}
                                    className="h-8 w-8 rounded-xl border border-[#E5E5E5] flex items-center justify-center hover:border-[color:var(--cw-black)] transition-all bg-white cursor-pointer"
                                    aria-label="Increase quantity"
                                  >
                                    <Plus size={14} />
                                  </button>
                                  {((item.increment && item.increment > 1) || ((item as any).quantityIncrement && (item as any).quantityIncrement > 1)) ? (
                                    <span className="text-[10px] text-zinc-500 font-mono">
                                      (+{item.increment || (item as any).quantityIncrement})
                                    </span>
                                  ) : null}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeItem(item.id)}
                                  className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-red-50 hover:text-red-500 text-zinc-400 border border-[#E5E5E5] hover:border-red-200 transition-colors cursor-pointer"
                                  aria-label="Remove item"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Product Option Selectors / Configuration Dropdowns */}
                          {product?.options && product.options.length > 0 && (
                            <div className="pt-4 border-t border-[#E5E5E5] grid gap-4 sm:grid-cols-2 bg-zinc-50/50 p-4 rounded-2xl border border-zinc-100">
                              {product.options.map((opt) => {
                                if (opt.key === "bannerDimensions") {
                                  const dimensions = currentOptions[opt.key] || { width: 6, height: 4 };
                                  return (
                                    <div key={opt.key} className="sm:col-span-2 flex flex-col gap-1.5">
                                      <label className="text-xs font-semibold text-brand-black block">Dimensions (Width × Height in Feet)</label>
                                      <div className="flex gap-2">
                                        <input
                                          type="number"
                                          min={1}
                                          value={dimensions.width}
                                          onChange={(e) => {
                                            const newWidth = Number(e.target.value) || 1;
                                            handleUpdateOptionOrQuantity(item.id, item, item.quantity, opt.key, { ...dimensions, width: newWidth });
                                          }}
                                          className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                                          placeholder="Width"
                                        />
                                        <span className="flex items-center text-xs font-bold text-zinc-400">×</span>
                                        <input
                                          type="number"
                                          min={1}
                                          value={dimensions.height}
                                          onChange={(e) => {
                                            const newHeight = Number(e.target.value) || 1;
                                            handleUpdateOptionOrQuantity(item.id, item, item.quantity, opt.key, { ...dimensions, height: newHeight });
                                          }}
                                          className="w-full h-10 px-3 rounded-lg border border-[#E5E5E5] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-black)]"
                                          placeholder="Height"
                                        />
                                      </div>
                                    </div>
                                  );
                                }

                                return (
                                  <div key={opt.key} className="flex flex-col gap-1.5">
                                    <label htmlFor={`review-opt-${opt.key}-${item.id}`} className="text-xs font-semibold text-brand-black block">
                                      {opt.name}
                                    </label>
                                    <div className="relative">
                                      <select
                                        id={`review-opt-${opt.key}-${item.id}`}
                                        value={currentOptions[opt.key] || opt.defaultValue}
                                        onChange={(e) => handleUpdateOptionOrQuantity(item.id, item, item.quantity, opt.key, e.target.value)}
                                        className="w-full appearance-none px-3 py-2 pr-8 bg-white border border-[#E5E5E5] rounded-xl text-[color:var(--cw-black)] text-xs font-semibold focus:outline-none focus:border-brand-black focus:ring-1 focus:ring-[color:var(--cw-black)] cursor-pointer transition-all duration-200 hover:border-zinc-450"
                                      >
                                        {opt.choices?.map((choice) => (
                                          <option key={choice.value} value={choice.value}>
                                            {choice.label}
                                          </option>
                                        ))}
                                      </select>
                                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-500">
                                        <ChevronDown size={14} />
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Uploaded Files Section */}
                          <div className="pt-4 border-t border-[#E5E5E5] space-y-3">
                            <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 block">Uploaded Artwork Files</label>
                            {parsed.artworks.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                {parsed.artworks.map((art, idx) => (
                                  <div key={idx} className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50/70 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 font-mono shadow-3xs">
                                    <a
                                      href={getFullFileUrl(art.url)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title="Click to view file"
                                      className="hover:underline hover:text-indigo-900 max-w-[200px] truncate"
                                    >
                                      {art.name}
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteFile(item.id, item, idx)}
                                      title="Remove file"
                                      className="hover:text-red-500 text-zinc-400 p-0.5 hover:bg-zinc-100 rounded-md transition-colors shrink-0"
                                    >
                                      <X size={12} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-[#9A9A9A] italic">No artwork files uploaded. (Design team will contact you)</p>
                            )}

                            {/* Add/Upload Files */}
                            <div>
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 border border-[#E5E5E5] rounded-xl text-xs font-bold text-[color:var(--cw-black)] cursor-pointer transition-colors">
                                <Upload size={12} className={uploadingItemId === item.id ? "animate-spin" : ""} />
                                <span>{uploadingItemId === item.id ? "Uploading..." : "Upload Files"}</span>
                                <input
                                  type="file"
                                  multiple
                                  disabled={uploadingItemId === item.id}
                                  onChange={(e) => handleUploadFiles(item.id, item, e.target.files)}
                                  className="hidden"
                                  accept=".pdf,.png,.cdr,.psd,.ai,.eps,.jpg,.jpeg"
                                />
                              </label>
                            </div>
                          </div>

                          {/* Specifications & Need Design Help Section */}
                          <div className="pt-4 border-t border-[#E5E5E5] space-y-3">
                            <label className="flex items-start gap-2.5 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={parsed.needsHelp}
                                onChange={(e) => handleUpdateItemField(item.id, item, { needsHelp: e.target.checked })}
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 accent-black cursor-pointer mt-0.5"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[color:var(--cw-black)]">I need help creating / adjusting the design</p>
                                <p className="text-[10px] text-zinc-500 leading-normal">Our design team will assist with formatting, sizing, and details</p>
                              </div>
                            </label>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] uppercase tracking-wider font-bold text-zinc-500">Design Specifications & Notes</label>
                              <textarea
                                value={parsed.specs}
                                onChange={(e) => handleUpdateItemField(item.id, item, { specs: e.target.value })}
                                placeholder="Enter specific guidelines, size preferences, text to print, or other notes for the production team..."
                                className="w-full h-16 p-2.5 bg-white border border-[#E5E5E5] rounded-xl text-xs text-[color:var(--cw-black)] placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[color:var(--cw-black)] resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Delivery address summary */}
                  <div className="bg-[#FAFAFA] rounded-xl p-4 mb-6">
                    <p className="text-xs font-semibold text-[color:var(--cw-black)] mb-1">Delivering to</p>
                    <p className="text-sm text-[#6B6B6B]">
                      {address.companyName ? <span className="font-semibold text-[color:var(--cw-black)]">{address.companyName} · </span> : null}
                      {address.name} · {address.phone}<br />
                      {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />
                      {address.city}, {address.state} – {address.pincode}
                      {address.gstin && (
                        <>
                          <br />
                          <span className="inline-flex items-center gap-1.5 mt-1.5 text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                            GSTIN: {address.gstin}
                          </span>
                        </>
                      )}
                    </p>
                    {address.city && address.pincode && (
                      <div className="mt-3 pt-3 border-t border-zinc-200/60">
                        <span className="inline-flex items-center rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
                          {activeShippingMethods.find((method) => method.id === shippingMethod)?.name || "Shipping method"}
                        </span>
                      </div>
                    )}
                  </div>
                  <Button 
                    variant="accent" 
                    size="lg" 
                    className="w-full"
                    onClick={handleCheckout}
                    disabled={isProcessing}
                  >
                    {isProcessing ? "Processing..." : `Place Order · ${formatPrice(finalTotal)}`}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 sticky top-24 space-y-4">
            <h3 className="font-bold text-sm text-[color:var(--cw-black)]">Order Summary</h3>

            {/* Coupon Code Input & Applied State */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase text-[#77736B]">
                Discount Coupon
              </label>
              {couponCode ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-bold font-mono">
                    <Tag size={13} />
                    <span>{couponCode}</span>
                    <span className="text-[10px] font-sans font-normal text-emerald-700">
                      (−{formatPrice(couponDiscount)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer flex items-center gap-0.5"
                  >
                    <X size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (e.g. WELCOME10)"
                    className="flex-1 px-3 py-1.5 text-xs font-mono uppercase bg-zinc-50 border border-[#E5E5E5] rounded-xl text-[color:var(--cw-black)] focus:outline-none focus:border-[color:var(--cw-black)]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-[color:var(--cw-black)] hover:bg-zinc-800 text-white font-bold text-xs cursor-pointer transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
            </div>

            {/* Transparent Tax and Charges Breakdown */}
            <div className="space-y-2 text-xs border-y border-[#E5E5E5] py-3">
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">{displayBreakdown.pricesIncludeGst ? "Items Subtotal (Incl. GST)" : "Taxable Subtotal"}</span>
                <span className="font-mono font-bold">{formatPrice(displayBreakdown.subtotal)}</span>
              </div>

              {displayBreakdown.pricesIncludeGst && (
                <div className="flex justify-between text-[#6B6B6B] text-[11px]">
                  <span>Taxable Value (Excl. Tax)</span>
                  <span className="font-mono">{formatPrice(displayBreakdown.taxableAmount)}</span>
                </div>
              )}

              {/* GST Breakdown */}
              <div className="space-y-1 bg-zinc-50 p-2.5 rounded-xl border border-zinc-200/60 text-[11px]">
                <div className="flex justify-between text-[#6B6B6B]">
                  <span>CGST</span>
                  <span className="font-mono">{formatPrice(displayBreakdown.cgst)}</span>
                </div>
                <div className="flex justify-between text-[#6B6B6B]">
                  <span>SGST</span>
                  <span className="font-mono">{formatPrice(displayBreakdown.sgst)}</span>
                </div>
                <div className="flex justify-between text-[color:var(--cw-black)] font-bold border-t border-zinc-200 pt-1 mt-1">
                  <span>Total GST ({displayBreakdown.effectiveGstPct}% {displayBreakdown.pricesIncludeGst ? "included" : "added"})</span>
                  <span className="font-mono">{formatPrice(displayBreakdown.gstAmount)}</span>
                </div>
              </div>

              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">Shipping &amp; Handling</span>
                <div className="text-right">
                  <span className={displayBreakdown.shipping === 0 ? "text-emerald-700 font-bold" : "font-mono font-bold"}>
                    {displayBreakdown.shipping === 0 ? "FREE" : formatPrice(displayBreakdown.shipping)}
                  </span>
                </div>
              </div>

              {displayBreakdown.discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Coupon Discount ({couponCode})</span>
                  <span className="font-mono">−{formatPrice(displayBreakdown.discount)}</span>
                </div>
              )}

              <div className="border-t border-[#E5E5E5] pt-2 flex justify-between font-bold text-base text-[color:var(--cw-black)]">
                <span>Total Payable</span>
                <span className="font-mono font-black">{formatPrice(displayBreakdown.total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#6B6B6B] leading-tight">
              <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
              <span>Inclusive of all GST. Instant B2B tax invoice issued with payment.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
