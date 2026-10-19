"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Package, Heart, Bookmark, LogOut, ChevronRight, Loader2, Edit2, X, AlertCircle, ShoppingBag, RefreshCw, ArrowUpRight, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { signOut, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/useAuth";
import { getUserProfile, saveUserProfile, UserProfile } from "@/lib/profile-service";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";

const statusConfig = {
  pending_payment: { label: "Pending Payment", variant: "warning" as const },
  order_received: { label: "Order Received", variant: "default" as const },
  processing: { label: "Processing", variant: "warning" as const },
  artwork_review: { label: "Artwork Review", variant: "warning" as const },
  approved_for_printing: { label: "Approved for Printing", variant: "success" as const },
  printing_in_progress: { label: "Printing in Progress", variant: "warning" as const },
  packed: { label: "Packed", variant: "warning" as const },
  dispatched: { label: "Dispatched", variant: "success" as const },
  delivered: { label: "Delivered", variant: "success" as const },
  cancelled: { label: "Cancelled", variant: "error" as const },
  processing_order: { label: "Processing Order", variant: "warning" as const }
};

function safeHttpsUrl(value?: string) {
  try {
    const url = new URL(value || '');
    return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}

interface DashboardOrderItem {
  productId?: string;
  productName?: string;
  name?: string;
  quantity?: number;
}

interface DashboardOrder {
  id: string;
  status?: string;
  date?: string;
  items?: DashboardOrderItem[];
  pricing?: { totalAmount?: number };
  total?: number;
  swipeInvoiceUrl?: string;
  invoiceUrl?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}

export default function AccountDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Profile States
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile>({
    name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", companyName: "", gstin: ""
  });
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);

  // Orders States
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [ordersRetry, setOrdersRetry] = useState(0);

  // Load orders
  useEffect(() => {
    async function loadOrders() {
      if (!user || !user.email) return;
      setLoadingOrders(true);
      setOrdersError(null);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
        const token = await user.getIdToken();
        const res = await fetch(`${apiUrl}/orders/customer/${user.email}`, {
          headers: {
            "Authorization": `Bearer ${token}`
          },
          cache: "no-store"
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.orders) {
            setOrders(data.orders);
          }
        } else {
          const error = await res.json().catch(() => null);
          setOrdersError(error?.code === "CUSTOMER_EMAIL_NOT_VERIFIED"
            ? "Verify your email address to view your orders. Check your inbox for Firebase's verification email."
            : "Failed to fetch order history from the server.");
        }
      } catch (err) {
        console.error("Failed to load customer orders:", err);
        setOrdersError("Unable to connect to the server. Please check if the backend is running.");
      } finally {
        setLoadingOrders(false);
      }
    }
    loadOrders();
  }, [user, ordersRetry]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // Load profile details
  useEffect(() => {
    async function loadProfile() {
      if (!user) return;
      setFetchingProfile(true);
      try {
        const data = await getUserProfile(user.uid);
        const resolvedProfile = data || {
          name: user.displayName || "",
          phone: user.phoneNumber || "",
          line1: "", line2: "", city: "", state: "", pincode: "", companyName: "", gstin: ""
        };
        setProfile(resolvedProfile);
        setEditForm(resolvedProfile);
        const isIncomplete = !resolvedProfile.phone || !resolvedProfile.line1 || !resolvedProfile.city || !resolvedProfile.pincode;
        const isSkipped = sessionStorage.getItem("customworks_onboarding_skipped") === "true";
        if (isIncomplete && !isSkipped) setShowOnboarding(true);
      } catch (err) {
        console.error("Failed to load user profile:", err);
      } finally {
        setFetchingProfile(false);
      }
    }

    loadProfile();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/login");
  };

  const handleSaveProfile = async (formData: UserProfile) => {
    if (!user) return;

    // Validate fields
    const nameTrimmed = formData.name?.trim() || "";
    if (!nameTrimmed) {
      toast.error("Full name is required.");
      return;
    }
    if (nameTrimmed.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (!/^[a-zA-Z\s]+$/.test(nameTrimmed)) {
      toast.error("Name can only contain letters and spaces.");
      return;
    }

    let phoneDigits = formData.phone?.trim().replace(/\D/g, "") || "";
    if (phoneDigits.length === 12 && phoneDigits.startsWith("91")) {
      phoneDigits = phoneDigits.slice(2);
    }
    if (!formData.phone?.trim()) {
      toast.error("Phone number is required.");
      return;
    }
    if (phoneDigits.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }

    if (formData.line1 && formData.line1.trim().length < 5) {
      toast.error("Address line 1 must be at least 5 characters.");
      return;
    }

    if (formData.city) {
      const cityTrimmed = formData.city.trim();
      if (cityTrimmed.length < 2 || !/^[a-zA-Z\s]+$/.test(cityTrimmed)) {
        toast.error("Please enter a valid city name.");
        return;
      }
    }

    if (formData.state) {
      const stateTrimmed = formData.state.trim();
      if (stateTrimmed.length < 2 || !/^[a-zA-Z\s]+$/.test(stateTrimmed)) {
        toast.error("Please enter a valid state name.");
        return;
      }
    }

    if (formData.pincode) {
      const pincodeDigits = formData.pincode.trim().replace(/\D/g, "");
      if (pincodeDigits.length !== 6) {
        toast.error("Pincode must be exactly 6 digits.");
        return;
      }
    }

    setSaving(true);
    try {
      // If name changed, update Firebase Auth profile too
      if (formData.name && formData.name !== user.displayName) {
        await updateProfile(user, { displayName: formData.name });
      }

      await saveUserProfile(user.uid, formData);
      setProfile(formData);
      setIsEditing(false);
      setShowOnboarding(false);
      toast.success("Account details saved successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save account details.");
    } finally {
      setSaving(false);
    }
  };

  const handleSkipOnboarding = () => {
    sessionStorage.setItem("customworks_onboarding_skipped", "true");
    setShowOnboarding(false);
    toast.info("You can fill in your details later from the Profile section.");
  };

  // Loading state
  if (loading || (user && fetchingProfile)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-brand-muted" />
      </div>
    );
  }

  // Not signed in — redirect handled by useEffect, show nothing
  if (!user) return null;

  const displayName = profile?.name || user.displayName || user.email?.split("@")[0] || "User";
  const initials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Safe formatting to avoid hydration mismatches
  const getFormattedDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return "—";
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      return `${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch {
      return "—";
    }
  };
  const memberSince = getFormattedDate(user.metadata.creationTime);

  const isProfileIncomplete = !profile?.phone || !profile?.line1 || !profile?.city || !profile?.pincode;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="mb-7 border-b border-[#DED8CC] pb-5 sm:mb-9">
        <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.2em] text-[#6B675F]">Customer studio / Account</p>
        <h1 className="mt-2 font-anton text-4xl uppercase leading-none text-[#171715] sm:text-5xl">Welcome back, {displayName.split(" ")[0]}</h1>
        <p className="mt-2 text-sm text-[#66645E]">Your orders, saved ideas and account details in one place.</p>
      </header>

      <nav aria-label="Account shortcuts" className="mb-7 grid grid-cols-3 gap-2 sm:mb-9 sm:gap-3">
        {[
          { href: "/wishlist", icon: Heart, label: "Wishlist", note: "Saved products" },
          { href: "/cart", icon: ShoppingBag, label: "Shopping bag", note: "Ready when you are" },
          { href: "/dashboard#account-details", icon: User, label: "Account details", note: "Profile & address" },
        ].map(({ href, icon: Icon, label, note }) => <Link key={href} href={href} className="group flex min-h-24 flex-col justify-between border border-[#DED8CC] bg-[#FBF7EF] p-3 transition-colors hover:border-[#171715] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715] sm:min-h-28 sm:p-4">
          <div className="flex items-start justify-between"><Icon size={17} className="text-[#171715]"/><ArrowUpRight size={14} className="text-[#77736B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/></div>
          <div><p className="font-anton text-base uppercase leading-none sm:text-lg">{label}</p><p className="mt-1 hidden text-[11px] text-[#77736B] sm:block">{note}</p></div>
        </Link>)}
      </nav>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border border-brand-border overflow-hidden shadow-md">
            <div className="p-5 border-b border-brand-border bg-brand-surface text-brand-black">
              <div className="h-12 w-12 rounded-full bg-brand-black flex items-center justify-center text-lg text-white font-black mb-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={displayName} className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <p className="font-bold truncate">{displayName}</p>
              <p className="text-brand-muted text-sm truncate">{user.email}</p>
            </div>
            <nav>
              {[
                { href: "/dashboard",     icon: User,     label: "Profile" },
                { href: "/orders",         icon: Package,  label: "My Orders" },
                { href: "/saved-designs",  icon: Bookmark, label: "Saved Designs" },
                { href: "/wishlist",        icon: Heart,    label: "Wishlist" },
              ].map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between px-5 py-3.5 text-sm font-medium text-brand-muted hover:text-brand-black hover:bg-brand-surface transition-colors border-b border-brand-border last:border-0"
                >
                  <span className="flex items-center gap-2.5"><Icon size={15} />{label}</span>
                  <ChevronRight size={13} className="text-[#9A9A9A]" />
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 w-full px-5 py-3.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut size={15} /> Logout
              </button>
            </nav>
          </div>
        </div>

        {/* Main content */}
        <div className="md:col-span-2 space-y-6">
          {/* Notification Alert for incomplete profile */}
          {isProfileIncomplete && !isEditing && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 shadow-xs">
              <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <h4 className="font-bold text-amber-900 text-sm">Account details incomplete</h4>
                <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                  Provide your default shipping details now so you don&apos;t have to fill them in at checkout every time.
                </p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-amber-900 underline mt-2 hover:text-amber-950 transition-colors"
                >
                  Complete Setup Now
                </button>
              </div>
            </div>
          )}

          {/* Profile card */}
          <div id="account-details" className="bg-white rounded-2xl border border-brand-border p-6 shadow-md">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-brand-black text-lg">Profile Information</h2>
              {!isEditing && (
                <button
                  onClick={() => {
                    setEditForm(profile || { name: displayName });
                    setIsEditing(true);
                  }}
                  className="text-xs font-bold text-brand-black border border-brand-border rounded-lg px-3 py-1.5 flex items-center gap-1.5 bg-white hover:bg-brand-surface transition-all shadow-xs"
                >
                  <Edit2 size={12} /> Edit Details
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(editForm); }} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={editForm.name || ""}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={editForm.phone || ""}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Address Line 1</label>
                    <input
                      type="text"
                      required
                      placeholder="Flat/House No., Building, Street"
                      value={editForm.line1 || ""}
                      onChange={(e) => setEditForm({ ...editForm, line1: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      placeholder="Landmark, Area, Colony"
                      value={editForm.line2 || ""}
                      onChange={(e) => setEditForm({ ...editForm, line2: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">City</label>
                    <input
                      type="text"
                      required
                      placeholder="Bengaluru"
                      value={editForm.city || ""}
                      onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">State</label>
                    <input
                      type="text"
                      required
                      placeholder="Karnataka"
                      value={editForm.state || ""}
                      onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Pincode</label>
                    <input
                      type="text"
                      required
                      value={editForm.pincode || ""}
                      onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">Company Name (Optional)</label>
                    <input
                      type="text"
                      value={editForm.companyName || ""}
                      onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="text-xs font-semibold text-brand-black">GSTIN (Optional)</label>
                    <input
                      type="text"
                      value={editForm.gstin || ""}
                      onChange={(e) => setEditForm({ ...editForm, gstin: e.target.value })}
                      className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <Button type="submit" variant="accent" size="sm" disabled={saving}>
                    {saving ? "Saving..." : "Save Details"}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setIsEditing(false)} disabled={saving}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <p className="text-[#9A9A9A] text-xs mb-0.5">Full Name</p>
                  <p className="text-brand-black font-semibold">{displayName}</p>
                </div>
                <div>
                  <p className="text-[#9A9A9A] text-xs mb-0.5">Email</p>
                  <p className="text-brand-black font-semibold truncate">{user.email ?? "—"}</p>
                </div>
                <div>
                  <p className="text-[#9A9A9A] text-xs mb-0.5">Phone</p>
                  <p className="text-brand-black font-semibold">{profile?.phone || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-[#9A9A9A] text-xs mb-0.5">Member Since</p>
                  <p className="text-brand-black font-semibold">{memberSince}</p>
                </div>
                <div className="sm:col-span-2 border-t border-brand-border pt-4">
                  <p className="text-[#9A9A9A] text-xs mb-1">Shipping Address</p>
                  {profile?.line1 ? (
                    <div className="text-brand-black font-medium space-y-0.5 bg-brand-surface/40 rounded-xl p-3.5 border border-brand-border">
                      <p>{profile.line1}</p>
                      {profile.line2 && <p>{profile.line2}</p>}
                      <p>{profile.city}, {profile.state} - {profile.pincode}</p>
                    </div>
                  ) : (
                    <p className="text-brand-muted italic text-xs">No default address provided.</p>
                  )}
                </div>
                {profile?.companyName && (
                  <div>
                    <p className="text-[#9A9A9A] text-xs mb-0.5">Company Name</p>
                    <p className="text-brand-black font-semibold">{profile.companyName}</p>
                  </div>
                )}
                {profile?.gstin && (
                  <div>
                    <p className="text-[#9A9A9A] text-xs mb-0.5">GSTIN</p>
                    <p className="text-brand-black font-semibold">{profile.gstin}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Recent orders */}
          <div className="bg-white rounded-2xl border border-brand-border p-6 shadow-md">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-brand-black">Recent Orders</h2>
              <Link href="/orders" className="text-sm text-black font-medium underline underline-offset-4 hover:opacity-85">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {loadingOrders ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="animate-spin text-brand-muted" size={20} />
                </div>
              ) : ordersError ? (
                <div className="text-center py-8 border border-dashed border-red-200 bg-red-50/50 rounded-2xl p-4 flex flex-col items-center">
                  <AlertCircle className="text-red-500 mb-2" size={24} />
                  <p className="text-sm text-red-900 font-semibold mb-1">Failed to load orders</p>
                  <p className="text-xs text-red-600 mb-3">{ordersError}</p>
                  <Button variant="outline" size="sm" onClick={() => setOrdersRetry((attempt) => attempt + 1)} className="gap-2"><RefreshCw size={13}/> Try again</Button>
                </div>
              ) : orders.length > 0 ? (
                orders.slice(0, 3).map((order) => {
                  const status = order.status
                    ? statusConfig[order.status as keyof typeof statusConfig] || { label: order.status.replaceAll("_", " "), variant: "muted" as const }
                    : { label: "Status unavailable", variant: "muted" as const };
                  const itemsCount = order.items?.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0) || 0;
                  const orderDate = order.date ? new Date(order.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
                  const orderTotal = order.pricing?.totalAmount || order.total || 0;
                  const firstItem = order.items?.[0];
                  const product = PRODUCTS_CATALOG.find((p) => p.id === firstItem?.productId || p.name === (firstItem?.productName || firstItem?.name));
                  const trackingUrl = safeHttpsUrl(order.trackingUrl);
                  const trackingNumber = order.trackingNumber;
                  return (
                    <div key={order.id} className="relative flex items-center gap-3 rounded-xl border border-brand-border p-3 transition-colors hover:bg-brand-surface sm:gap-4 sm:p-4">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#DED8CC] bg-[#F5F0E6] sm:h-16 sm:w-16">
                        {product?.images?.[0] ? <Image src={product.images[0]} alt={firstItem?.productName || firstItem?.name || product.name} fill sizes="64px" className="object-contain p-1"/> : <Package className="absolute inset-0 m-auto text-[#77736B]" size={20}/>}
                      </div>
                      <Link href={`/orders/${order.id}`} className="min-w-0 flex-1 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]">
                        <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-brand-black">#{order.id}</p><Badge variant={status.variant}>{status.label}</Badge></div>
                        <p className="mt-0.5 truncate text-xs text-[#6B675F]">{orderDate} · {itemsCount} {itemsCount === 1 ? "item" : "items"}</p>
                        {(trackingNumber || trackingUrl) && (trackingUrl ? <a href={trackingUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3F4D00] underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]"><Truck size={12}/>{trackingNumber ? `Track ${trackingNumber}` : "Track shipment"}</a> : <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#3F4D00]"><Truck size={12}/>{trackingNumber}</span>)}
                      </Link>
                      <Link href={`/orders/${order.id}`} className="flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171715]"><p className="text-xs font-bold sm:text-sm">{formatPrice(orderTotal)}</p><ChevronRight size={14} className="text-[#9A9A9A]" /></Link>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 border border-dashed border-brand-border rounded-2xl bg-brand-surface/20">
                  <p className="text-sm text-brand-muted mb-4">You haven&apos;t placed any orders yet.</p>
                  <Link href="/products">
                    <Button variant="accent" size="sm">
                      Start Shopping
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Modal */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-zinc-100 max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-brand-border bg-brand-surface/40 flex items-center justify-between">
              <div>
                <h3 className="font-black text-xl text-brand-black">Setup Your Account Details</h3>
                <p className="text-xs text-brand-muted mt-0.5">Fill in your address for a faster checkout</p>
              </div>
              <button
                onClick={handleSkipOnboarding}
                className="h-8 w-8 rounded-full border border-brand-border flex items-center justify-center text-brand-muted hover:text-brand-black bg-white transition-all shadow-xs"
              >
                <X size={15} />
              </button>
            </div>
            
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveProfile(editForm);
              }}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={editForm.name || ""}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={editForm.phone || ""}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Address Line 1</label>
                  <input
                    type="text"
                    required
                    placeholder="Flat/House No., Building, Street"
                    value={editForm.line1 || ""}
                    onChange={(e) => setEditForm({ ...editForm, line1: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    placeholder="Landmark, Area, Colony"
                    value={editForm.line2 || ""}
                    onChange={(e) => setEditForm({ ...editForm, line2: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">City</label>
                  <input
                    type="text"
                    required
                    placeholder="Bengaluru"
                    value={editForm.city || ""}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">State</label>
                  <input
                    type="text"
                    required
                    placeholder="Karnataka"
                    value={editForm.state || ""}
                    onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Pincode</label>
                  <input
                    type="text"
                    required
                    placeholder="560001"
                    value={editForm.pincode || ""}
                    onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">Company Name (Optional)</label>
                  <input
                    type="text"
                    value={editForm.companyName || ""}
                    onChange={(e) => setEditForm({ ...editForm, companyName: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-brand-black">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={editForm.gstin || ""}
                    onChange={(e) => setEditForm({ ...editForm, gstin: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-3 pt-4 border-t border-brand-border">
                <Button type="submit" variant="accent" className="flex-1" disabled={saving}>
                  {saving ? "Saving..." : "Save Details & Continue"}
                </Button>
                <Button type="button" variant="outline" className="flex-1" onClick={handleSkipOnboarding} disabled={saving}>
                  Skip for Now
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
