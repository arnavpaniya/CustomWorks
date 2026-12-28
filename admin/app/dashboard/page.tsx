"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createAdminFetch, setAdminCsrfToken } from "@/lib/adminFetch";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ShoppingBag,
  Clock,
  CreditCard,
  FileText,
  TrendingUp,
  Users,
  RefreshCw,
  Package,
  LogOut,
  Calendar,
  ChevronRight,
  X,
  Check,
  Truck,
  Sliders,
  FileDown,
  Search,
  Plus,
  Trash2,
  AlertCircle,
  HelpCircle,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Lock,
  Upload,
  MessageSquare,
  MessageCircle,
  Download,
  Settings,
  Mail,
  ToggleLeft,
  ToggleRight,
  Globe,
  Star,
  Eye,
  ExternalLink,
  Link as LinkIcon,
  Edit2,
  Save,
  Image as ImageIcon,
  Sparkles,
  Menu,
  Send,
  Tag,
  Zap,
  ShieldCheck,
  Quote,
  Phone,
  Share2,
  MapPin,
} from "lucide-react";
import { Chart, registerables } from "chart.js";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast, Toaster } from "sonner";
import { INDIA_STATES, INDIA_CITIES_BY_STATE } from "@/lib/india-locations";

Chart.register(...registerables);

// Define type structures
interface CustomerSnapshot {
  name: string;
  email: string;
  phone: string;
  profilePic?: string;
}

interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

interface Customization {
  text?: string;
  placement: string;
  textColor?: string;
  fontStyle: string;
  uploadedImageUrl?: string;
  additionalNotes?: string;
}

interface OrderItem {
  itemId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  variant: any;
  customization?: Customization;
  designStatus: string;
  customSummary?: string;
}

interface StatusHistory {
  status: string;
  changedAt: string;
  changedBy: string;
  note?: string;
}

interface AdminNote {
  note: string;
  addedAt: string;
  addedBy: string;
}

interface Order {
  id: string;
  date: string;
  customerSnapshot: CustomerSnapshot;
  shippingAddress: ShippingAddress;
  pricing: {
    subtotal: number;
    discountAmount: number;
    discountCode?: string;
    gst: number;
    shippingCharge: number;
    totalAmount: number;
  };
  payment: {
    status: "paid" | "partial" | "pending" | "cod";
    amountPaid: number;
  };
  status: "order_received" | "processing" | "artwork_review" | "approved_for_printing" | "printing_in_progress" | "packed" | "dispatched" | "delivered" | "returned" | "cancelled" | "ready_to_ship" | "designing";
  items: OrderItem[];
  statusHistory: StatusHistory[];
  adminNotes: AdminNote[];
  invoiceUrl?: string;
  artworkReview?: any[];
  trackingNumber?: string;
  trackingUrl?: string;
  swipeInvoiceId?: string;
  swipeInvoiceUrl?: string;
}

interface PriceTier {
  min: number;
  max: number;
  price: number;
}

interface OptionChoice {
  label: string;
  value: string;
  priceAdj?: number;
}

interface ProductOption {
  name: string;
  key: string;
  type?: string;
  choices?: OptionChoice[];
  defaultValue?: string;
}

interface Product {
  id: string;
  name: string;
  slug?: string;
  category?: string;
  badge?: string;
  price: number;
  original_price?: number;
  stock: number;
  variants: string;
  status: "Active" | "Draft" | "Archived";
  images?: string;
  moq?: number;
  increment?: number;
  description?: string;
  specifications?: string;
  pricing_rules?: string;
  upload_requirements?: string;
  customizer_type?: string;
  price_tiers?: PriceTier[];
  options?: ProductOption[];
  track_stock?: boolean;
  gst_rate?: number;
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  active: boolean;
}

interface ShippingMethodItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  freeAbove?: number;
  estimatedDays?: string;
  active: boolean;
}

interface CouponItem {
  id: string;
  code: string;
  description?: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minOrder?: number;
  maxDiscount?: number;
  active: boolean;
}

interface TaxConfig {
  defaultGstPct: number;
  pricesIncludeGst: boolean;
  showTaxBreakdown: boolean;
  originState: string;
  intraStateCgstPct: number;
  intraStateSgstPct: number;
  interStateIgstPct: number;
  hsnCodeDefault?: string;
}

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  review: string;
  rating: number;
  gender: "man" | "woman" | "neutral";
  avatarUrl?: string;
  active?: boolean;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "client-1",
    name: "IEEE Signal Processing Society",
    role: "Organising Committee",
    review: "The print quality was immaculate and delivery was right on schedule. The CustomWorks team made the entire ordering process seamless for our symposium.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/1.webp",
    active: true,
  },
  {
    id: "client-2",
    name: "BOUNCE",
    role: "Brand & Creative Lead",
    review: "Flawless color reproduction and premium finish. Our brand merchandise came out looking sharp and received great feedback from everyone.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/2.webp",
    active: true,
  },
  {
    id: "client-3",
    name: "Bright Life Educational Trust",
    role: "Trust Coordinator",
    review: "Exceptional attention to detail and reliable service. Everything was neatly packed and delivered within our timeline.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/3.webp",
    active: true,
  },
  {
    id: "client-4",
    name: "MISTA",
    role: "Team Coordinator",
    review: "Top-notch fabric quality and solid screen printing. The prints have held up really well even after multiple washes.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/4.webp",
    active: true,
  },
  {
    id: "client-5",
    name: "IRIS Forum NMIT",
    role: "Core Team Member",
    review: "CustomWorks handled our bulk order with great care. The print clarity exceeded our expectations and made our event stand out.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/5.webp",
    active: true,
  },
  {
    id: "client-6",
    name: "Utsaha Vaibhava (BMSIT&M)",
    role: "Fest Organising Committee",
    review: "CustomWorks handled our college fest merchandise with great care. The print clarity, vibrant colors, and fast delivery made our event coordination completely stress-free.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/6.webp",
    active: true,
  },
  {
    id: "client-7",
    name: "Semiconductors for Optoelectronic Devices",
    role: "Symposium Secretariat",
    review: "Professional print standards and elegant cardstock finish. Truly elevated the look of our conference materials.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/7.webp",
    active: true,
  },
  {
    id: "client-8",
    name: "CRCLE",
    role: "Design Lead",
    review: "Great communication, sharp execution, and premium feel. Exactly what we envisioned for our studio merchandise.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/8.webp",
    active: true,
  },
  {
    id: "client-9",
    name: "Team Arion",
    role: "Motorsports Team Lead",
    review: "Outstanding print durability and comfortable materials. The entire crew loved the finish and detailing.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/9.webp",
    active: true,
  },
  {
    id: "client-10",
    name: "Cuticle Culture",
    role: "Studio Founder",
    review: "Loved the quality and clean finish! The colors turned out vibrant and the customer service was quick and supportive.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/10.webp",
    active: true,
  },
  {
    id: "client-11",
    name: "SE Studio",
    role: "Creative Director",
    review: "Reliable quality and great value. The team accommodated our specific customisation requests without any hassle.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/11.webp",
    active: true,
  },
  {
    id: "client-12",
    name: "JP Fitness",
    role: "Operations Manager",
    review: "Comfortable apparel, breathable fabric, and durable printing. Perfect for our fitness community.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/12.webp",
    active: true,
  },
  {
    id: "client-13",
    name: "MS Fabrications",
    role: "Operations Head",
    review: "Durable, high-grade materials and neat finish. Highly recommend CustomWorks for reliable bulk orders.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/13.webp",
    active: true,
  },
  {
    id: "client-14",
    name: "Prathyaksha Fashion",
    role: "Production Manager",
    review: "Fine print precision, premium stock, and quick turnaround. A pleasure to collaborate with for custom merchandise.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/14.webp",
    active: true,
  },
  {
    id: "client-15",
    name: "Clayflora.co",
    role: "Artisan Studio Lead",
    review: "Beautiful craftsmanship and attention to subtle texture details. Everything arrived safely and beautifully packaged.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/15.webp",
    active: true,
  },
  {
    id: "client-16",
    name: "Brahmagiri Tea & Coffee",
    role: "Retail & Brand Manager",
    review: "Rich colors, accurate branding, and sturdy packaging. CustomWorks delivers consistent quality every single time.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/16.webp",
    active: true,
  },
  {
    id: "client-17",
    name: "TEDx BMSITM",
    role: "Convenor & Organising Team",
    review: "The delegate deliverables were a huge hit! Crisp printing, vibrant colors, and dependable delivery right before our conference.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/17.webp",
    active: true,
  },
  {
    id: "client-18",
    name: "Vriddhi Vasthram",
    role: "Brand Director",
    review: "Superb print quality and excellent fabric touch. They really understand customisation and bulk production standards.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/18.webp",
    active: true,
  },
];

interface ContactConfig {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  supportNote: string;
  mapUrl: string;
}

interface SocialMediaItem {
  id: string;
  platform: string;
  url: string;
  handle: string;
  active: boolean;
}

interface LinksConfig {
  instagram: string;
  whatsapp: string;
  designerName: string;
  designerUrl: string;
  socials: SocialMediaItem[];
}

const DEFAULT_CONTACT_DETAILS: ContactConfig = {
  phone: "+91 96320 22529",
  whatsapp: "919632022529",
  email: "orders@customworks.in",
  address: "Bangalore, Karnataka, India",
  supportNote: "(we reply fast 💬)",
  mapUrl: "https://maps.google.com",
};

const DEFAULT_LINKS_DETAILS: LinksConfig = {
  instagram: "https://www.instagram.com/customworks.in?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",
  whatsapp: "https://wa.me/919632022529",
  designerName: "Arnav Paniya",
  designerUrl: "https://arnavpaniya.netlify.app/",
  socials: [
    {
      id: "soc-1",
      platform: "Instagram",
      url: "https://www.instagram.com/customworks.in?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw==",
      handle: "@customworks.in",
      active: true,
    },
    {
      id: "soc-2",
      platform: "WhatsApp",
      url: "https://wa.me/919632022529",
      handle: "+91 96320 22529",
      active: true,
    },
  ],
};

interface PendingDesign {
  orderId: string;
  itemId: string;
  productId?: string;
  productName: string;
  customerName: string;
  customerPhone?: string;
  customerProfilePic?: string;
  quantity: number;
  options?: Record<string, any>;
  customization?: Customization;
  designStatus: string;
  customSummary?: string;
  designPreviewUrl?: string;
  variant?: any;
  artworkReview?: any[];
}



interface AnalyticsData {
  summary?: {
    totalRevenue: number;
    totalOrders: number;
    pendingDesignApprovals: number;
    returnRequests: number;
    ordersToday?: number;
    revenueToday?: number;
    revenueThisMonth?: number;
    revenueThisYear?: number;
    ordersThisMonth?: number;
    averageOrderValue?: number;
    ordersAwaitingDispatch?: number;
    partialPaymentOrders?: number;
    newCustomers?: number;
    returningCustomers?: number;
    repeatPurchasePercentage?: number;
    dailyVisitors?: number;
    monthlyVisitors?: number;
    totalPageViews?: number;
    conversionRate?: number;
    trafficSources?: Array<{ name: string; value: number }>;
    fulfillmentLoad?: number;
    operations?: {
      invoicing: number;
      designReview: number;
      awaitingPrint: number;
      inProduction: number;
      dispatched: number;
    };
  };
  customizations?: {
    placements?: Array<{ name: string; count: number }>;
    colors?: Array<{ name: string; count: number }>;
    coupons?: Array<{ code: string; count: number }>;
  };
  bestsellers?: Array<{
    product: string;
    orders: number;
    quantity: number;
    revenue: number;
  }>;
  revenueHistory?: Array<{
    date: string;
    amount: number;
  }>;
  dailySalesTrend?: Array<{ label: string; revenue: number; count: number }>;
  monthlySalesTrend?: Array<{ label: string; revenue: number; count: number }>;
  dailyTrafficTrend?: Array<{ dateStr: string; label: string; visitors: number; views: number; }>;
  periodComparisons?: Record<string, { currentRevenue: number; previousRevenue: number; revenueGrowth: number; currentOrders: number; previousOrders: number; ordersGrowth: number; }>;
}

const API_URL = "/api";
const monthsShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PRODUCT_PLACEHOLDER_ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'%3E%3C/circle%3E%3Cpolyline points='21 15 16 10 5 21'%3E%3C/polyline%3E%3C/svg%3E";

const resolveProductImageUrl = (rawUrl?: string): string => {
  if (!rawUrl) return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/api/products/images/") || trimmed.startsWith("api/products/images/")) {
    const cleanRoute = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return `${API_URL.replace(/\/api\/?$/, "")}${cleanRoute}`;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
};

const handleProductImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.currentTarget;
  if (!target.dataset.retried) {
    target.dataset.retried = "true";
    try {
      const url = new URL(target.src, window.location.origin);
      // If it failed loading from Render direct domain, retry via relative proxy path
      if (url.origin !== window.location.origin && url.pathname.includes("/api/products/images/")) {
        target.src = url.pathname;
        return;
      }
      // If it failed loading relative, retry via direct API_URL host
      if (url.origin === window.location.origin && url.pathname.includes("/api/products/images/")) {
        const cleanRoute = url.pathname;
        target.src = `${API_URL.replace(/\/api\/?$/, "")}${cleanRoute}`;
        return;
      }
      if (url.pathname.startsWith("/products/")) {
        target.src = `${API_URL}/products/images/${url.pathname.replace(/^\/products\//, "")}`;
        return;
      }
    } catch {}
  }
  target.src = PRODUCT_PLACEHOLDER_ICON;
};

const DesignPreviewBox = ({
  firstUrl,
  prodImg,
  filename,
  productName,
  onDownload,
  resolveImageUrl,
  size = "md"
}: {
  firstUrl?: string;
  prodImg?: string;
  filename?: string;
  productName?: string;
  onDownload?: () => void;
  resolveImageUrl: (path?: string) => string;
  size?: "sm" | "md";
}) => {
  const [loadError, setLoadError] = useState(false);
  const isPdf = Boolean(
    firstUrl?.toLowerCase().endsWith(".pdf") ||
    filename?.toLowerCase().endsWith(".pdf")
  );

  const targetUrl = resolveImageUrl(firstUrl) || (loadError ? "" : resolveImageUrl(prodImg));
  const fallbackProdUrl = resolveImageUrl(prodImg);

  const containerClasses = size === "sm"
    ? "w-20 h-20 rounded-xl"
    : "w-full md:w-36 h-36 rounded-xl";

  return (
    <div className={`${containerClasses} bg-[#FAF8F5] border border-[#E8E4DC] overflow-hidden shrink-0 flex items-center justify-center relative group shadow-inner select-none`}>
      {isPdf ? (
        <div className="flex flex-col items-center justify-center gap-1.5 p-2 text-center">
          <FileText className={size === "sm" ? "w-6 h-6 text-rose-500" : "w-9 h-9 text-rose-500"} />
          <span className="text-[8px] font-mono font-bold uppercase tracking-wider bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded border border-rose-200">
            PDF Doc
          </span>
          {size !== "sm" && filename && filename !== "No file chosen" && (
            <span className="text-[8px] font-mono text-[#595F6E] max-w-[110px] truncate">
              {filename}
            </span>
          )}
        </div>
      ) : targetUrl && !loadError ? (
        <img
          src={targetUrl}
          alt={productName || "Design preview"}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setLoadError(true)}
        />
      ) : fallbackProdUrl && loadError ? (
        <img
          src={fallbackProdUrl}
          alt={productName || "Product"}
          className="w-full h-full object-cover opacity-80"
          onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1.5 text-[#595F6E] p-2 text-center">
          <Package className={size === "sm" ? "w-6 h-6 text-[#7E8494]" : "w-8 h-8 text-[#7E8494]"} />
          <span className="text-[8px] font-mono font-bold uppercase text-[#7E8494] max-w-[110px] truncate">
            {filename && filename !== "No file chosen" ? filename : "Custom Print"}
          </span>
        </div>
      )}

      {firstUrl && onDownload && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDownload();
          }}
          className="absolute inset-0 bg-[#1C1E23]/60 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
        >
          <span className="text-[10px] font-bold uppercase text-white bg-[#533BE6] px-2.5 py-1.5 rounded-lg font-mono flex items-center gap-1 shadow-sm">
            <Eye size={12} /> View File
          </span>
        </button>
      )}
    </div>
  );
};

export default function AdminDashboard() {
  const router = useRouter();
  
  // Navigation & Auth States
  const [adminSession, setAdminSession] = useState(false);
  const [operatorName, setOperatorName] = useState("Admin");
  const [operatorRole, setOperatorRole] = useState("admin");
  const [operatorProfilePic, setOperatorProfilePic] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Core Data States
  const [orders, setOrders] = useState<Order[]>([]);
  const [designs, setDesigns] = useState<PendingDesign[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<any[]>([]);
  const [selectedCrmContact, setSelectedCrmContact] = useState<string | null>(null);

  // Communications CRM Email Review & Control States
  const [selectedEmailDraft, setSelectedEmailDraft] = useState<any | null>(null);
  const [showEmailReviewModal, setShowEmailReviewModal] = useState(false);
  const [showComposeEmailModal, setShowComposeEmailModal] = useState(false);
  const [crmViewFilter, setCrmViewFilter] = useState<"all" | "pending" | "sent">("all");
  const [crmSendingId, setCrmSendingId] = useState<string | null>(null);
  const [crmDiscardingId, setCrmDiscardingId] = useState<string | null>(null);
  const [editDraftForm, setEditDraftForm] = useState({
    recipientEmail: "",
    subject: "",
    message: "",
  });
  const [composeEmailForm, setComposeEmailForm] = useState({
    to: "",
    subject: "",
    message: "",
    orderId: "",
    phone: "",
  });
  const [crmThreadMessage, setCrmThreadMessage] = useState("");
  const [crmThreadSubject, setCrmThreadSubject] = useState("");

  // Newsletter Management States
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<any[]>([]);
  const [newsletterStats, setNewsletterStats] = useState({ total: 0, active: 0, unsubscribed: 0, today: 0 });
  const [newsletterSearch, setNewsletterSearch] = useState("");
  const [newsletterStatusFilter, setNewsletterStatusFilter] = useState("all");
  const [newsletterActionLoading, setNewsletterActionLoading] = useState<string | null>(null);
  const [newsletterSubTab, setNewsletterSubTab] = useState<"subscribers" | "history" | "banner">("subscribers");
  const [newsletterBannerForm, setNewsletterBannerForm] = useState({
    badge: "The CustomWorks Print Club",
    headline: "Get 10% Off Your First Run + Monthly Print Drops",
    subtitle: "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
  });
  const [savingNewsletterBanner, setSavingNewsletterBanner] = useState(false);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    subject: "",
    headline: "",
    bodyText: "",
    ctaText: "Explore Collection ↗",
    ctaUrl: "https://customworks.in/products",
  });
  const [testEmailInput, setTestEmailInput] = useState("");
  const [broadcastSubmitting, setBroadcastSubmitting] = useState(false);
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [broadcastsHistory, setBroadcastsHistory] = useState<any[]>([]);
  
  // Interactive UI States
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  
  // Inspected Order Drawer State
  const [inspectedOrderId, selectOrderId] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPasswordState, setNewPasswordState] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [changePasswordLoading, setChangePasswordLoading] = useState(false);
  const [changePasswordError, setChangePasswordError] = useState("");
  const [changePasswordSuccess, setChangePasswordSuccess] = useState("");
  const [inspectedOrder, setInspectedOrder] = useState<Order | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [newNote, setNewNote] = useState("");
  // Manual intervention order edit states
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [editFormOrder, setEditFormOrder] = useState<Order | null>(null);
  const setInspectedOrderId = (id: string | null) => {
    selectOrderId(id);
    setInspectedOrder(null);
    setDrawerLoading(id !== null);
    setIsEditingOrder(false);
    setEditFormOrder(null);
  };

  // Revision Request Modal State
  const [revisionTarget, setRevisionTarget] = useState<{ orderId: string; itemId: string } | null>(null);
  const [revisionReason, setRevisionReason] = useState("");

  // Designer Review Workflow States
  const [revisedFiles, setRevisedFiles] = useState<Record<string, File>>({});
  const [revisionNotes, setRevisionNotes] = useState<Record<string, string>>({});
  const [waScreenshotFiles, setWaScreenshotFiles] = useState<Record<string, File>>({});
  
  // Product CRUD Modal & Dynamic Catalog State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodFormTab, setProdFormTab] = useState<"general" | "pricing" | "options" | "assets" | "specs">("general");
  const [previewModalMode, setPreviewModalMode] = useState<"split" | "editor" | "preview">("split");
  const [previewQty, setPreviewQty] = useState(50);
  const [previewActiveImage, setPreviewActiveImage] = useState(0);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const [prodSaving, setProdSaving] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: "",
    slug: "",
    category: "Apparel & Uniforms",
    badge: "",
    price: "",
    originalPrice: "",
    stock: "",
    variants: "",
    status: "Active" as "Active" | "Draft" | "Archived",
    images: "",
    moq: "1",
    increment: "1",
    description: "",
    specifications: "",
    pricingRules: "",
    uploadRequirements: "",
    customizerType: "standard-tiers",
    priceTiers: [] as PriceTier[],
    options: [] as ProductOption[],
    gstRate: "18",
  });

  // Commerce, Tax & Storefront Configuration States
  const [storeConfigSubTab, setStoreConfigSubTab] = useState<"categories" | "tax" | "shipping" | "coupons">("categories");
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>([
    { id: "business-cards", name: "Business Cards", slug: "business-cards", description: "Visiting cards & card accessories", active: true },
    { id: "apparel", name: "Apparel & Uniforms", slug: "apparel-uniforms", description: "T-Shirts, Hoodies, Polos, and Workwear", active: true },
    { id: "corporate-identity", name: "Corporate Identity", slug: "corporate-identity", description: "Lanyards, ID badges, letterheads, seals", active: true },
    { id: "marketing", name: "Marketing & Promotions", slug: "marketing-promotions", description: "Flyers, brochures, standees, posters", active: true },
    { id: "gifting", name: "Corporate Gifting", slug: "corporate-gifting", description: "Drinkware, bottles, diaries, gift sets", active: true },
    { id: "stickers", name: "Stickers & Tags", slug: "stickers-tags", description: "Vinyl stickers, packaging tags, labels", active: true },
    { id: "stationery", name: "Office & Stationery", slug: "office-stationery", description: "Envelopes, folders, notebooks, pens", active: true },
    { id: "speciality", name: "Speciality Printing", slug: "speciality-printing", description: "Acrylic, wood engraving, banners", active: true },
  ]);
  const [shippingMethodsList, setShippingMethodsList] = useState<ShippingMethodItem[]>([
    { id: "standard", name: "Standard Surface Delivery", description: "Reliable surface transport across India", price: 50, freeAbove: 1000, estimatedDays: "3-5 Business Days", active: true },
    { id: "express", name: "Priority Air Express", description: "Fast-tracked air courier for urgent runs", price: 150, freeAbove: 5000, estimatedDays: "1-2 Business Days", active: true },
    { id: "ceo_delivery", name: "Special Delivery by CEO Himself", description: "White-glove priority hand delivery directly by our CEO", price: 25000, freeAbove: 0, estimatedDays: "VIP Hand Delivery", active: true },
  ]);
  const [couponsList, setCouponsList] = useState<CouponItem[]>([]);
  const [taxConfigState, setTaxConfigState] = useState<TaxConfig>({
    defaultGstPct: 18,
    pricesIncludeGst: true,
    showTaxBreakdown: true,
    originState: "Karnataka",
    intraStateCgstPct: 9,
    intraStateSgstPct: 9,
    interStateIgstPct: 18,
    hsnCodeDefault: "4911",
  });
  const [storeConfigSaving, setStoreConfigSaving] = useState(false);

  // New Category Inline Creator
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatSlug, setNewCatSlug] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  // New Shipping Inline Creator
  const [showAddShippingModal, setShowAddShippingModal] = useState(false);
  const [newShipName, setNewShipName] = useState("");
  const [newShipDesc, setNewShipDesc] = useState("");
  const [newShipPrice, setNewShipPrice] = useState("50");
  const [newShipFreeAbove, setNewShipFreeAbove] = useState("1000");
  const [newShipDays, setNewShipDays] = useState("3-5 Business Days");

  // New Coupon Inline Creator
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDesc, setNewCouponDesc] = useState("");
  const [newCouponType, setNewCouponType] = useState<"percentage" | "flat">("percentage");
  const [newCouponValue, setNewCouponValue] = useState("10");
  const [newCouponMinOrder, setNewCouponMinOrder] = useState("500");
  const [newCouponMaxDiscount, setNewCouponMaxDiscount] = useState("500");

  // Chart References
  const overviewChartRef = useRef<HTMLCanvasElement | null>(null);
  const overviewChartInstance = useRef<Chart | null>(null);

  const dailyTrendChartRef = useRef<HTMLCanvasElement | null>(null);
  const monthlyTrendChartRef = useRef<HTMLCanvasElement | null>(null);
  const revenueGrowthChartRef = useRef<HTMLCanvasElement | null>(null);
  const orderVolumeChartRef = useRef<HTMLCanvasElement | null>(null);
  const dailyTrendChartInstance = useRef<Chart | null>(null);
  const monthlyTrendChartInstance = useRef<Chart | null>(null);
  const revenueGrowthChartInstance = useRef<Chart | null>(null);
  const orderVolumeChartInstance = useRef<Chart | null>(null);

  const [comparisonPeriod, setComparisonPeriod] = useState<"day" | "week" | "month" | "year">("week");

  // Reports & Exports State
  const [reportType, setReportType] = useState<'orders' | 'payments' | 'products' | 'designs' | 'summary'>('orders');
  const [reportDateFrom, setReportDateFrom] = useState('');
  const [reportDateTo, setReportDateTo] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState('all');
  const [reportClientSearch, setReportClientSearch] = useState('');

  // Email Notification Settings State
  const [emailSettings, setEmailSettings] = useState<Record<string, string>>({
    email_notifications_enabled: 'true',
    email_dispatch_mode: 'manual',
    email_toggle_payment_verified: 'true',
    email_toggle_payment_rejected: 'true',
    email_toggle_design_submitted: 'true',
    email_toggle_design_approved: 'true',
    email_toggle_design_revision: 'true',
    email_toggle_revised_ready: 'true',
    email_toggle_status_changed: 'true',
    email_toggle_completed: 'true',
  });
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Storefront CMS State
  const [cmsSubTab, setCmsSubTab] = useState<"testimonials" | "contact">("testimonials");
  const [testimonialsList, setTestimonialsList] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [testimonialSearch, setTestimonialSearch] = useState("");
  const [cmsSaving, setCmsSaving] = useState(false);
  const [testimonialForm, setTestimonialForm] = useState<TestimonialItem>({
    id: "",
    name: "",
    role: "",
    review: "",
    rating: 5,
    gender: "neutral",
    avatarUrl: "",
    active: true,
  });
  const [testimonialLogoUploading, setTestimonialLogoUploading] = useState(false);

  // Contact Details & Social Media Links State
  const [contactForm, setContactForm] = useState<ContactConfig>(DEFAULT_CONTACT_DETAILS);
  const [linksForm, setLinksForm] = useState<LinksConfig>(DEFAULT_LINKS_DETAILS);
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [editingSocial, setEditingSocial] = useState<SocialMediaItem | null>(null);
  const [socialForm, setSocialForm] = useState<SocialMediaItem>({
    id: "",
    platform: "Instagram",
    url: "",
    handle: "",
    active: true,
  });

  // Attach session cookies and CSRF protection only to the configured API.
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = createAdminFetch(API_URL, originalFetch.bind(window));
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Authenticate Admin and Poll Data
  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkSession = async () => {
        try {
          const apiUrl = "/api";
          const response = await fetch(`${apiUrl}/auth/admin-me`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          });

          if (response.ok) {
            const data = await response.json();
            setAdminCsrfToken(data.csrfToken);
            setAdminSession(true);
            setOperatorName(data.username || "Admin");
            setOperatorRole(data.role || "admin");
            setOperatorProfilePic(data.profilePic || "");
          } else {
            router.push("/");
          }
        } catch (err) {
          console.error("Session verification error:", err);
        }
      };
      checkSession();
    }
  }, [router]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangePasswordError("");
    setChangePasswordSuccess("");

    if (newPasswordState.length < 8) {
      setChangePasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPasswordState !== confirmNewPassword) {
      setChangePasswordError("New passwords do not match.");
      return;
    }

    setChangePasswordLoading(true);
    try {
      const apiUrl = "/api";
      const response = await fetch(`${apiUrl}/auth/admin-change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ currentPassword, newPassword: newPasswordState })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to change password.");
      }

      setChangePasswordSuccess("Password changed successfully!");
      setCurrentPassword("");
      setNewPasswordState("");
      setConfirmNewPassword("");
      setTimeout(() => {
        setShowChangePassword(false);
        setChangePasswordSuccess("");
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setChangePasswordError(err.message || "An error occurred.");
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const fetchData = async (_tokenOverride?: string, silent: boolean = false) => {
    if (!adminSession) return;

    try {
      if (!silent) setLoading(true);
      const headers: HeadersInit = {};

      // Parallel data fetching for instant response
      const [ordersRes, designsRes, analyticsRes, productsRes, leadsRes, waLogsRes, nlSubsRes, nlStatsRes, nlBcastsRes] = await Promise.all([
        fetch(`${API_URL}/orders`, { headers }),
        fetch(`${API_URL}/designs/pending`, { headers }),
        fetch(`${API_URL}/analytics/summary`, { headers }),
        fetch(`${API_URL}/products`, { headers }),
        fetch(`${API_URL}/leads`, { headers }),
        fetch(`${API_URL}/orders/notifications`, { headers }),
        fetch(`${API_URL}/newsletter/subscribers`, { headers }),
        fetch(`${API_URL}/newsletter/stats`, { headers }),
        fetch(`${API_URL}/newsletter/broadcasts`, { headers }),
      ]);

      const [ordersPayload, designsPayload, analyticsPayload, productsPayload, leadsPayload, waLogsPayload, nlSubsPayload, nlStatsPayload, nlBcastsPayload] =
        await Promise.all([
          ordersRes.json(),
          designsRes.json(),
          analyticsRes.json(),
          productsRes.json(),
          leadsRes.json(),
          waLogsRes.json(),
          nlSubsRes.json().catch(() => ({ subscribers: [] })),
          nlStatsRes.json().catch(() => ({ total: 0, active: 0, unsubscribed: 0, today: 0 })),
          nlBcastsRes.json().catch(() => ({ broadcasts: [] })),
        ]);

      setOrders(ordersPayload.orders || []);
      setDesigns(designsPayload.pending || []);
      setAnalytics(analyticsPayload || {});
      setProducts(productsPayload.products || []);
      setLeads(leadsPayload.leads || []);
      setWhatsappLogs(waLogsPayload.logs || []);
      setNewsletterSubscribers(nlSubsPayload.subscribers || []);
      setNewsletterStats(nlStatsPayload || { total: 0, active: 0, unsubscribed: 0, today: 0 });
      setBroadcastsHistory(nlBcastsPayload.broadcasts || []);

      // Fetch email notification and system settings
      try {
        const sHeaders: Record<string, string> = {};
        const settingsRes = await fetch(`${API_URL}/settings`, {
          headers: sHeaders,
        });
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          const s = settingsData.settings || {};
          setEmailSettings(prev => ({ ...prev, ...s }));
          if (s.site_testimonials) {
            try {
              const parsed = typeof s.site_testimonials === "string" ? JSON.parse(s.site_testimonials) : s.site_testimonials;
              if (Array.isArray(parsed) && parsed.length > 0 && !parsed.some((t: any) => t.name === "Dr. Sandeep Kumar")) {
                setTestimonialsList(parsed);
              } else {
                setTestimonialsList(DEFAULT_TESTIMONIALS);
              }
            } catch (parseErr) {
              console.warn("Failed to parse site_testimonials from settings:", parseErr);
            }
          }
          if (s.site_contact) {
            try {
              const parsed = typeof s.site_contact === "string" ? JSON.parse(s.site_contact) : s.site_contact;
              if (parsed && typeof parsed === "object") {
                setContactForm((prev) => ({ ...prev, ...parsed }));
              }
            } catch (parseErr) {
              console.warn("Failed to parse site_contact from settings:", parseErr);
            }
          }
          if (s.site_links) {
            try {
              const parsed = typeof s.site_links === "string" ? JSON.parse(s.site_links) : s.site_links;
              if (parsed && typeof parsed === "object") {
                setLinksForm((prev) => ({
                  ...prev,
                  ...parsed,
                  socials: Array.isArray(parsed.socials) ? parsed.socials : prev.socials,
                }));
              }
            } catch (parseErr) {
              console.warn("Failed to parse site_links from settings:", parseErr);
            }
          }
          if (s.site_categories) {
            try {
              const parsed = typeof s.site_categories === "string" ? JSON.parse(s.site_categories) : s.site_categories;
              if (Array.isArray(parsed) && parsed.length > 0) setCategoriesList(parsed);
            } catch (e) {}
          }
          if (s.site_shipping_methods) {
            try {
              const parsed = typeof s.site_shipping_methods === "string" ? JSON.parse(s.site_shipping_methods) : s.site_shipping_methods;
              if (Array.isArray(parsed) && parsed.length > 0) setShippingMethodsList(parsed);
            } catch (e) {}
          }
          if (s.site_coupons) {
            try {
              const parsed = typeof s.site_coupons === "string" ? JSON.parse(s.site_coupons) : s.site_coupons;
              if (Array.isArray(parsed) && parsed.length > 0) setCouponsList(parsed);
            } catch (e) {}
          }
          if (s.site_tax_config) {
            try {
              const parsed = typeof s.site_tax_config === "string" ? JSON.parse(s.site_tax_config) : s.site_tax_config;
              if (parsed && typeof parsed === "object") setTaxConfigState(prev => ({ ...prev, ...parsed }));
            } catch (e) {}
          }
          if (s.site_footer) {
            try {
              const parsed = typeof s.site_footer === "string" ? JSON.parse(s.site_footer) : s.site_footer;
              if (parsed && typeof parsed === "object") {
                setNewsletterBannerForm({
                  badge: parsed.newsletterBadge || "The CustomWorks Print Club",
                  headline: parsed.newsletterHeadline || "Get 10% Off Your First Run + Monthly Print Drops",
                  subtitle: parsed.newsletterSubtitle || "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
                });
              }
            } catch (e) {}
          }
        }
      } catch (e) { console.error('Settings fetch error:', e); }
      
      if (!silent) {
        toast.success("Operational metrics synchronized!");
      }
    } catch (err) {
      console.error("Sync Ledger Connection failure:", err);
      if (!silent) {
        toast.error("Sync ledger connection error. Verify server is online.");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (adminSession) {
      const timer = setTimeout(() => void fetchData(), 0);
      return () => clearTimeout(timer);
    }
  }, [adminSession]);

  // Background polling to keep dashboard metrics and order states updated
  useEffect(() => {
    if (!adminSession) return;

    const interval = setInterval(() => {
      // Fetch dashboard data silently
      fetchData(undefined, true);

      // If drawer is open, also fetch details for the inspected order silently
      if (inspectedOrderId) {
        fetch(`${API_URL}/orders/${inspectedOrderId}`, {
          headers: {},
        })
          .then((res) => {
            if (res.ok) return res.json();
            throw new Error("Silent fetch failed");
          })
          .then((orderData) => {
            setInspectedOrder(orderData);
          })
          .catch((err) => console.error("Silent order details fetch error:", err));
      }
    }, 15000); // poll every 15 seconds

    return () => clearInterval(interval);
  }, [adminSession, inspectedOrderId]);

  // Fetch inspected order details when drawer is opened
  useEffect(() => {
    if (inspectedOrderId && adminSession) {
      const controller = new AbortController();
      const fetchOrderDetails = async () => {
        try {

          const response = await fetch(`${API_URL}/orders/${inspectedOrderId}`, {
            signal: controller.signal,
          });
          if (!response.ok) throw new Error("Order details fetch failed");
          const orderData = await response.json();
          if (!controller.signal.aborted) setInspectedOrder(orderData);
        } catch (err) {
          if (controller.signal.aborted) return;
          console.error(err);
          toast.error("Failed to inspect order detail registry.");
        } finally {
          if (!controller.signal.aborted) setDrawerLoading(false);
        }
      };
      fetchOrderDetails();
      return () => controller.abort();
    }
  }, [inspectedOrderId, adminSession]);

  // Weekly Revenue Growth Chart Mount
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (activeTab === "overview") {
      timer = setTimeout(() => {
        if (!overviewChartRef.current) return;
        if (overviewChartInstance.current) {
          overviewChartInstance.current.destroy();
        }

        const hist = (analytics.revenueHistory && analytics.revenueHistory.length > 0)
          ? analytics.revenueHistory
          : (analytics.dailySalesTrend && analytics.dailySalesTrend.length > 0)
          ? analytics.dailySalesTrend.slice(-7).map((d: any) => ({ date: d.label, amount: d.revenue }))
          : Array.from({ length: 7 }, (_, i) => {
              const d = new Date(Date.now() - (6 - i) * 86400000);
              return { date: d.toLocaleDateString("en-US", { weekday: "short" }), amount: 0 };
            });

        const labels = hist.map((h: any) => h.date);
        const values = hist.map((h: any) => h.amount);

        const ctx = overviewChartRef.current.getContext("2d");
        if (ctx) {
          overviewChartInstance.current = new Chart(ctx, {
            type: "line",
            data: {
              labels: labels,
              datasets: [
                {
                  label: "Gross collections (INR)",
                  data: values,
                  borderColor: "#6366f1",
                  backgroundColor: "rgba(99, 102, 241, 0.08)",
                  borderWidth: 3,
                  pointBackgroundColor: "#6366f1",
                  pointBorderColor: "#ffffff",
                  pointBorderWidth: 2,
                  pointRadius: 4,
                  pointHoverRadius: 6,
                  tension: 0.35,
                  fill: true,
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
              },
              scales: {
                y: {
                  grid: { color: "rgba(100, 116, 139, 0.12)" },
                  ticks: { color: "#64748b", font: { size: 10, family: "JetBrains Mono" } },
                },
                x: {
                  grid: { display: false },
                  ticks: { color: "#64748b", font: { size: 10, family: "JetBrains Mono" } },
                },
              },
            },
          });
        }
      }, 50);
    }

    return () => {
      clearTimeout(timer);
      if (overviewChartInstance.current) {
        overviewChartInstance.current.destroy();
        overviewChartInstance.current = null;
      }
    };
  }, [activeTab, analytics]);



  // Analytics Trends Charts Mount
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (activeTab === "analytics") {
      timer = setTimeout(() => {
        const dailyData = (analytics.dailySalesTrend && analytics.dailySalesTrend.length > 0)
          ? analytics.dailySalesTrend
          : Array.from({ length: 14 }, (_, i) => {
              const d = new Date(Date.now() - (13 - i) * 86400000);
              return { label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), revenue: 0, orders: 0 };
            });

        const monthlyData = (analytics.monthlySalesTrend && analytics.monthlySalesTrend.length > 0)
          ? analytics.monthlySalesTrend
          : Array.from({ length: 6 }, (_, i) => {
              const d = new Date(new Date().getFullYear(), new Date().getMonth() - (5 - i), 1);
              return { label: d.toLocaleDateString("en-US", { month: "short" }), revenue: 0, orders: 0 };
            });

        // 1. Daily Sales Trend
        if (dailyTrendChartInstance.current) dailyTrendChartInstance.current.destroy();
        if (dailyTrendChartRef.current) {
          const ctx = dailyTrendChartRef.current.getContext("2d");
          if (ctx) {
            dailyTrendChartInstance.current = new Chart(ctx, {
              type: "line",
              data: {
                labels: dailyData.map((d: any) => d.label),
                datasets: [{
                  label: "Daily Revenue (INR)",
                  data: dailyData.map((d: any) => d.revenue),
                  borderColor: "#3b82f6",
                  backgroundColor: "rgba(59, 130, 246, 0.08)",
                  borderWidth: 2,
                  pointBackgroundColor: "#3b82f6",
                  tension: 0.3,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { color: "rgba(100, 116, 139, 0.12)" }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } },
                  x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } }
                }
              }
            });
          }
        }

        // 2. Monthly Sales Trend
        if (monthlyTrendChartInstance.current) monthlyTrendChartInstance.current.destroy();
        if (monthlyTrendChartRef.current) {
          const ctx = monthlyTrendChartRef.current.getContext("2d");
          if (ctx) {
            monthlyTrendChartInstance.current = new Chart(ctx, {
              type: "bar",
              data: {
                labels: monthlyData.map((d: any) => d.label),
                datasets: [{
                  label: "Monthly Revenue (INR)",
                  data: monthlyData.map((d: any) => d.revenue),
                  backgroundColor: "rgba(99, 102, 241, 0.8)",
                  borderColor: "#6366f1",
                  borderWidth: 1
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { color: "rgba(100, 116, 139, 0.12)" }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } },
                  x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } }
                }
              }
            });
          }
        }

        // 3. Cumulative Revenue Growth
        if (revenueGrowthChartInstance.current) revenueGrowthChartInstance.current.destroy();
        if (revenueGrowthChartRef.current) {
          const ctx = revenueGrowthChartRef.current.getContext("2d");
          if (ctx) {
            let cumSum = 0;
            const cumData = monthlyData.map((d: any) => {
              cumSum += d.revenue;
              return cumSum;
            });
            revenueGrowthChartInstance.current = new Chart(ctx, {
              type: "line",
              data: {
                labels: monthlyData.map((d: any) => d.label),
                datasets: [{
                  label: "Cumulative Revenue (INR)",
                  data: cumData,
                  borderColor: "#10b981",
                  backgroundColor: "rgba(16, 185, 129, 0.08)",
                  borderWidth: 2.5,
                  pointBackgroundColor: "#10b981",
                  tension: 0.2,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { color: "rgba(100, 116, 139, 0.12)" }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } },
                  x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } }
                }
              }
            });
          }
        }

        // 4. Order Volume Trend
        if (orderVolumeChartInstance.current) orderVolumeChartInstance.current.destroy();
        if (orderVolumeChartRef.current) {
          const ctx = orderVolumeChartRef.current.getContext("2d");
          if (ctx) {
            orderVolumeChartInstance.current = new Chart(ctx, {
              type: "line",
              data: {
                labels: dailyData.map((d: any) => d.label),
                datasets: [{
                  label: "Daily Orders",
                  data: dailyData.map((d: any) => d.orders),
                  borderColor: "#f59e0b",
                  backgroundColor: "rgba(245, 158, 11, 0.08)",
                  borderWidth: 2,
                  pointBackgroundColor: "#f59e0b",
                  tension: 0.35,
                  fill: true
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { color: "rgba(100, 116, 139, 0.12)" }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } },
                  x: { grid: { display: false }, ticks: { color: "#64748b", font: { size: 9, family: "JetBrains Mono" } } }
                }
              }
            });
          }
        }
      }, 50);
    }

    return () => {
      clearTimeout(timer);
      if (dailyTrendChartInstance.current) { dailyTrendChartInstance.current.destroy(); dailyTrendChartInstance.current = null; }
      if (monthlyTrendChartInstance.current) { monthlyTrendChartInstance.current.destroy(); monthlyTrendChartInstance.current = null; }
      if (revenueGrowthChartInstance.current) { revenueGrowthChartInstance.current.destroy(); revenueGrowthChartInstance.current = null; }
      if (orderVolumeChartInstance.current) { orderVolumeChartInstance.current.destroy(); orderVolumeChartInstance.current = null; }
    };
  }, [activeTab, analytics]);


  // Session Termination handler
  const handleSignOut = async () => {
    if (typeof window !== "undefined") {
      try {
        const apiUrl = "/api";
        const headers: Record<string, string> = { "Content-Type": "application/json" };

        await fetch(`${apiUrl}/auth/admin-logout`, {
          method: "POST",
          headers,
          credentials: "include"
        });
      } catch (err) {
        console.error("Logout request failed:", err);
      }
      setAdminSession(false);
      toast.success("Administrator session securely terminated");
      router.push("/");
    }
  };

  // Status progression workflow trigger
  const handleAdvanceStatus = async (orderId: string, nextStatus: string, customNote?: string) => {
    if (!adminSession) return;

    let trackingNumber = "";
    let trackingUrl = "";
    if (nextStatus === "dispatched") {
      const num = prompt("Enter Tracking Number for dispatch:");
      if (num === null) return; // user cancelled
      trackingNumber = num.trim();
      if (!trackingNumber) {
        toast.error("Tracking number is required for dispatch.");
        return;
      }
      const url = prompt("Enter Tracking URL (Optional):");
      if (url !== null) {
        trackingUrl = url.trim();
      }
    }

    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ 
          status: nextStatus,
          trackingNumber,
          trackingUrl,
          changedBy: operatorName,
          operatorName,
          note: customNote || `Order advanced to ${nextStatus.replace(/_/g, " ").toUpperCase()} by ${operatorName}.`
        }),
      });

      if (!response.ok) throw new Error("Fulfillment advancement failed");
      toast.success("Fulfillment advanced successfully!");
      
      // Update local state instantly and reload inspected order details
      setInspectedOrderId(null);
      setTimeout(() => setInspectedOrderId(orderId), 50);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Order fulfillment status transition failure.");
    }
  };

  // Manual payment settlement trigger
  const handleRecordSettlement = async (orderId: string) => {
    if (!adminSession) return;
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Payment collection failed");
      toast.success("Order outstanding manual balance reconciled!");
      
      if (inspectedOrderId === orderId) {
        setInspectedOrderId(null);
        setTimeout(() => setInspectedOrderId(orderId), 50);
      }
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Outstanding collection ledger clearance failed.");
    }
  };

  // Save manual order changes
  const handleSaveOrderEdits = async () => {
    if (!adminSession || !editFormOrder || !inspectedOrderId) return;

    try {
      const response = await fetch(`${API_URL}/orders/${inspectedOrderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerSnapshot: editFormOrder.customerSnapshot,
          shippingAddress: editFormOrder.shippingAddress,
          items: editFormOrder.items,
          pricing: editFormOrder.pricing,
          status: editFormOrder.status,
          trackingNumber: editFormOrder.trackingNumber,
          trackingUrl: editFormOrder.trackingUrl,
          invoiceUrl: editFormOrder.invoiceUrl,
          swipeInvoiceId: editFormOrder.swipeInvoiceId,
          swipeInvoiceUrl: editFormOrder.swipeInvoiceUrl,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to update order details");
      }

      toast.success("Order details updated successfully!");
      setIsEditingOrder(false);
      
      const updatedOrder = await response.json();
      setInspectedOrder(updatedOrder);
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to save order updates.");
    }
  };

  // Compile PDF Invoice Trigger
  const handleCompileInvoice = async (orderId: string) => {
    if (!adminSession) return;
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const response = await fetch(`${API_URL}/invoices/${orderId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Bill generation failed");
      }
      toast.success("Bill generated and saved!");
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Invoice compilation failure.");
    }
  };

  // Upload Custom PDF/HTML Invoice
  const handleUploadInvoice = async (orderId: string, file: File) => {
    if (!adminSession) return;
    const formData = new FormData();
    formData.append("invoice", file);

    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const response = await fetch(`${API_URL}/invoices/upload/${orderId}`, {
        method: "POST",
        headers: {
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Invoice upload failed");
      }

      toast.success("Invoice uploaded successfully!");
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Invoice upload failure.");
    }
  };

  const triggerUploadInvoice = (orderId: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
          toast.error("Only PDF invoices are allowed.");
          return;
        }
        handleUploadInvoice(orderId, file);
      }
    };
    input.click();
  };

  // Communications CRM: Open Email Draft for Review & Editing
  const handleOpenEmailReview = (log: any) => {
    let cleanMessage = log.message || "";
    let extractedSubject = log.subject || "";
    if (!extractedSubject && cleanMessage.startsWith("Subject: ")) {
      const parts = cleanMessage.split("\n\n");
      extractedSubject = parts[0].replace(/^Subject:\s*/, "");
      cleanMessage = parts.slice(1).join("\n\n");
    } else if (cleanMessage.startsWith("Subject: ")) {
      cleanMessage = cleanMessage.replace(/^Subject:[\s\S]*?\n\n/, "");
    }

    setSelectedEmailDraft(log);
    setEditDraftForm({
      recipientEmail: log.recipientEmail || log.recipient_email || "",
      subject: extractedSubject,
      message: cleanMessage,
    });
    setShowEmailReviewModal(true);
  };

  // Communications CRM: Send Pending Email
  const handleSendPendingEmail = async (id: number | string, customData?: { subject?: string; message?: string; recipientEmail?: string }) => {
    if (!adminSession) return;
    setCrmSendingId(String(id));
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const res = await fetch(`${API_URL}/orders/notifications/${id}/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
        body: JSON.stringify(customData || {}),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to dispatch email");
      }

      toast.success("Email sent to client successfully!");
      setShowEmailReviewModal(false);
      setSelectedEmailDraft(null);
      fetchData(undefined, true);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to send email");
    } finally {
      setCrmSendingId(null);
    }
  };

  // Communications CRM: Discard (Do Not Send) Pending Email
  const handleDiscardPendingEmail = async (id: number | string) => {
    if (!adminSession) return;
    if (!confirm("Are you sure you do not want to send this email? The draft will be cancelled.")) return;
    setCrmDiscardingId(String(id));
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const res = await fetch(`${API_URL}/orders/notifications/${id}/discard`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to discard draft");

      toast.success("Email draft discarded. No email was sent.");
      setShowEmailReviewModal(false);
      setSelectedEmailDraft(null);
      fetchData(undefined, true);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to discard draft");
    } finally {
      setCrmDiscardingId(null);
    }
  };

  // Communications CRM: Save Edited Draft without sending
  const handleSaveDraftEmail = async (id: number | string, data: { subject: string; message: string; recipientEmail: string }) => {
    if (!adminSession) return;
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const fullMessage = `Subject: ${data.subject}\n\n${data.message}`;
      const res = await fetch(`${API_URL}/orders/notifications/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          subject: data.subject,
          message: fullMessage,
          recipientEmail: data.recipientEmail,
        }),
      });

      if (!res.ok) throw new Error("Failed to update draft");

      toast.success("Draft saved successfully!");
      setShowEmailReviewModal(false);
      fetchData(undefined, true);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update draft");
    }
  };

  // Communications CRM: Compose & Send Direct Email
  const handleComposeDirectEmail = async (data: { to: string; subject: string; message: string; orderId?: string; phone?: string }) => {
    if (!adminSession) return;
    if (!data.to.trim() || !data.subject.trim() || !data.message.trim()) {
      toast.error("Please fill in recipient email, subject, and message.");
      return;
    }
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const res = await fetch(`${API_URL}/orders/notifications/compose`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to dispatch email");
      }

      toast.success("Email sent to client!");
      setShowComposeEmailModal(false);
      setComposeEmailForm({ to: "", subject: "", message: "", orderId: "", phone: "" });
      fetchData(undefined, true);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to send email");
    }
  };

  // Communications CRM: Toggle Step Email Dispatch Mode (Manual vs Auto)
  const handleToggleDispatchMode = async (currentMode: string) => {
    if (!adminSession) return;
    const newMode = currentMode === "manual" ? "auto" : "manual";
    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const res = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ key: "email_dispatch_mode", value: newMode }),
      });

      if (!res.ok) throw new Error("Failed to update dispatch mode");

      setEmailSettings((prev: any) => ({ ...prev, email_dispatch_mode: newMode }));
      toast.success(
        newMode === "manual"
          ? "Mode: Manual Review (Drafts) — step emails will wait for your approval in CRM."
          : "Mode: Instant Auto-Send — step emails will be sent directly to clients."
      );
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update setting");
    }
  };

  // CRM Note Submission handler
  const handleAddNote = async (orderId: string) => {
    if (!newNote.trim() || !adminSession) return;
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note: newNote, addedBy: operatorName, operatorName }),
      });

      if (!response.ok) throw new Error("Note logging failure");
      toast.success("Operator internal note logged!");
      setNewNote("");
      
      // Reload order details
      setInspectedOrderId(null);
      setTimeout(() => setInspectedOrderId(orderId), 50);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Note database transaction failed.");
    }
  };

  // Design Approvals handlers
  const handleApproveDesign = async (orderId: string, itemId: string) => {
    if (!adminSession) return;
    try {
      const response = await fetch(`${API_URL}/designs/${orderId}/${itemId}/approve`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) throw new Error("Approval processing failure");
      toast.success("Design layout marked as approved!");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Design approval transaction failure.");
    }
  };

  const handleSubmitRevision = async () => {
    if (!revisionTarget || !revisionReason.trim() || !adminSession) return;
    try {
      const response = await fetch(`${API_URL}/designs/${revisionTarget.orderId}/${revisionTarget.itemId}/reject`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ reason: revisionReason, designerName: operatorName }),
      });

      if (!response.ok) throw new Error("Revision parameters save failure");
      toast.success("Revision coordinates dispatched to customer!");
      setRevisionTarget(null);
      setRevisionReason("");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Revision request transaction failure.");
    }
  };

  const handleMarkPrintReady = async (orderId: string, itemId: string) => {
    if (!adminSession) return;
    try {
      const response = await fetch(`${API_URL}/designs/${orderId}/${itemId}/print-ready`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ designerName: operatorName }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to mark as print ready");
      }

      toast.success("Design approved and marked as Print Ready!");
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to approve design.");
    }
  };

  const handleUploadRevisedArtwork = async (orderId: string, itemId: string) => {
    if (!adminSession) return;
    const file = revisedFiles[itemId];
    const notes = revisionNotes[itemId] || "";
    if (!file) {
      toast.error("Please select a revised design file first.");
      return;
    }

    const formData = new FormData();
    formData.append("revisedArtwork", file);
    formData.append("designerName", operatorName);
    formData.append("notes", notes);

    try {
      const response = await fetch(`${API_URL}/designs/${orderId}/${itemId}/submit-revision`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to upload revised design");
      }

      toast.success("Revised design uploaded & client notified!");
      
      // Clear local item state
      setRevisedFiles(prev => {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      });
      setRevisionNotes(prev => {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      });

      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to submit revised design.");
    }
  };

  const handleUploadWhatsappScreenshot = async (orderId: string, itemId: string) => {
    if (!adminSession) return;
    const file = waScreenshotFiles[itemId];
    if (!file) {
      toast.error("Please select a WhatsApp approval screenshot file first.");
      return;
    }

    const formData = new FormData();
    formData.append("whatsappScreenshot", file);
    formData.append("designerName", operatorName);

    try {
      const response = await fetch(`${API_URL}/designs/${orderId}/${itemId}/submit-whatsapp-approval`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to upload WhatsApp approval screenshot");
      }

      toast.success("WhatsApp screenshot approved & layout confirmed!");
      
      // Clear local file state
      setWaScreenshotFiles(prev => {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      });

      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to approve via WhatsApp screenshot.");
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, status: string) => {
    if (!adminSession) return;
    try {
      const response = await fetch(`${API_URL}/leads/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error("Lead status update failed");
      toast.success("Lead status updated successfully!");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update lead status.");
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!adminSession) return;
    if (!confirm("Are you sure you want to delete this lead?")) return;
    try {
      const response = await fetch(`${API_URL}/leads/${leadId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Lead deletion failed");
      toast.success("Lead removed successfully!");
      setLeads((prev) => prev.filter((l) => String(l.id) !== String(leadId)));
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete lead.");
    }
  };

  // Newsletter Desk Handlers
  const handleToggleSubscriberStatus = async (subscriberId: number | string, currentStatus: string) => {
    const newStatus = currentStatus === "subscribed" ? "unsubscribed" : "subscribed";
    setNewsletterActionLoading(String(subscriberId));
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      const response = await fetch(`${API_URL}/newsletter/subscribers/${subscriberId}/status`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error("Status update failed");
      toast.success(`Subscriber marked as ${newStatus}`);
      setNewsletterSubscribers((prev) =>
        prev.map((s) => (String(s.id) === String(subscriberId) ? { ...s, status: newStatus } : s))
      );
      setNewsletterStats((prev) => ({
        ...prev,
        active: newStatus === "subscribed" ? prev.active + 1 : Math.max(0, prev.active - 1),
        unsubscribed: newStatus === "unsubscribed" ? prev.unsubscribed + 1 : Math.max(0, prev.unsubscribed - 1),
      }));
    } catch (err: any) {
      toast.error(err.message || "Failed to update subscriber status");
    } finally {
      setNewsletterActionLoading(null);
    }
  };

  const handleDeleteSubscriber = async (subscriberId: number | string) => {
    if (!confirm("Are you sure you want to permanently delete this subscriber?")) return;
    setNewsletterActionLoading(String(subscriberId));
    try {
      const headers: Record<string, string> = {};

      const response = await fetch(`${API_URL}/newsletter/subscribers/${subscriberId}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete subscriber");
      toast.success("Subscriber permanently removed");
      setNewsletterSubscribers((prev) => prev.filter((s) => String(s.id) !== String(subscriberId)));
      setNewsletterStats((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
        active: Math.max(0, prev.active - 1),
      }));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete subscriber");
    } finally {
      setNewsletterActionLoading(null);
    }
  };

  const handleExportNewsletterCSV = () => {
    window.open(`${API_URL}/newsletter/export`, "_blank");
  };

  const filteredNewsletterSubscribers = newsletterSubscribers.filter((s) => {
    if (newsletterStatusFilter !== "all" && s.status !== newsletterStatusFilter) return false;
    if (newsletterSearch.trim() && !String(s.email || '').toLowerCase().includes(newsletterSearch.trim().toLowerCase())) return false;
    return true;
  });

  // Newsletter Broadcast Handlers
  const handleSendTestBroadcast = async () => {
    const targetEmail = testEmailInput.trim();
    if (!targetEmail || !targetEmail.includes("@")) {
      toast.error("Please enter a valid email address to receive the test preview.");
      return;
    }
    if (!broadcastForm.subject.trim()) {
      toast.error("Subject line is required.");
      return;
    }
    if (!broadcastForm.bodyText.trim()) {
      toast.error("Email body content is required.");
      return;
    }

    setTestEmailSending(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s safety timeout

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      const res = await fetch(`${API_URL}/newsletter/broadcast/test`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          testEmail: targetEmail,
          ...broadcastForm,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send test email");
      toast.success(data.message || `Test email dispatched to ${targetEmail}`);
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        toast.error("Test email request timed out after 20 seconds. Please check server logs.");
      } else {
        toast.error(err.message || "Failed to send test email");
      }
    } finally {
      setTestEmailSending(false);
    }
  };

  const handleSendLiveBroadcast = async () => {
    if (!broadcastForm.subject.trim()) {
      toast.error("Subject line is required.");
      return;
    }
    if (!broadcastForm.bodyText.trim()) {
      toast.error("Email body content is required.");
      return;
    }
    if (newsletterStats.active === 0) {
      toast.error("You don't have any active subscribers to send to.");
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to send this newsletter broadcast to all ${newsletterStats.active} active subscribers?`
    );
    if (!confirmed) return;

    setBroadcastSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s safety timeout

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      const res = await fetch(`${API_URL}/newsletter/broadcast/send`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify(broadcastForm),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to dispatch broadcast");
      toast.success(data.message || "Newsletter broadcast successfully sent!");
      setShowBroadcastModal(false);
      setBroadcastForm({
        subject: "",
        headline: "",
        bodyText: "",
        ctaText: "Explore Collection ↗",
        ctaUrl: "https://customworks.in/products",
      });
      fetchData(undefined, true);
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        toast.error("Broadcast request timed out after 60 seconds. The server may still be delivering in the background.");
      } else {
        toast.error(err.message || "Failed to dispatch broadcast");
      }
    } finally {
      setBroadcastSubmitting(false);
    }
  };

  // Products Registry CRUD handlers with Dynamic Wholesale Tiers & Live Storefront Preview
  const handleOpenProductModal = (product?: Product) => {
    setProdFormTab("general");
    setPreviewActiveImage(0);
    if (product) {
      setEditingProduct(product);
      let tiers: PriceTier[] = [];
      if (Array.isArray(product.price_tiers) && product.price_tiers.length > 0) {
        tiers = product.price_tiers;
      } else if (typeof product.pricing_rules === "string" && product.pricing_rules.startsWith("[")) {
        try { tiers = JSON.parse(product.pricing_rules); } catch (e) { tiers = []; }
      }
      if (tiers.length === 0) {
        const base = Number(product.price) || 100;
        const moq = Number(product.moq) || 50;
        tiers = [
          { min: moq, max: Math.max(moq * 2 - 1, moq), price: Math.round(base * 100) / 100 },
          { min: moq * 2, max: Math.max(moq * 5 - 1, moq * 2), price: Math.round(base * 0.92 * 100) / 100 },
          { min: moq * 5, max: Math.max(moq * 10 - 1, moq * 5), price: Math.round(base * 0.85 * 100) / 100 },
          { min: moq * 10, max: 999999, price: Math.round(base * 0.78 * 100) / 100 },
        ];
      }

      setProdForm({
        name: product.name,
        slug: product.slug || product.id.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: product.category || "Apparel & Uniforms",
        badge: product.badge || "",
        price: product.price !== undefined && product.price !== null ? product.price.toString() : "0",
        originalPrice: product.original_price ? product.original_price.toString() : (product.price ? (product.price * 1.35).toFixed(2) : "0"),
        stock: product.stock !== undefined && product.stock !== null ? product.stock.toString() : "0",
        variants: product.variants || "",
        status: product.status || "Active",
        images: product.images || "",
        moq: (product.moq || 1).toString(),
        increment: (product.increment || 1).toString(),
        description: product.description || "",
        specifications: product.specifications || "",
        pricingRules: product.pricing_rules || "",
        uploadRequirements: product.upload_requirements || "",
        customizerType: product.customizer_type || "standard-tiers",
        priceTiers: tiers,
        options: product.options || [],
        gstRate: product.gst_rate !== undefined ? String(product.gst_rate) : "18",
      });
      setPreviewQty(Number(product.moq) || 50);
    } else {
      setEditingProduct(null);
      const defaultTiers: PriceTier[] = [
        { min: 50, max: 99, price: 149 },
        { min: 100, max: 249, price: 129 },
        { min: 250, max: 499, price: 109 },
        { min: 500, max: 999999, price: 89 },
      ];
      setProdForm({
        name: "",
        slug: "",
        category: "Apparel & Uniforms",
        badge: "New Arrival",
        price: "149",
        originalPrice: "199",
        stock: "100",
        variants: "Standard / Premium",
        status: "Active",
        images: "",
        moq: "50",
        increment: "1",
        description: "",
        specifications: "",
        pricingRules: "",
        uploadRequirements: "",
        customizerType: "standard-tiers",
        priceTiers: defaultTiers,
        options: [],
        gstRate: String(taxConfigState.defaultGstPct || 18),
      });
      setPreviewQty(50);
    }
    setProductModalOpen(true);
  };

  // Specification Options handlers
  const handleAddOptionGroup = () => {
    const num = (prodForm.options?.length || 0) + 1;
    const newGroup: ProductOption = {
      name: `Specification ${num}`,
      key: `spec_${num}`,
      type: "select",
      choices: [
        { label: "Option 1 (Standard)", value: "option_1", priceAdj: 0 }
      ],
      defaultValue: "option_1"
    };
    setProdForm(prev => ({
      ...prev,
      options: [...(prev.options || []), newGroup]
    }));
  };

  const handleRemoveOptionGroup = (optIdx: number) => {
    setProdForm(prev => ({
      ...prev,
      options: (prev.options || []).filter((_, idx) => idx !== optIdx)
    }));
  };

  const handleUpdateOptionGroup = (optIdx: number, field: keyof ProductOption, value: any) => {
    setProdForm(prev => {
      const next = [...(prev.options || [])];
      next[optIdx] = { ...next[optIdx], [field]: value };
      return { ...prev, options: next };
    });
  };

  const handleAddChoice = (optIdx: number) => {
    setProdForm(prev => {
      const next = [...(prev.options || [])];
      const opt = next[optIdx];
      const choices = Array.isArray(opt.choices) ? [...opt.choices] : [];
      const choiceNum = choices.length + 1;
      choices.push({
        label: `Choice ${choiceNum}`,
        value: `choice_${choiceNum}`,
        priceAdj: 0
      });
      next[optIdx] = { ...opt, choices };
      return { ...prev, options: next };
    });
  };

  const handleUpdateChoice = (optIdx: number, choiceIdx: number, field: keyof OptionChoice, value: any) => {
    setProdForm(prev => {
      const next = [...(prev.options || [])];
      const opt = next[optIdx];
      const choices = Array.isArray(opt.choices) ? [...opt.choices] : [];
      choices[choiceIdx] = { ...choices[choiceIdx], [field]: value };
      next[optIdx] = { ...opt, choices };
      return { ...prev, options: next };
    });
  };

  const handleRemoveChoice = (optIdx: number, choiceIdx: number) => {
    setProdForm(prev => {
      const next = [...(prev.options || [])];
      const opt = next[optIdx];
      const choices = (opt.choices || []).filter((_, idx) => idx !== choiceIdx);
      next[optIdx] = { ...opt, choices };
      return { ...prev, options: next };
    });
  };

  const handleSetDefaultChoice = (optIdx: number, choiceValue: string) => {
    setProdForm(prev => {
      const next = [...(prev.options || [])];
      next[optIdx] = { ...next[optIdx], defaultValue: choiceValue };
      return { ...prev, options: next };
    });
  };

  const PRESET_SPEC_DEFINITIONS: Record<string, ProductOption> = {
    size: {
      name: "Size",
      key: "size",
      type: "select",
      choices: [
        { label: "S", value: "S", priceAdj: 0 },
        { label: "M", value: "M", priceAdj: 0 },
        { label: "L", value: "L", priceAdj: 0 },
        { label: "XL", value: "XL", priceAdj: 0 },
        { label: "XXL (+₹30)", value: "XXL", priceAdj: 30 },
        { label: "3XL (+₹60)", value: "3XL", priceAdj: 60 },
      ],
      defaultValue: "L"
    },
    color: {
      name: "Color",
      key: "color",
      type: "select",
      choices: [
        { label: "White", value: "White", priceAdj: 0 },
        { label: "Black", value: "Black", priceAdj: 0 },
        { label: "Navy Blue", value: "Navy Blue", priceAdj: 0 },
        { label: "Charcoal Grey", value: "Charcoal Grey", priceAdj: 0 },
        { label: "Beige", value: "Beige", priceAdj: 0 },
        { label: "Red", value: "Red", priceAdj: 0 },
      ],
      defaultValue: "White"
    },
    print_type: {
      name: "Print Position & Type",
      key: "print_type",
      type: "select",
      choices: [
        { label: "Front Only", value: "Front", priceAdj: 0 },
        { label: "Back Only", value: "Back", priceAdj: 0 },
        { label: "Front & Back (+₹75)", value: "Front & Back", priceAdj: 75 },
        { label: "Left Chest Embroidery (+₹50)", value: "Chest Embroidery", priceAdj: 50 },
      ],
      defaultValue: "Front"
    },
    gsm: {
      name: "Paper GSM",
      key: "gsm",
      type: "select",
      choices: [
        { label: "300 GSM (Standard)", value: "300gsm", priceAdj: 0 },
        { label: "350 GSM (+₹0.75)", value: "350gsm", priceAdj: 0.75 },
        { label: "400 GSM Ultra-Thick (+₹1.50)", value: "400gsm", priceAdj: 1.5 },
      ],
      defaultValue: "300gsm"
    },
    sides: {
      name: "Print Sides",
      key: "sides",
      type: "select",
      choices: [
        { label: "Single Sided", value: "single", priceAdj: 0 },
        { label: "Double Sided (+₹0.50)", value: "double", priceAdj: 0.5 },
      ],
      defaultValue: "single"
    },
    finish: {
      name: "Corners Finish",
      key: "finish",
      type: "select",
      choices: [
        { label: "Standard Sharp / Square", value: "sharp", priceAdj: 0 },
        { label: "Rounded Corners (+₹0.25)", value: "rounded", priceAdj: 0.25 },
      ],
      defaultValue: "sharp"
    },
    lamination: {
      name: "Lamination / Coating",
      key: "lamination",
      type: "select",
      choices: [
        { label: "No Lamination", value: "none", priceAdj: 0 },
        { label: "Matte Lamination (+₹0.50)", value: "matte", priceAdj: 0.5 },
        { label: "Gloss Lamination (+₹0.50)", value: "gloss", priceAdj: 0.5 },
        { label: "Velvet Soft-Touch (+₹1.25)", value: "velvet", priceAdj: 1.25 },
      ],
      defaultValue: "none"
    },
    material: {
      name: "Material / Fabric",
      key: "material",
      type: "select",
      choices: [
        { label: "100% Cotton Bio-Wash (180 GSM)", value: "cotton-180", priceAdj: 0 },
        { label: "Combed Heavy Cotton (220 GSM +₹60)", value: "cotton-220", priceAdj: 60 },
        { label: "French Terry Fleece (320 GSM +₹140)", value: "fleece-320", priceAdj: 140 },
      ],
      defaultValue: "cotton-180"
    },
  };

  const handleAppendPresetSpec = (specKey: string) => {
    const spec = PRESET_SPEC_DEFINITIONS[specKey];
    if (!spec) return;
    setProdForm(prev => {
      const existing = prev.options || [];
      let keyToUse = spec.key;
      let count = 1;
      while (existing.some(o => o.key === keyToUse)) {
        count++;
        keyToUse = `${spec.key}_${count}`;
      }
      return {
        ...prev,
        options: [
          ...existing,
          {
            ...spec,
            key: keyToUse,
            choices: spec.choices ? spec.choices.map(c => ({ ...c })) : []
          }
        ]
      };
    });
  };

  const handleLoadCategoryPreset = (categoryType: "apparel" | "cards" | "banners" | "stickers") => {
    let presetOptions: ProductOption[] = [];
    if (categoryType === "apparel") {
      presetOptions = [
        PRESET_SPEC_DEFINITIONS.size,
        PRESET_SPEC_DEFINITIONS.color,
        PRESET_SPEC_DEFINITIONS.print_type,
        PRESET_SPEC_DEFINITIONS.material,
      ];
    } else if (categoryType === "cards") {
      presetOptions = [
        PRESET_SPEC_DEFINITIONS.gsm,
        PRESET_SPEC_DEFINITIONS.sides,
        PRESET_SPEC_DEFINITIONS.finish,
        PRESET_SPEC_DEFINITIONS.lamination,
      ];
    } else if (categoryType === "banners") {
      presetOptions = [
        {
          name: "Material Quality",
          key: "banner_material",
          type: "select",
          choices: [
            { label: "Frontlit Flex (Standard)", value: "frontlit", priceAdj: 0 },
            { label: "Star Flex Heavy Duty (+₹15/sq.ft)", value: "starflex", priceAdj: 15 },
            { label: "Backlit Vinyl Translucent (+₹35/sq.ft)", value: "backlit", priceAdj: 35 },
          ],
          defaultValue: "frontlit"
        },
        {
          name: "Eyelets / Grommets",
          key: "eyelets",
          type: "select",
          choices: [
            { label: "All 4 Corners", value: "corners", priceAdj: 0 },
            { label: "Every 2 Feet All Sides (+₹50)", value: "every_2ft", priceAdj: 50 },
            { label: "No Eyelets (Flush Cut)", value: "none", priceAdj: 0 },
          ],
          defaultValue: "corners"
        }
      ];
    } else if (categoryType === "stickers") {
      presetOptions = [
        {
          name: "Vinyl Material",
          key: "sticker_material",
          type: "select",
          choices: [
            { label: "White Vinyl (Waterproof)", value: "white_vinyl", priceAdj: 0 },
            { label: "Clear / Transparent Vinyl (+₹0.50)", value: "clear_vinyl", priceAdj: 0.5 },
            { label: "Metallic Holographic (+₹1.50)", value: "holographic", priceAdj: 1.5 },
          ],
          defaultValue: "white_vinyl"
        },
        {
          name: "Die-Cut Style",
          key: "cut_style",
          type: "select",
          choices: [
            { label: "Custom Die-Cut (Shape of Design)", value: "die_cut", priceAdj: 0 },
            { label: "Square / Rectangle Cut", value: "square", priceAdj: 0 },
            { label: "Circle / Round Cut", value: "circle", priceAdj: 0 },
            { label: "Kiss-Cut Sticker Sheet", value: "sheet", priceAdj: 0.8 },
          ],
          defaultValue: "die_cut"
        },
        {
          name: "Surface Finish",
          key: "sticker_finish",
          type: "select",
          choices: [
            { label: "Gloss Finish (Vibrant)", value: "gloss", priceAdj: 0 },
            { label: "Matte Finish (Anti-Glare)", value: "matte", priceAdj: 0 },
          ],
          defaultValue: "gloss"
        }
      ];
    }
    setProdForm(prev => ({
      ...prev,
      options: presetOptions.map(p => ({
        ...p,
        choices: p.choices ? p.choices.map(c => ({ ...c })) : []
      }))
    }));
  };

  const handleLoadVisitingCardPreset = () => {
    handleLoadCategoryPreset("cards");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession || prodSaving) return;

    const cleanNum = (val: any, fallback = 0) => {
      const n = Number(String(val ?? "").replace(/[^0-9.-]/g, ""));
      return Number.isFinite(n) ? n : fallback;
    };

    const payload = {
      name: prodForm.name.trim(),
      slug: prodForm.slug.trim() || prodForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: prodForm.category.trim() || "Apparel & Uniforms",
      badge: prodForm.badge.trim(),
      price: cleanNum(prodForm.price, 0),
      original_price: cleanNum(prodForm.originalPrice, cleanNum(prodForm.price, 0)),
      stock: Math.round(cleanNum(prodForm.stock, 0)),
      variants: prodForm.variants.trim(),
      status: prodForm.status,
      images: prodForm.images.trim(),
      moq: Math.max(1, Math.round(cleanNum(prodForm.moq, 1))),
      increment: Math.max(1, Math.round(cleanNum(prodForm.increment, 1))),
      quantityIncrement: Math.max(1, Math.round(cleanNum(prodForm.increment, 1))),
      description: prodForm.description.trim(),
      specifications: prodForm.specifications.trim(),
      pricing_rules: JSON.stringify({
        version: 1,
        gstRateBps: Math.round(cleanNum(prodForm.gstRate, 18) * 100),
        tiers: (prodForm.priceTiers || []).map((t) => ({
          min: Number(t.min) || 1,
          max: Number(t.max) || 999999,
          pricePaisa: Math.round(Number(t.price) * 100)
        }))
      }),
      upload_requirements: prodForm.uploadRequirements.trim(),
      customizer_type: prodForm.customizerType || "standard-tiers",
      price_tiers: prodForm.priceTiers,
      options: prodForm.options,
      gst_rate: cleanNum(prodForm.gstRate, 18),
    };

    const method = editingProduct ? "PUT" : "POST";
    const url = editingProduct
      ? `${API_URL}/products/${encodeURIComponent(editingProduct.id)}`
      : `${API_URL}/products`;

    try {
      setProdSaving(true);
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (csrfToken) headers["X-CSRF-Token"] = csrfToken;

      const response = await fetch(url, {
        method,
        headers,
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || errorData?.message || `HTTP ${response.status} failed`);
      }

      toast.success(editingProduct ? "Dynamic product profile synchronized!" : "New product registered in catalog!");
      setProductModalOpen(false);
      fetchData();
    } catch (err: any) {
      console.error("Product save transaction error:", err);
      toast.error(err?.message ? `Failed to save product: ${err.message}` : "Product catalog saving transaction failed.");
    } finally {
      setProdSaving(false);
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!adminSession) return;
    if (!confirm(`Are you absolutely sure you want to remove product ${prodId} from the customizer catalogue?`)) return;

    try {
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const headers: Record<string, string> = {};
      if (csrfToken) headers["X-CSRF-Token"] = csrfToken;

      const response = await fetch(`${API_URL}/products/${encodeURIComponent(prodId)}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || `HTTP ${response.status} failed`);
      }
      toast.success("Product deleted from system catalogue!");
      fetchData();
    } catch (err: any) {
      console.error("Product delete transaction error:", err);
      toast.error(err?.message ? `Failed to delete product: ${err.message}` : "Product deletion transaction failed.");
    }
  };

  // Upload an image binary directly to Neon PostgreSQL database
  const handleUploadProductImageToDatabase = async (file: File) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("Image file exceeds 15MB limit.");
      return;
    }
    try {
      setImageUploading(true);
      const formData = new FormData();
      formData.append("image", file);
      if (editingProduct?.id) {
        formData.append("productId", editingProduct.id);
      }

      const res = await fetch(`${API_URL}/products/upload-image`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const dbUrl = data.url; // e.g. /api/products/images/img_...
      const currentList = (prodForm.images || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      currentList.push(dbUrl);
      setProdForm({ ...prodForm, images: currentList.join(", ") });
      toast.success(`Image stored directly in database (${(file.size / 1024).toFixed(1)} KB)!`);
    } catch (err: any) {
      console.error("Database image upload error:", err);
      toast.error(`Database upload failed: ${err.message || "Network error"}`);
    } finally {
      setImageUploading(false);
    }
  };

  // Helper formatting INR Currency
  const formatINR = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(val);

  const resolveImageUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const baseUrl = API_URL.replace(/\/api\/?$/, "");
    return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const downloadFile = async (url: string, filename: string) => {
    try {
      const fullUrl = resolveImageUrl(url);
      const response = await fetch(fullUrl);
      if (!response.ok) throw new Error("Download failed");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      // Fallback: open in new tab
      window.open(resolveImageUrl(url), "_blank");
    }
  };

  const parseCustomOptions = (item: any) => {
    const quantity = item.quantity || 1;
    let designDescription = "";
    let designFileUploaded = "No file chosen";
    let designFileUrl = "";
    let type = "Standard";
    let needsDesignHelp = false;

    if (item.variant) {
      if (typeof item.variant === "string") {
        type = item.variant;
      } else if (item.variant.size || item.variant.color) {
        const parts = [];
        if (item.variant.size) parts.push(`Size: ${item.variant.size}`);
        if (item.variant.color) parts.push(`Color: ${item.variant.color}`);
        type = parts.join(", ");
      }
    }

    if (item.options && typeof item.options === "object" && Object.keys(item.options).length > 0) {
      const optionParts = Object.entries(item.options)
        .filter(([k, v]) => v !== undefined && v !== null && v !== "" && k !== "customSummary")
        .map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${typeof v === "object" ? JSON.stringify(v) : v}`);
      if (optionParts.length > 0) {
        type = type === "Standard" ? optionParts.join(" | ") : `${type} | ${optionParts.join(" | ")}`;
      }
    }

    if (item.designPreviewUrl) {
      designFileUrl = item.designPreviewUrl;
      if (designFileUploaded === "No file chosen") {
        designFileUploaded = item.designPreviewUrl.split("/").pop() || "preview.png";
      }
    }

    if (item.customization) {
      if (item.customization.text) {
        type += ` (Text: "${item.customization.text}")`;
      }
      if (item.customization.placement) {
        type += ` [Placement: ${item.customization.placement}]`;
      }
      if (item.customization.fontStyle) {
        type += ` [Style: ${item.customization.fontStyle}]`;
      }
      if (item.customization.additionalNotes) {
        designDescription = item.customization.additionalNotes;
      }
      if (item.customization.uploadedImageUrl) {
        designFileUploaded = item.customization.uploadedImageUrl.split("/").pop() || "uploaded_design.jpg";
        designFileUrl = item.customization.uploadedImageUrl;
      }
    }

    if (item.options?.notes || item.options?.specs || item.options?.description) {
      designDescription = item.options.notes || item.options.specs || item.options.description;
    }

    if (item.customSummary && typeof item.customSummary === "string") {
      const parts = item.customSummary.split("|").map((p: string) => p.trim()).filter(Boolean);
      const cleanTypeParts: string[] = [];

      parts.forEach((part: string) => {
        if (part.toLowerCase().startsWith("artworkurl:")) {
          const url = part.replace(/artworkurl:/i, "").trim();
          designFileUrl = url;
          if (designFileUploaded === "No file chosen" && url) {
            designFileUploaded = url.split(",").map(u => u.trim().split("/").pop() || u.trim()).join(", ");
          }
        } else if (part.toLowerCase().startsWith("artwork:")) {
          const file = part.replace(/artwork:/i, "").trim();
          designFileUploaded = file;
          if (!designFileUrl) {
            const urls = file.split(",").map(f => {
              const trimmed = f.trim();
              if (trimmed.startsWith("http") || trimmed.startsWith("/")) {
                return trimmed;
              } else {
                return `/uploads/temp_designs/${trimmed}`;
              }
            });
            designFileUrl = urls.join(", ");
          }
        } else if (part.toLowerCase().startsWith("specs:")) {
          designDescription = part.replace(/specs:/i, "").trim();
        } else if (part.toLowerCase().startsWith("notes:")) {
          designDescription = part.replace(/notes:/i, "").trim();
        } else if (part.toLowerCase().startsWith("description:")) {
          designDescription = part.replace(/description:/i, "").trim();
        } else if (part.toLowerCase().includes("needs design help") || part.toLowerCase().includes("need help")) {
          needsDesignHelp = true;
        } else {
          if (part !== "Standard" && part !== "Standard Studio Run") {
            cleanTypeParts.push(part);
          }
        }
      });

      if (cleanTypeParts.length > 0) {
        type = cleanTypeParts.join(" | ");
      }
    }

    if (!designDescription) {
      designDescription = "No special requirements logged.";
    }

    return {
      quantity,
      designDescription,
      designFileUploaded,
      designFileUrl,
      type,
      needsDesignHelp
    };
  };

  // Search & Filter dispatcher
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerSnapshot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerSnapshot.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const matchesPayment = paymentFilter === "all" || o.payment.status === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Unique Customer Map building for CRM tab
  const customerCRMList = (() => {
    const map: Record<string, { name: string; phone: string; ordersCount: number; totalSpend: number }> = {};
    orders.forEach((o) => {
      const email = o.customerSnapshot.email;
      if (!map[email]) {
        map[email] = {
          name: o.customerSnapshot.name,
          phone: o.customerSnapshot.phone,
          ordersCount: 0,
          totalSpend: 0,
        };
      }
      map[email].ordersCount++;
      map[email].totalSpend += o.pricing.totalAmount;
    });

    return Object.entries(map).map(([email, data]) => ({ email, ...data }));
  })();

  // --- Reports & Exports: PDF Generation ---
  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(10, 10, 10);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('CUSTOMWORKS', 14, 18);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`${reportType.toUpperCase()} REPORT`, 14, 27);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 130, 27);
    
    doc.setTextColor(0, 0, 0);
    
    let filteredOrders = [...orders];
    if (reportDateFrom) filteredOrders = filteredOrders.filter(o => new Date(o.date) >= new Date(reportDateFrom));
    if (reportDateTo) filteredOrders = filteredOrders.filter(o => new Date(o.date) <= new Date(reportDateTo + 'T23:59:59'));
    if (reportStatusFilter !== 'all') filteredOrders = filteredOrders.filter(o => o.status === reportStatusFilter);
    if (reportClientSearch.trim()) filteredOrders = filteredOrders.filter(o => o.customerSnapshot?.name?.toLowerCase().includes(reportClientSearch.toLowerCase()));
    
    if (reportType === 'orders') {
      autoTable(doc, {
        startY: 42,
        head: [['Order ID', 'Client', 'Date', 'Items', 'Total (₹)', 'Payment', 'Status']],
        body: filteredOrders.map(o => [
          o.id,
          o.customerSnapshot?.name || '—',
          new Date(o.date).toLocaleDateString('en-IN'),
          o.items?.length || 0,
          `₹${o.pricing?.totalAmount?.toLocaleString('en-IN') || '0'}`,
          o.payment?.status?.toUpperCase() || '—',
          o.status?.replace(/_/g, ' ').toUpperCase() || '—',
        ]),
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241], textColor: 255, fontSize: 7, fontStyle: 'bold' },
        bodyStyles: { fontSize: 7 },
        alternateRowStyles: { fillColor: [245, 245, 255] },
      });
    } else if (reportType === 'products') {
      autoTable(doc, {
        startY: 42,
        head: [['Product ID', 'Name', 'Price (₹)', 'Stock', 'Status']],
        body: products.map(p => [
          p.id, p.name, `₹${p.price}`, p.stock, p.status,
        ]),
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241], textColor: 255, fontSize: 7, fontStyle: 'bold' },
        bodyStyles: { fontSize: 7 },
        alternateRowStyles: { fillColor: [245, 245, 255] },
      });
    } else if (reportType === 'payments') {
      const paidOrders = filteredOrders.filter(o => o.payment?.status === 'paid');
      autoTable(doc, {
        startY: 42,
        head: [['Order ID', 'Client', 'Amount (₹)', 'Payment Status', 'Date']],
        body: paidOrders.map(o => [
          o.id,
          o.customerSnapshot?.name || '—',
          `₹${o.pricing?.totalAmount?.toLocaleString('en-IN') || '0'}`,
          o.payment?.status?.toUpperCase() || '—',
          new Date(o.date).toLocaleDateString('en-IN'),
        ]),
        theme: 'grid',
        headStyles: { fillColor: [16, 185, 129], textColor: 255, fontSize: 7, fontStyle: 'bold' },
        bodyStyles: { fontSize: 7 },
        alternateRowStyles: { fillColor: [240, 253, 244] },
      });
    } else if (reportType === 'designs') {
      autoTable(doc, {
        startY: 42,
        head: [['Order ID', 'Item', 'Client', 'Design Status', 'Quantity']],
        body: designs.map(d => [
          d.orderId, d.productName, d.customerName, d.designStatus?.replace(/_/g, ' ').toUpperCase(), d.quantity,
        ]),
        theme: 'grid',
        headStyles: { fillColor: [245, 158, 11], textColor: 255, fontSize: 7, fontStyle: 'bold' },
        bodyStyles: { fontSize: 7 },
        alternateRowStyles: { fillColor: [255, 251, 235] },
      });
    } else if (reportType === 'summary') {
      const totalRevenue = filteredOrders.filter(o => o.payment?.status === 'paid').reduce((s, o) => s + (o.pricing?.totalAmount || 0), 0);
      doc.setFontSize(11);
      doc.text('Full System Summary', 14, 48);
      doc.setFontSize(9);
      doc.text(`Total Orders: ${filteredOrders.length}`, 14, 58);
      doc.text(`Revenue Collected: ₹${totalRevenue.toLocaleString('en-IN')}`, 14, 66);
      doc.text(`Products Registered: ${products.length}`, 14, 74);
      doc.text(`Pending Designs: ${designs.length}`, 14, 82);
      doc.text(`Date Range: ${reportDateFrom || 'All'} to ${reportDateTo || 'Present'}`, 14, 90);
      
      autoTable(doc, {
        startY: 100,
        head: [['Metric', 'Value']],
        body: [
          ['Total Orders', String(filteredOrders.length)],
          ['Paid Orders', String(filteredOrders.filter(o => o.payment?.status === 'paid').length)],
          ['Revenue', `₹${totalRevenue.toLocaleString('en-IN')}`],
          ['Products', String(products.length)],
          ['Pending Designs', String(designs.length)],
        ],
        theme: 'grid',
        headStyles: { fillColor: [99, 102, 241], textColor: 255, fontSize: 8, fontStyle: 'bold' },
        bodyStyles: { fontSize: 8 },
      });
    }
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(150);
      doc.text(`© ${new Date().getFullYear()} CustomWorks — Confidential Report — Page ${i} of ${pageCount}`, 14, doc.internal.pageSize.height - 8);
    }
    
    doc.save(`CustomWorks_${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF report generated and downloaded!');
  };

  // --- Reports & Exports: Toggle Email Setting ---
  const toggleEmailSetting = async (key: string) => {
    if (!adminSession) return;
    const current = emailSettings[key] !== undefined ? emailSettings[key] : 'true';
    const newValue = current === 'true' ? 'false' : 'true';
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch(`${API_URL}/settings`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ key, value: newValue }),
      });
      if (!res.ok) {
        throw new Error('Failed to update setting');
      }
      setEmailSettings(prev => ({ ...prev, [key]: newValue }));
      toast.success(`${key.replace(/_/g, ' ')} ${newValue === 'true' ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error('Failed to update setting');
    }
  };

  // Upload custom testimonial logo
  const handleUploadTestimonialLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Logo file exceeds 10MB limit.");
      return;
    }
    try {
      setTestimonialLogoUploading(true);
      const headers: Record<string, string> = {};

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`${API_URL}/products/upload-image`, {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        // Local Data URL fallback if network upload fails
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target?.result as string;
          if (dataUrl) {
            setTestimonialForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
            toast.success("Logo loaded from local file!");
          }
        };
        reader.readAsDataURL(file);
        return;
      }

      const data = await res.json();
      if (data.url) {
        setTestimonialForm((prev) => ({ ...prev, avatarUrl: data.url }));
        toast.success("Logo uploaded successfully!");
      }
    } catch (err: any) {
      console.warn("Upload fallback to data URL:", err.message);
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (dataUrl) {
          setTestimonialForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
          toast.success("Logo loaded from local file!");
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setTestimonialLogoUploading(false);
      e.target.value = "";
    }
  };

  // Synchronize Testimonials CMS to live storefront via Neon DB settings
  const handleSaveTestimonialsToStorefront = async (listToSave = testimonialsList) => {
    if (!adminSession) return;
    try {
      setCmsSaving(true);
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      const res = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          key: "site_testimonials",
          value: JSON.stringify(listToSave),
        }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.error || `HTTP ${res.status}`);
      }
      setTestimonialsList(listToSave);
      toast.success("Storefront testimonials published and live!");
    } catch (err: any) {
      console.error("Failed to save testimonials:", err);
      toast.error(`Publish failed: ${err.message || "Network error"}`);
    } finally {
      setCmsSaving(false);
    }
  };

  // Synchronize Contact and Social Media Links to live storefront via Neon DB settings
  const handleSaveContactAndSocials = async () => {
    if (!adminSession) return;
    try {
      setCmsSaving(true);
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      let cleanMapUrl = (contactForm.mapUrl || "").trim();
      if (cleanMapUrl && !cleanMapUrl.startsWith("http://") && !cleanMapUrl.startsWith("https://") && !cleanMapUrl.startsWith("/")) {
        cleanMapUrl = `https://${cleanMapUrl}`;
      }
      if (!cleanMapUrl) {
        cleanMapUrl = "https://maps.google.com";
      }

      const contactToSave: ContactConfig = {
        phone: (contactForm.phone || "").trim(),
        whatsapp: (contactForm.whatsapp || "").trim(),
        email: (contactForm.email || "").trim(),
        address: (contactForm.address || "").trim(),
        supportNote: (contactForm.supportNote || "").trim(),
        mapUrl: cleanMapUrl,
      };

      const igSocial = linksForm.socials.find((s) => s.platform.toLowerCase().includes("insta") && s.active !== false);
      const waSocial = linksForm.socials.find((s) => (s.platform.toLowerCase().includes("whats") || s.platform.toLowerCase().includes("wa")) && s.active !== false);

      const linksToSave: LinksConfig = {
        ...linksForm,
        instagram: igSocial?.url || linksForm.instagram || "",
        whatsapp: waSocial?.url || linksForm.whatsapp || `https://wa.me/${contactForm.whatsapp.replace(/[^0-9]/g, "")}`,
      };

      // 1. Save site_contact
      const resContact = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          key: "site_contact",
          value: JSON.stringify(contactToSave),
        }),
      });
      if (!resContact.ok) {
        const errJson = await resContact.json().catch(() => null);
        throw new Error(errJson?.error || "Failed to save site_contact");
      }

      // 2. Save site_links
      const resLinks = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          key: "site_links",
          value: JSON.stringify(linksToSave),
        }),
      });
      if (!resLinks.ok) {
        const errJson = await resLinks.json().catch(() => null);
        throw new Error(errJson?.error || "Failed to save site_links");
      }

      setContactForm(contactToSave);
      setLinksForm(linksToSave);
      toast.success("Contact details and social channels published live to storefront!");
    } catch (err: any) {
      console.error("Failed to save contact/social details:", err);
      toast.error(`Publish failed: ${err.message || "Network error"}`);
    } finally {
      setCmsSaving(false);
    }
  };

  const saveStoreSetting = async (key: string, value: any, successMsg: string) => {
    try {
      setStoreConfigSaving(true);
      const csrfCookie = typeof document !== "undefined"
        ? document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="))
        : null;
      const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split("=").slice(1).join("=")) : "";

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (csrfToken) headers["X-CSRF-Token"] = csrfToken;

      const res = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers,
        body: JSON.stringify({ key, value: JSON.stringify(value) })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || `HTTP ${res.status} failed`);
      }
      toast.success(successMsg);
    } catch (e: any) {
      console.error(e);
      toast.error(`Save failed: ${e.message}`);
    } finally {
      setStoreConfigSaving(false);
    }
  };

  const handleSaveNewsletterBanner = async () => {
    if (!adminSession) return;
    try {
      setSavingNewsletterBanner(true);
      const payload = {
        tagline: "We turn “CAN YOU MAKE THIS?” into “WHERE DID YOU GET THAT?”",
        copyrightText: "CustomWorks. All rights reserved.",
        newsletterBadge: newsletterBannerForm.badge.trim() || "The CustomWorks Print Club",
        newsletterHeadline: newsletterBannerForm.headline.trim() || "Get 10% Off Your First Run + Monthly Print Drops",
        newsletterSubtitle: newsletterBannerForm.subtitle.trim() || "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
      };
      await saveStoreSetting("site_footer", payload, "Newsletter banner headline & copy updated live!");
    } finally {
      setSavingNewsletterBanner(false);
    }
  };

  // Category Handlers
  const handleAddCategory = () => {
    if (!newCatName.trim()) {
      toast.error("Category name is required");
      return;
    }
    const slug = newCatSlug.trim() || newCatName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newCat: CategoryItem = {
      id: slug,
      name: newCatName.trim(),
      slug,
      description: newCatDesc.trim(),
      active: true,
    };
    const updated = [...categoriesList, newCat];
    setCategoriesList(updated);
    saveStoreSetting("site_categories", updated, `Category "${newCat.name}" added and published!`);
    setNewCatName("");
    setNewCatSlug("");
    setNewCatDesc("");
    setShowAddCategoryModal(false);
  };

  const handleToggleCategory = (catId: string) => {
    const updated = categoriesList.map(c => c.id === catId ? { ...c, active: !c.active } : c);
    setCategoriesList(updated);
    saveStoreSetting("site_categories", updated, "Category status updated!");
  };

  const handleDeleteCategory = (catId: string) => {
    if (!confirm("Are you sure you want to remove this category?")) return;
    const updated = categoriesList.filter(c => c.id !== catId);
    setCategoriesList(updated);
    saveStoreSetting("site_categories", updated, "Category removed!");
  };

  // Tax Config Handler
  const handleSaveTaxConfig = async () => {
    await saveStoreSetting("site_tax_config", taxConfigState, "Tax and GST breakdown configuration saved!");
    try {
      const vars = {
        min_order_free_shipping: String(shippingMethodsList.find(m => m.id === "standard")?.freeAbove || 1000),
        standard_delivery_fee: String(shippingMethodsList.find(m => m.id === "standard")?.price || 50),
        gst_percent: String(taxConfigState.defaultGstPct),
      };
      await saveStoreSetting("site_variables", vars, "Store variables updated!");
    } catch {}
  };

  // Shipping Method Handlers
  const handleAddShippingMethod = () => {
    if (!newShipName.trim()) {
      toast.error("Shipping method name is required");
      return;
    }
    const id = newShipName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const newMethod: ShippingMethodItem = {
      id,
      name: newShipName.trim(),
      description: newShipDesc.trim(),
      price: parseFloat(newShipPrice) || 0,
      freeAbove: parseFloat(newShipFreeAbove) || 0,
      estimatedDays: newShipDays.trim() || "3-5 Business Days",
      active: true,
    };
    const updated = [...shippingMethodsList, newMethod];
    setShippingMethodsList(updated);
    saveStoreSetting("site_shipping_methods", updated, `Shipping method "${newMethod.name}" added!`);
    setNewShipName("");
    setNewShipDesc("");
    setShowAddShippingModal(false);
  };

  const handleToggleShippingMethod = (methodId: string) => {
    const updated = shippingMethodsList.map(m => m.id === methodId ? { ...m, active: !m.active } : m);
    setShippingMethodsList(updated);
    saveStoreSetting("site_shipping_methods", updated, "Shipping method updated!");
  };

  const handleDeleteShippingMethod = (methodId: string) => {
    if (!confirm("Are you sure you want to remove this shipping method?")) return;
    const updated = shippingMethodsList.filter(m => m.id !== methodId);
    setShippingMethodsList(updated);
    saveStoreSetting("site_shipping_methods", updated, "Shipping method removed!");
  };

  // Coupon Handlers
  const handleAddCoupon = () => {
    const cleanCode = newCouponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!cleanCode) {
      toast.error("Coupon code is required");
      return;
    }
    const newCoupon: CouponItem = {
      id: `c_${Date.now()}`,
      code: cleanCode,
      description: newCouponDesc.trim() || `${newCouponValue}${newCouponType === "percentage" ? "%" : "₹"} Discount`,
      discountType: newCouponType,
      discountValue: parseFloat(newCouponValue) || 0,
      minOrder: parseFloat(newCouponMinOrder) || 0,
      maxDiscount: parseFloat(newCouponMaxDiscount) || 0,
      active: true,
    };
    const updated = [...couponsList, newCoupon];
    setCouponsList(updated);
    saveStoreSetting("site_coupons", updated, `Coupon code "${cleanCode}" created!`);
    setNewCouponCode("");
    setNewCouponDesc("");
    setShowAddCouponModal(false);
  };

  const handleToggleCoupon = (couponId: string) => {
    const updated = couponsList.map(c => c.id === couponId ? { ...c, active: !c.active } : c);
    setCouponsList(updated);
    saveStoreSetting("site_coupons", updated, "Coupon status updated!");
  };

  const handleDeleteCoupon = (couponId: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    const updated = couponsList.filter(c => c.id !== couponId);
    setCouponsList(updated);
    saveStoreSetting("site_coupons", updated, "Coupon deleted!");
  };

  const navigationTabs = [
    { id: "overview", label: "Overview Console", icon: Activity, badge: 0 },
    { id: "store_config", label: "Commerce & Tax Config", icon: Settings, badge: 0 },
    { id: "cms", label: "Storefront CMS", icon: Sparkles, badge: 0 },
    { id: "invoices", label: "Invoicing Queue", icon: FileText, badge: orders.filter((o) => o.status === "order_received").length, highlight: true },
    { id: "designs", label: "Design Review", icon: Clock, badge: designs.length, highlight: true },
    { id: "printing", label: "Printing Queue", icon: Sliders, badge: orders.filter((o) => ["approved_for_printing", "printing_in_progress"].includes(o.status)).length, highlight: true },
    { id: "orders", label: "Orders Ledger", icon: ShoppingBag, badge: orders.filter((o) => ["ready_to_ship", "dispatched", "delivered"].includes(o.status)).length },
    { id: "leads", label: "Leads Desk", icon: MessageSquare, badge: leads.filter((l) => l.status === "New Lead").length, highlight: true },
    { id: "whatsapp_logs", label: "Communications CRM", icon: MessageCircle, badge: whatsappLogs.filter((l) => l.status === "pending").length, highlight: whatsappLogs.some((l) => l.status === "pending") },
    { id: "newsletter", label: "Newsletter Desk", icon: Mail, badge: newsletterStats.active, highlight: false },
    { id: "payments", label: "Payments Hub", icon: CreditCard, badge: 0 },
    { id: "analytics", label: "Sales Analytics", icon: TrendingUp, badge: 0 },
    { id: "customers", label: "Customer CRM", icon: Users, badge: 0 },
    { id: "products", label: "Products Registry", icon: Package, badge: 0 },
    { id: "reports", label: "Reports & Exports", icon: Download, badge: 0 },
  ];

  return (
    <div className="clay-dashboard flex h-screen w-screen bg-[#F4F1EA] text-[#1C1E23] font-sans relative overflow-hidden select-none">
      <Toaster position="top-right" theme="light" />
      
      {/* Background subtle pastel ambient bubbles */}
      <div className="absolute top-[-250px] left-[-250px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(215,200,250,0.35)_0%,rgba(244,241,234,0)_75%)] rounded-full blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-250px] right-[-250px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(210,240,225,0.4)_0%,rgba(244,241,234,0)_75%)] rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Mobile Drawer Navigation (Slide-over) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Slide-over menu panel */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              className="relative w-72 max-w-[85vw] bg-[#FAF8F5] h-full shadow-2xl flex flex-col justify-between z-10 overflow-hidden"
            >
              <div className="flex flex-col pt-5 flex-1 overflow-hidden">
                {/* Brand Logo & Close */}
                <div className="px-5 mb-4 flex items-center justify-between gap-3">
                  <div className="relative w-32 h-8 select-none">
                    <Image
                      src="/images/logo-light-v2.png"
                      alt="CustomWorks Logo"
                      fill
                      priority
                      className="object-contain object-left"
                    />
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-neutral-200/60 text-[#5A606E] transition-colors cursor-pointer"
                    aria-label="Close navigation"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Active Operator Details */}
                <div className="px-4 mb-4">
                  <div className="clay-card p-2.5 flex items-center gap-3 bg-[#FAF8F5] rounded-2xl">
                    <div className="relative">
                      <div className="h-9 w-9 rounded-2xl clay-card-lavender text-[#533BE6] font-extrabold flex items-center justify-center text-sm overflow-hidden shrink-0 shadow-sm">
                        {operatorProfilePic ? (
                          <img
                            src={operatorProfilePic}
                            alt={operatorName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          operatorName.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#FAF8F5]"></div>
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-[#1C1E23] leading-tight truncate">{operatorName}</p>
                      <p className="text-[9px] text-[#6355EE] font-bold uppercase tracking-wider mt-0.5 font-mono truncate">
                        {operatorRole ? operatorRole.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Operator"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Scrollable Navigation Items */}
                <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
                  {navigationTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-left transition-all duration-200 group relative cursor-pointer ${
                          isActive
                            ? "clay-btn-inset-active text-[#533BE6]"
                            : "text-[#5A606E] hover:text-[#1C1E23] hover:bg-white/80"
                        }`}
                      >
                        <div className="flex items-center gap-3 z-10">
                          <Icon
                            className={`w-4 h-4 transition-colors ${
                              isActive ? "text-[#533BE6]" : "text-[#767C8C] group-hover:text-[#1C1E23]"
                            }`}
                          />
                          <span className="text-xs font-bold tracking-wide">{tab.label}</span>
                        </div>
                        {tab.badge > 0 && (
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full z-10 font-mono ${
                              tab.highlight
                                ? "clay-badge-rose animate-pulse"
                                : "clay-badge-slate"
                            }`}
                          >
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Sidebar Terminate Session Panel */}
              <div className="p-4 border-t border-[#E8E4DC] space-y-2 bg-[#FAF8F5]">
                <button
                  onClick={() => {
                    setShowChangePassword(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full clay-btn-secondary text-[10px] font-bold uppercase tracking-wider py-2 px-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono"
                >
                  <Lock className="w-3.5 h-3.5 text-[#767C8C]" />
                  <span>Change Password</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full clay-btn-secondary text-[10px] font-bold uppercase tracking-wider py-2 px-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono hover:text-rose-600"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar Navigation Panel */}
      <aside className="hidden lg:flex w-72 bg-[#FAF8F5] border-r border-[#E8E4DC] shadow-[6px_0_24px_rgba(70,60,50,0.04),inset_-2px_0_4px_rgba(255,255,255,0.9)] flex-col justify-between shrink-0 select-none relative z-20 overflow-hidden">
        <div className="flex flex-col pt-6 flex-1 overflow-hidden">
          {/* Brand Logo */}
          <div className="px-6 mb-6 flex items-center justify-between gap-3">
            <div className="relative w-36 h-10 select-none">
              <Image
                src="/images/logo-light-v2.png"
                alt="CustomWorks Logo"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
            <span className="clay-badge-lavender text-[10px] font-black uppercase tracking-wider px-2.5 py-1 font-mono">
              COMMAND
            </span>
          </div>

          {/* Active Operator Details */}
          <div className="px-4 mb-6">
            <div className="clay-card p-3 flex items-center gap-3 bg-[#FAF8F5] rounded-2xl">
              <div className="relative">
                <div className="h-10 w-10 rounded-2xl clay-card-lavender text-[#533BE6] font-extrabold flex items-center justify-center text-sm overflow-hidden shrink-0 shadow-sm">
                  {operatorProfilePic ? (
                    <img
                      src={operatorProfilePic}
                      alt={operatorName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    operatorName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-[#FAF8F5]"></div>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-[#1C1E23] leading-tight truncate">{operatorName}</p>
                <p className="text-[10px] text-[#6355EE] font-bold uppercase tracking-wider mt-0.5 font-mono truncate">
                  {operatorRole ? operatorRole.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Operator"}
                </p>
              </div>
            </div>
          </div>

          {/* Scrollable Navigation Items */}
          <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
            {navigationTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-left transition-all duration-200 group relative cursor-pointer ${
                    isActive
                      ? "clay-btn-inset-active text-[#533BE6]"
                      : "text-[#5A606E] hover:text-[#1C1E23] hover:bg-white/80 hover:shadow-[0_2px_8px_rgba(70,60,50,0.04),inset_1px_1px_2px_rgba(255,255,255,0.95)]"
                  }`}
                >
                  <div className="flex items-center gap-3 z-10">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? "text-[#533BE6]" : "text-[#767C8C] group-hover:text-[#1C1E23]"
                      }`}
                    />
                    <span className="text-xs font-bold tracking-wide">{tab.label}</span>
                  </div>
                  {tab.badge > 0 && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full z-10 font-mono ${
                        tab.highlight
                          ? "clay-badge-rose animate-pulse"
                          : "clay-badge-slate"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Terminate Session Panel */}
        <div className="p-4 border-t border-[#E8E4DC] space-y-2 bg-[#FAF8F5]">
          <button
            onClick={() => setShowChangePassword(true)}
            className="w-full clay-btn-secondary text-[10px] font-bold uppercase tracking-wider py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono"
          >
            <Lock className="w-3.5 h-3.5 text-[#767C8C]" />
            <span>Change Password</span>
          </button>
          <button
            onClick={handleSignOut}
            className="w-full clay-btn-secondary text-[10px] font-bold uppercase tracking-wider py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono hover:text-rose-600"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10 bg-[#F4F1EA] min-w-0">
        {/* Header Console Topbar */}
        <header className="h-16 lg:h-20 border-b border-[#E8E4DC] px-4 sm:px-6 lg:px-8 flex items-center justify-between bg-[#FAF8F5]/90 backdrop-blur-md shrink-0 z-30 shadow-[0_4px_16px_rgba(70,60,50,0.03),inset_0_1px_2px_rgba(255,255,255,0.95)]">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl clay-btn-secondary flex items-center justify-center text-[#1C1E23] cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5 text-[#1C1E23]" />
            </button>
            <h2 className="text-base sm:text-xl font-extrabold tracking-tight text-[#1C1E23] capitalize truncate">
              {activeTab === "overview" ? "System Overview" : activeTab.replace(/_/g, " ")}
            </h2>
            <div className="hidden md:block h-4 w-px bg-[#DCD7CD] shrink-0"></div>
            <div className="hidden md:flex items-center gap-2 text-xs text-[#686E7D] font-semibold shrink-0">
              <Calendar className="w-3.5 h-3.5 text-[#8A8F9E]" />
              <span>
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              onClick={() => fetchData()}
              disabled={loading}
              className="h-9 w-9 sm:h-10 sm:w-10 clay-btn-secondary rounded-xl flex items-center justify-center transition-all group disabled:opacity-50 cursor-pointer"
              title="Sync Ledger"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#533BE6] transition-transform duration-500 ${
                  loading ? "animate-spin" : "group-hover:rotate-180"
                }`}
              />
            </button>
            <div className="h-5 sm:h-6 w-px bg-[#DCD7CD]"></div>
            <span className="clay-badge-emerald px-2.5 sm:px-3 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ONLINE
            </span>
          </div>
        </header>

        {/* Tab panels switch board */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 relative custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="min-h-full"
            >
              {/* Tab: Overview */}
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Summary Metric Counters */}
                  <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-6">
                    {[
                      {
                        title: "Revenue Ledger",
                        value: formatINR(analytics.summary?.totalRevenue || 0),
                        desc: `Today: ${formatINR(analytics.summary?.revenueToday || 0)}`,
                        subdesc: `Month: ${formatINR(analytics.summary?.revenueThisMonth || 0)}`,
                        icon: CreditCard,
                        color: "text-indigo-400",
                        badge: "glow-badge-indigo",
                        onClick: () => setActiveTab("analytics")
                      },
                      {
                        title: "Orders Logged",
                        value: analytics.summary?.totalOrders || 0,
                        desc: `AOV: ${formatINR(analytics.summary?.averageOrderValue || 0)}`,
                        subdesc: "Total orders received since launch",
                        icon: ShoppingBag,
                        color: "text-blue-400",
                        badge: "glow-badge-blue",
                        onClick: () => setActiveTab("orders")
                      },
                      {
                        title: "Orders Today",
                        value: analytics.summary?.ordersToday || 0,
                        desc: "Received on current day",
                        subdesc: `Month: ${analytics.summary?.ordersThisMonth || 0} orders`,
                        icon: Clock,
                        color: "text-amber-400",
                        badge: "glow-badge-amber",
                        onClick: () => setActiveTab("orders")
                      },
                      {
                        title: "Fulfillment Load",
                        value: analytics.summary?.fulfillmentLoad || 0,
                        desc: "Active processing queue",
                        subdesc: `${analytics.summary?.operations?.inProduction || 0} in production`,
                        icon: Sliders,
                        color: "text-emerald-400",
                        badge: "glow-badge-emerald",
                        onClick: () => setActiveTab("printing")
                      },
                      {
                        title: "Customer Cohort",
                        value: `${Math.round(analytics.summary?.repeatPurchasePercentage || 0)}%`,
                        desc: `Repeat purchase rate`,
                        subdesc: `${analytics.summary?.returningCustomers || 0} loyal returning`,
                        icon: Users,
                        color: "text-cyan-400",
                        badge: "glow-badge-cyan",
                        onClick: () => setActiveTab("customers")
                      },
                    ].map((metric: any, i) => {
                      const Icon = metric.icon;
                      return (
                        <div
                          key={i}
                          onClick={metric.onClick}
                          className={`glass-card glass-card-hover rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between ${metric.onClick ? "cursor-pointer select-none" : ""}`}
                        >
                          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"></div>
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold mb-1 font-mono">
                                {metric.title}
                              </p>
                              <h3 className="text-xl font-black text-white tracking-tight">{metric.value}</h3>
                            </div>
                            <div className={`h-8 w-8 rounded-lg border border-white/5 flex items-center justify-center ${metric.badge}`}>
                              <Icon className={`w-3.5 h-3.5 ${metric.color}`} />
                            </div>
                          </div>
                          <div className="text-[9px] font-mono text-gray-400 border-t border-white/5 pt-2 mt-1 space-y-0.5">
                            <span className="block font-semibold">{metric.desc}</span>
                            <span className="block text-gray-500">{metric.subdesc}</span>
                          </div>
                          {metric.alert && (
                            <div className="absolute bottom-3 right-3 text-[8px] font-bold uppercase tracking-wider text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 animate-pulse font-mono">
                              Attention
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Fulfillment Funnel Pipeline */}
                  <div className="glass-panel rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h4 className="text-sm font-bold text-white">Fulfillment Funnel Pipeline</h4>
                        <p className="text-[10px] text-gray-400 font-medium">
                          Active load tracker across order fulfillment lifecycle
                        </p>
                      </div>
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold uppercase px-2 py-0.5 rounded tracking-wider font-mono">
                        Real-time load
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
                      {[
                        {
                          step: "Invoicing",
                          count: analytics.summary?.operations?.invoicing || 0,
                          desc: "Awaiting invoice upload",
                          color: "from-purple-500/20 to-purple-500/5",
                          textColor: "text-purple-400",
                          borderColor: "border-purple-500/20"
                        },
                        {
                          step: "Design Review",
                          count: analytics.summary?.operations?.designReview || 0,
                          desc: "Awaiting client design audit",
                          color: "from-amber-500/20 to-amber-500/5",
                          textColor: "text-amber-400",
                          borderColor: "border-amber-500/20"
                        },
                        {
                          step: "Awaiting Print",
                          count: analytics.summary?.operations?.awaitingPrint || 0,
                          desc: "Approved & prepared layouts",
                          color: "from-blue-500/20 to-blue-500/5",
                          textColor: "text-blue-400",
                          borderColor: "border-blue-500/20"
                        },
                        {
                          step: "In Production",
                          count: analytics.summary?.operations?.inProduction || 0,
                          desc: "Active machine fabrication",
                          color: "from-indigo-500/20 to-indigo-500/5",
                          textColor: "text-indigo-400",
                          borderColor: "border-indigo-500/20"
                        },
                        {
                          step: "Dispatched",
                          count: analytics.summary?.operations?.dispatched || 0,
                          desc: "Shipped & fulfilled orders",
                          color: "from-emerald-500/20 to-emerald-500/5",
                          textColor: "text-emerald-400",
                          borderColor: "border-emerald-500/20"
                        }
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className={`bg-gradient-to-br ${item.color} border ${item.borderColor} p-4 rounded-xl relative flex flex-col justify-between`}
                        >
                          <div>
                            <span className="text-[10px] font-mono text-gray-400 font-bold block mb-1">
                              STAGE 0{idx + 1}
                            </span>
                            <h5 className="text-xs font-bold text-white">{item.step}</h5>
                            <p className="text-[9px] text-gray-500 mt-1 font-mono">{item.desc}</p>
                          </div>
                          <div className="flex items-baseline justify-between mt-4">
                            <span className="text-[10px] text-gray-400 font-bold uppercase font-mono">Load:</span>
                            <span className={`text-2xl font-black ${item.textColor} font-mono`}>{item.count}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weekly Graph */}
                  <div className="grid grid-cols-1 gap-6">
                    {/* Graph Column */}
                    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-[360px]">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-white">Revenue Collections Trend</h4>
                          <p className="text-[10px] text-gray-400 font-medium">
                            Weekly ledger statement progress curve
                          </p>
                        </div>
                        <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-bold uppercase px-2 py-0.5 rounded tracking-wider font-mono">
                          Gross INR
                        </span>
                      </div>
                      <div className="flex-1 relative">
                        <canvas ref={overviewChartRef} id="revenueChart"></canvas>
                      </div>
                    </div>
                  </div>

                  {/* Products colors matrix + bestsellers */}
                  <div className="grid grid-cols-1 gap-6">
                    {/* Bestsellers table */}
                    <div className="glass-panel rounded-2xl p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-white">Registry Bestsellers</h4>
                          <p className="text-[10px] text-gray-400 font-medium">
                            Raw products in high customization demand
                          </p>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider font-mono bg-white/[0.01]">
                              <th className="py-2.5 px-3">Base Product</th>
                              <th className="py-2.5 px-3">Orders count</th>
                              <th className="py-2.5 px-3">Custom items</th>
                              <th className="py-2.5 px-3 text-right">Yield Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-xs font-semibold">
                            {analytics.bestsellers?.map((b, idx) => (
                              <tr key={idx} className="hover:bg-white/[0.01] transition-colors">
                                <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                                  <Package className="w-3.5 h-3.5 text-indigo-400" />
                                  <span>{b.product}</span>
                                </td>
                                <td className="py-3 px-3 text-gray-300 font-mono text-[11px]">{b.orders} orders</td>
                                <td className="py-3 px-3 text-gray-400">{b.quantity} pcs</td>
                                <td className="py-3 px-3 text-white font-black text-right font-mono">
                                  {formatINR(b.revenue)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Commerce & Tax Configuration */}
              {activeTab === "store_config" && (
                <div className="space-y-6">
                  {/* Header Toolbar */}
                  <div className="clay-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 rounded-xl bg-[#473BBA]/10 text-[#473BBA] flex items-center justify-center">
                          <Settings className="w-4 h-4" />
                        </div>
                        <h4 className="text-base font-extrabold text-[#1C1E23] tracking-tight">Commerce &amp; Tax Configuration</h4>
                        <span className="clay-badge-mint text-[10px] font-bold uppercase font-mono px-2 py-0.5">
                          Live Storefront Engine
                        </span>
                      </div>
                      <p className="text-xs text-[#595F6E] font-medium">
                        Manage catalog categories, product GST %, shopping cart tax breakdown, shipping methods, and coupon discounts.
                      </p>
                    </div>

                    {/* Sub-tab Navigation */}
                    <div className="flex items-center gap-1.5 p-1 bg-[#FAF8F5] border border-[#E8E4DC] rounded-2xl flex-wrap">
                      {[
                        { id: "categories", label: `Categories (${categoriesList.length})`, icon: Tag },
                        { id: "tax", label: "Tax Rules & State GST", icon: ShieldCheck },
                        { id: "shipping", label: `Shipping (${shippingMethodsList.length})`, icon: Truck },
                        { id: "coupons", label: `Coupons (${couponsList.length})`, icon: Sparkles },
                      ].map((st) => {
                        const Icon = st.icon;
                        const isSubActive = storeConfigSubTab === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setStoreConfigSubTab(st.id as any)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              isSubActive
                                ? "clay-btn-inset-active text-[#473BBA] shadow-inner font-extrabold"
                                : "text-[#595F6E] hover:text-[#1C1E23] hover:bg-white/60"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{st.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SUB-TAB 1: CATEGORIES MANAGER */}
                  {storeConfigSubTab === "categories" && (
                    <div className="space-y-6">
                      {/* Top Action Card */}
                      <div className="clay-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                        <div>
                          <h5 className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                            Product Categories Directory
                          </h5>
                          <p className="text-[11px] text-[#595F6E] font-sans">
                            Categories configured here appear in product filters, navigation menus, and product creation forms.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowAddCategoryModal(!showAddCategoryModal)}
                          className="clay-btn-primary px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm self-start sm:self-auto"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{showAddCategoryModal ? "Close Form" : "Add New Category"}</span>
                        </button>
                      </div>

                      {/* Inline Add Category Form */}
                      {showAddCategoryModal && (
                        <div className="clay-card p-5 bg-[#FAF8F5] border border-[#473BBA]/30 rounded-2xl space-y-4">
                          <h6 className="text-xs font-black text-[#1C1E23] font-mono uppercase">Create New Product Category</h6>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Category Name *
                              </label>
                              <input
                                type="text"
                                value={newCatName}
                                onChange={(e) => {
                                  setNewCatName(e.target.value);
                                  if (!newCatSlug) {
                                    setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                                  }
                                }}
                                placeholder="e.g. Drinkware & Bottles"
                                className="w-full clay-input px-3.5 py-2 text-xs font-bold text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Category Slug / Identifier
                              </label>
                              <input
                                type="text"
                                value={newCatSlug}
                                onChange={(e) => setNewCatSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                                placeholder="e.g. drinkware-bottles"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Tagline / Short Description
                              </label>
                              <input
                                type="text"
                                value={newCatDesc}
                                onChange={(e) => setNewCatDesc(e.target.value)}
                                placeholder="e.g. Stainless steel flasks & ceramic mugs"
                                className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23]"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowAddCategoryModal(false)}
                              className="px-3 py-1.5 rounded-xl border border-[#D5D0C7] text-xs font-mono font-bold text-[#595F6E] hover:bg-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleAddCategory}
                              disabled={storeConfigSaving || !newCatName.trim()}
                              className="clay-btn-primary px-4 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                            >
                              {storeConfigSaving ? "Saving..." : "Save & Publish Category"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Categories Table / Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categoriesList.map((cat) => {
                          const matchingCount = products.filter(p => p.category?.toLowerCase() === cat.name.toLowerCase()).length;
                          return (
                            <div
                              key={cat.id}
                              className={`clay-card p-4 space-y-3 bg-white border rounded-2xl transition-all ${
                                cat.active ? "border-[#E8E4DC]" : "border-gray-200 opacity-60"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="text-[10px] font-mono text-[#7A7E89] block truncate">
                                    /{cat.slug || cat.id}
                                  </span>
                                  <h6 className="text-sm font-black text-[#1C1E23] truncate">
                                    {cat.name}
                                  </h6>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleToggleCategory(cat.id)}
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold cursor-pointer border ${
                                    cat.active
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : "bg-gray-100 text-gray-500 border-gray-200"
                                  }`}
                                  title="Toggle visibility"
                                >
                                  {cat.active ? "ACTIVE" : "HIDDEN"}
                                </button>
                              </div>

                              {cat.description && (
                                <p className="text-[11px] text-[#595F6E] line-clamp-2 font-sans">
                                  {cat.description}
                                </p>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-[#E8E4DC] text-[10px] font-mono">
                                <span className="text-[#7A7E89]">
                                  {matchingCount} products assigned
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer"
                                  title="Remove category"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 2: TAX & GST CONFIGURATION */}
                  {storeConfigSubTab === "tax" && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-7 space-y-5">
                        <div className="clay-card p-6 bg-white space-y-4">
                          <div>
                            <h5 className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                              Tax Rules &amp; State GST Compliance
                            </h5>
                            <p className="text-[11px] text-[#595F6E] font-sans">
                              Tax is determined per-product variant (e.g. 0%, 5%, 12%, 18%, 28%) in the Product Editor. Configure your business State of Origin and fallback rules below.
                            </p>
                          </div>

                          <div className="space-y-4 pt-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                  Default Fallback GST Rate (%) *
                                </label>
                                <select
                                  value={taxConfigState.defaultGstPct}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, defaultGstPct: parseFloat(e.target.value) || 18 })}
                                  className="w-full clay-input px-3.5 py-2 text-xs font-mono font-bold text-[#1C1E23] cursor-pointer"
                                >
                                  <option value="18">18% (Standard Printing &amp; Merchandise)</option>
                                  <option value="12">12% (Standard Apparel &amp; Uniforms)</option>
                                  <option value="5">5% (Essential Paper / Books)</option>
                                  <option value="0">0% (GST Exempt / Nil Rate)</option>
                                  <option value="28">28% (Luxury Goods)</option>
                                </select>
                                <p className="text-[9px] text-[#7A7E89] mt-1 font-sans">
                                  Applies only when a specific product does not specify its own individual GST %.
                                </p>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                  Origin State (Intra-State Anchor) *
                                </label>
                                <input
                                  type="text"
                                  value={taxConfigState.originState}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, originState: e.target.value })}
                                  placeholder="Karnataka"
                                  className="w-full clay-input px-3.5 py-2 text-xs font-bold text-[#1C1E23]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-[#FAF8F5] border border-[#E8E4DC] rounded-xl">
                              <div>
                                <label className="block text-[9px] font-bold uppercase text-[#7A7E89] font-mono mb-1">
                                  Intra-State CGST %
                                </label>
                                <input
                                  type="number"
                                  step="0.5"
                                  value={taxConfigState.intraStateCgstPct}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, intraStateCgstPct: parseFloat(e.target.value) || 0 })}
                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-bold uppercase text-[#7A7E89] font-mono mb-1">
                                  Intra-State SGST %
                                </label>
                                <input
                                  type="number"
                                  step="0.5"
                                  value={taxConfigState.intraStateSgstPct}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, intraStateSgstPct: parseFloat(e.target.value) || 0 })}
                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-[9px] font-bold uppercase text-[#7A7E89] font-mono mb-1">
                                  Inter-State IGST %
                                </label>
                                <input
                                  type="number"
                                  step="0.5"
                                  value={taxConfigState.interStateIgstPct}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, interStateIgstPct: parseFloat(e.target.value) || 0 })}
                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold"
                                />
                              </div>
                            </div>

                            <div className="space-y-3 pt-2">
                              <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={taxConfigState.showTaxBreakdown}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, showTaxBreakdown: e.target.checked })}
                                  className="w-4 h-4 rounded text-[#473BBA] accent-[#473BBA] cursor-pointer"
                                />
                                <span className="text-xs font-bold text-[#1C1E23]">
                                  Show transparent itemized CGST + SGST tax breakdown in shopping cart &amp; checkout
                                </span>
                              </label>

                              <label className="flex items-center gap-2.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={taxConfigState.pricesIncludeGst}
                                  onChange={(e) => setTaxConfigState({ ...taxConfigState, pricesIncludeGst: e.target.checked })}
                                  className="w-4 h-4 rounded text-[#473BBA] accent-[#473BBA] cursor-pointer"
                                />
                                <span className="text-xs font-bold text-[#1C1E23]">
                                  Display catalog prices as Inclusive of GST on storefront buy box
                                </span>
                              </label>
                            </div>

                            <div className="pt-3">
                              <button
                                type="button"
                                onClick={handleSaveTaxConfig}
                                disabled={storeConfigSaving}
                                className="clay-btn-primary px-5 py-2.5 rounded-xl text-xs font-mono font-bold cursor-pointer disabled:opacity-50 flex items-center gap-2 shadow-sm"
                              >
                                <Save className="w-4 h-4" />
                                <span>{storeConfigSaving ? "Saving..." : "Save Tax & GST Configuration"}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Pane: Live Cart Tax Breakdown Preview */}
                      <div className="lg:col-span-5 space-y-4">
                        <div className="clay-card p-5 bg-[#FAF8F5] border border-[#E8E4DC] rounded-2xl space-y-3">
                          <span className="text-[10px] font-bold uppercase font-mono text-[#7A7E89] block">
                            Live Storefront Cart Tax Breakdown Preview
                          </span>
                          <div className="p-4 bg-white rounded-xl border border-[#E8E4DC] space-y-2.5 text-xs font-mono">
                            <div className="flex justify-between text-[#595F6E]">
                              <span>Simulated Base Subtotal</span>
                              <span className="font-bold text-[#1C1E23]">₹1,694.92</span>
                            </div>
                            <div className="p-2.5 bg-[#FAF8F5] rounded-lg border border-[#E8E4DC] space-y-1 text-[11px]">
                              <div className="flex justify-between text-[#7A7E89]">
                                <span>CGST ({taxConfigState.intraStateCgstPct}%)</span>
                                <span>₹152.54</span>
                              </div>
                              <div className="flex justify-between text-[#7A7E89]">
                                <span>SGST ({taxConfigState.intraStateSgstPct}%)</span>
                                <span>₹152.54</span>
                              </div>
                              <div className="flex justify-between text-[#1C1E23] font-bold border-t border-[#E8E4DC] pt-1">
                                <span>Total GST ({taxConfigState.defaultGstPct}%)</span>
                                <span>₹305.08</span>
                              </div>
                            </div>
                            <div className="flex justify-between text-[#595F6E]">
                              <span>Shipping (Express / Free)</span>
                              <span className="text-emerald-700 font-bold">FREE</span>
                            </div>
                            <div className="flex justify-between font-black text-sm text-[#1C1E23] border-t border-[#E8E4DC] pt-2">
                              <span>Total Payable</span>
                              <span>₹2,000.00</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-[#7A7E89] leading-relaxed">
                            Clients in {taxConfigState.originState || "Karnataka"} will see itemized CGST + SGST, while out-of-state orders automatically calculate IGST.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 3: SHIPPING OPTIONS EDITOR */}
                  {storeConfigSubTab === "shipping" && (
                    <div className="space-y-6">
                      <div className="clay-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                        <div>
                          <h5 className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                            Shipping Methods &amp; Delivery Rates
                          </h5>
                          <p className="text-[11px] text-[#595F6E] font-sans">
                            Configure standard, express, and local courier options shown in the customer shopping cart.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowAddShippingModal(!showAddShippingModal)}
                          className="clay-btn-primary px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm self-start sm:self-auto"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{showAddShippingModal ? "Close Form" : "Add Shipping Method"}</span>
                        </button>
                      </div>

                      {/* Inline Add Shipping Form */}
                      {showAddShippingModal && (
                        <div className="clay-card p-5 bg-[#FAF8F5] border border-[#473BBA]/30 rounded-2xl space-y-4">
                          <h6 className="text-xs font-black text-[#1C1E23] font-mono uppercase">Add New Shipping Method</h6>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Method Name *
                              </label>
                              <input
                                type="text"
                                value={newShipName}
                                onChange={(e) => setNewShipName(e.target.value)}
                                placeholder="e.g. Priority Air Express"
                                className="w-full clay-input px-3.5 py-2 text-xs font-bold text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Delivery Rate (₹) *
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={newShipPrice}
                                onChange={(e) => setNewShipPrice(e.target.value)}
                                placeholder="150"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Free Above Order Value (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={newShipFreeAbove}
                                onChange={(e) => setNewShipFreeAbove(e.target.value)}
                                placeholder="5000"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Estimated Timeline
                              </label>
                              <input
                                type="text"
                                value={newShipDays}
                                onChange={(e) => setNewShipDays(e.target.value)}
                                placeholder="e.g. 1-2 Business Days"
                                className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23]"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowAddShippingModal(false)}
                              className="px-3 py-1.5 rounded-xl border border-[#D5D0C7] text-xs font-mono font-bold text-[#595F6E] hover:bg-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleAddShippingMethod}
                              disabled={storeConfigSaving || !newShipName.trim()}
                              className="clay-btn-primary px-4 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                            >
                              {storeConfigSaving ? "Saving..." : "Save Shipping Method"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Shipping Cards List */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {shippingMethodsList.map((method) => (
                          <div
                            key={method.id}
                            className={`clay-card p-5 space-y-3 bg-white border rounded-2xl transition-all ${
                              method.active ? "border-[#E8E4DC]" : "border-gray-200 opacity-60"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="text-[10px] font-mono text-[#7A7E89] block">
                                  ID: {method.id}
                                </span>
                                <h6 className="text-sm font-black text-[#1C1E23] truncate">
                                  {method.name}
                                </h6>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleShippingMethod(method.id)}
                                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold cursor-pointer border ${
                                  method.active
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-gray-100 text-gray-500 border-gray-200"
                                }`}
                              >
                                {method.active ? "ENABLED" : "DISABLED"}
                              </button>
                            </div>

                            <div className="space-y-1 text-xs font-mono">
                              <div className="flex justify-between text-[#595F6E]">
                                <span>Standard Rate:</span>
                                <span className="font-bold text-[#1C1E23]">₹{method.price}</span>
                              </div>
                              <div className="flex justify-between text-[#595F6E]">
                                <span>Free Above:</span>
                                <span className="font-bold text-[#1C1E23]">
                                  {method.freeAbove ? `₹${method.freeAbove}` : "Never Free"}
                                </span>
                              </div>
                              <div className="flex justify-between text-[#595F6E]">
                                <span>Timeline:</span>
                                <span className="text-[#1C1E23]">{method.estimatedDays || "3-5 Days"}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-end pt-2 border-t border-[#E8E4DC]">
                              <button
                                type="button"
                                onClick={() => handleDeleteShippingMethod(method.id)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer"
                                title="Remove shipping option"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 4: COUPONS & DISCOUNTS EDITOR */}
                  {storeConfigSubTab === "coupons" && (
                    <div className="space-y-6">
                      <div className="clay-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                        <div>
                          <h5 className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                            Discount Coupons &amp; Promotional Codes
                          </h5>
                          <p className="text-[11px] text-[#595F6E] font-sans">
                            Create discount coupons that customers can apply in the shopping cart and checkout.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowAddCouponModal(!showAddCouponModal)}
                          className="clay-btn-primary px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm self-start sm:self-auto"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{showAddCouponModal ? "Close Form" : "Create Coupon Code"}</span>
                        </button>
                      </div>

                      {/* Inline Add Coupon Form */}
                      {showAddCouponModal && (
                        <div className="clay-card p-5 bg-[#FAF8F5] border border-[#473BBA]/30 rounded-2xl space-y-4">
                          <h6 className="text-xs font-black text-[#1C1E23] font-mono uppercase">Create Promotional Coupon</h6>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Coupon Code *
                              </label>
                              <input
                                type="text"
                                value={newCouponCode}
                                onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                                placeholder="e.g. SAVE20"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono font-bold uppercase text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Discount Type *
                              </label>
                              <select
                                value={newCouponType}
                                onChange={(e) => setNewCouponType(e.target.value as any)}
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono font-bold text-[#1C1E23] cursor-pointer"
                              >
                                <option value="percentage">Percentage (%) Discount</option>
                                <option value="flat">Flat Cash (₹) Discount</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Discount Value *
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={newCouponValue}
                                onChange={(e) => setNewCouponValue(e.target.value)}
                                placeholder="10"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono font-bold text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Minimum Order Value (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={newCouponMinOrder}
                                onChange={(e) => setNewCouponMinOrder(e.target.value)}
                                placeholder="500"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Maximum Discount Cap (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={newCouponMaxDiscount}
                                onChange={(e) => setNewCouponMaxDiscount(e.target.value)}
                                placeholder="1000"
                                className="w-full clay-input px-3.5 py-2 text-xs font-mono text-[#1C1E23]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] font-mono mb-1">
                                Internal Description / Note
                              </label>
                              <input
                                type="text"
                                value={newCouponDesc}
                                onChange={(e) => setNewCouponDesc(e.target.value)}
                                placeholder="e.g. Promotional offer"
                                className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23]"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowAddCouponModal(false)}
                              className="px-3 py-1.5 rounded-xl border border-[#D5D0C7] text-xs font-mono font-bold text-[#595F6E] hover:bg-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleAddCoupon}
                              disabled={storeConfigSaving || !newCouponCode.trim()}
                              className="clay-btn-primary px-4 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                            >
                              {storeConfigSaving ? "Saving..." : "Create & Publish Coupon"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Coupons List Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {couponsList.map((coupon) => (
                          <div
                            key={coupon.id}
                            className={`clay-card p-5 space-y-3 bg-white border rounded-2xl transition-all ${
                              coupon.active ? "border-[#E8E4DC]" : "border-gray-200 opacity-60"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="px-2.5 py-1 rounded-lg bg-[#473BBA]/10 text-[#473BBA] font-mono font-black text-xs tracking-wider inline-block">
                                  {coupon.code}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleToggleCoupon(coupon.id)}
                                className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-extrabold cursor-pointer border ${
                                  coupon.active
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-gray-100 text-gray-500 border-gray-200"
                                }`}
                              >
                                {coupon.active ? "ACTIVE" : "PAUSED"}
                              </button>
                            </div>

                            <p className="text-xs font-semibold text-[#1C1E23]">
                              {coupon.description}
                            </p>

                            <div className="space-y-1 text-xs font-mono bg-[#FAF8F5] p-2.5 rounded-xl border border-[#E8E4DC]">
                              <div className="flex justify-between text-[#595F6E]">
                                <span>Discount:</span>
                                <span className="font-bold text-[#1C1E23]">
                                  {coupon.discountType === "percentage" ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} FLAT`}
                                </span>
                              </div>
                              <div className="flex justify-between text-[#595F6E]">
                                <span>Min Order:</span>
                                <span className="text-[#1C1E23]">₹{coupon.minOrder || 0}</span>
                              </div>
                              {coupon.maxDiscount ? (
                                <div className="flex justify-between text-[#595F6E]">
                                  <span>Max Cap:</span>
                                  <span className="text-[#1C1E23]">₹{coupon.maxDiscount}</span>
                                </div>
                              ) : null}
                            </div>

                            <div className="flex items-center justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteCoupon(coupon.id)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer"
                                title="Delete coupon code"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Storefront CMS Hub */}
              {activeTab === "cms" && (
                <div className="space-y-6">
                  {/* CMS Header Toolbar */}
                  <div className="clay-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-extrabold text-[#1C1E23] tracking-tight">Storefront CMS Hub</h4>
                        <span className="clay-badge-lavender text-[10px] font-bold uppercase font-mono px-2 py-0.5">
                          Live Content
                        </span>
                      </div>
                      <p className="text-xs text-[#595F6E] font-medium">
                        {cmsSubTab === "testimonials"
                          ? "Manage dynamic customer reviews, brand logos, testimonial copy, and ratings displayed on the live website"
                          : "Manage direct phone, WhatsApp, email, attached designer credits, and dynamic social media channels"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 w-full md:w-auto">
                      {cmsSubTab === "testimonials" ? (
                        <>
                          <button
                            onClick={() => {
                              setEditingTestimonial(null);
                              setTestimonialForm({
                                id: `test-${Date.now()}`,
                                name: "",
                                role: "",
                                review: "",
                                rating: 5,
                                gender: "neutral",
                                avatarUrl: "/customer list/1.webp",
                                active: true,
                              });
                              setTestimonialModalOpen(true);
                            }}
                            className="clay-btn-primary font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono w-full sm:w-auto"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Testimonial</span>
                          </button>

                          <button
                            onClick={() => handleSaveTestimonialsToStorefront()}
                            disabled={cmsSaving}
                            className="clay-btn-secondary font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono disabled:opacity-60 text-[#473BBA]"
                            title="Publish all testimonial changes directly to live storefront"
                          >
                            <Save className="w-4 h-4" />
                            <span>{cmsSaving ? "Publishing..." : "Publish Live"}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setEditingSocial(null);
                              setSocialForm({
                                id: `soc-${Date.now()}`,
                                platform: "Instagram",
                                url: "",
                                handle: "",
                                active: true,
                              });
                              setSocialModalOpen(true);
                            }}
                            className="clay-btn-primary font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono w-full sm:w-auto"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Social Channel</span>
                          </button>

                          <button
                            onClick={() => handleSaveContactAndSocials()}
                            disabled={cmsSaving}
                            className="clay-btn-secondary font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono disabled:opacity-60 text-[#473BBA]"
                            title="Publish contact details and all social channels directly to live storefront"
                          >
                            <Save className="w-4 h-4" />
                            <span>{cmsSaving ? "Publishing..." : "Save & Publish Live"}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* CMS Sub-Tabs Navigation */}
                  <div className="clay-card p-2 flex items-center gap-2 overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => setCmsSubTab("testimonials")}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                        cmsSubTab === "testimonials"
                          ? "clay-btn-inset-active text-[#473BBA] font-extrabold shadow-inner"
                          : "text-[#595F6E] hover:text-[#1C1E23]"
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Customer Testimonials ({testimonialsList.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCmsSubTab("contact")}
                      className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                        cmsSubTab === "contact"
                          ? "clay-btn-inset-active text-[#473BBA] font-extrabold shadow-inner"
                          : "text-[#595F6E] hover:text-[#1C1E23]"
                      }`}
                    >
                      <Phone className="w-3.5 h-3.5 text-[#473BBA]" />
                      <span>Personal &amp; Contact Details ({linksForm.socials.length} Socials)</span>
                    </button>
                  </div>

                  {/* Sub-Tab: Testimonials Workspace */}
                  {cmsSubTab === "testimonials" && (
                    <div className="space-y-6">
                      {/* Search & Filter Strip */}
                      <div className="clay-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="relative flex-1 w-full">
                          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A7E89]" />
                          <input
                            type="text"
                            value={testimonialSearch}
                            onChange={(e) => setTestimonialSearch(e.target.value)}
                            placeholder="Filter testimonials by customer name, role, company, or quote text..."
                            className="w-full clay-input pl-10 pr-4 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                          />
                          {testimonialSearch && (
                            <button
                              onClick={() => setTestimonialSearch("")}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#595F6E] whitespace-nowrap self-end sm:self-auto">
                          <span>Active on Storefront:</span>
                          <span className="clay-badge-mint text-[10px] font-bold font-mono px-2 py-0.5">
                            {testimonialsList.filter((t) => t.active !== false).length} Live
                          </span>
                        </div>
                      </div>

                      {/* Testimonial Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {testimonialsList
                          .filter((t) => {
                            if (!testimonialSearch) return true;
                            const query = testimonialSearch.toLowerCase();
                            return (
                              t.name.toLowerCase().includes(query) ||
                              t.role.toLowerCase().includes(query) ||
                              t.review.toLowerCase().includes(query)
                            );
                          })
                          .map((t, idx) => {
                            const isActive = t.active !== false;
                            return (
                              <div
                                key={t.id || idx}
                                className={`clay-card p-5 flex flex-col justify-between transition-all duration-300 relative group ${
                                  !isActive ? "opacity-60 bg-[#F2EFE8]" : ""
                                }`}
                              >
                                <div>
                                  {/* Card Top: Stars & Active Pill */}
                                  <div className="flex items-center justify-between gap-2 mb-3">
                                    <div className="flex items-center gap-0.5">
                                      {Array.from({ length: Math.min(5, Math.max(1, t.rating || 5)) }).map((_, s) => (
                                        <Star
                                          key={s}
                                          size={13}
                                          className="fill-amber-400 text-amber-400"
                                        />
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = testimonialsList.map((item) =>
                                          item.id === t.id ? { ...item, active: !isActive } : item
                                        );
                                        handleSaveTestimonialsToStorefront(updated);
                                      }}
                                      className={`text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded-full cursor-pointer transition-colors ${
                                        isActive ? "clay-badge-mint" : "clay-badge-amber"
                                      }`}
                                      title="Click to toggle live storefront visibility"
                                    >
                                      {isActive ? "Active Live" : "Hidden"}
                                    </button>
                                  </div>

                                  {/* Quotation Text */}
                                  <div className="relative mb-4">
                                    <Quote className="w-5 h-5 text-[#473BBA]/20 absolute -top-1 -left-1 pointer-events-none" />
                                    <p className="text-xs text-[#1C1E23] leading-relaxed font-sans pl-4 italic">
                                      &ldquo;{t.review}&rdquo;
                                    </p>
                                  </div>
                                </div>

                                {/* Customer Identity Strip & Logo */}
                                <div>
                                  <div className="flex items-center gap-3 pt-3 border-t border-[#E8E4DC] mb-3">
                                    <div className="w-10 h-10 rounded-2xl bg-white border border-[#E8E4DC] shadow-sm flex items-center justify-center shrink-0 overflow-hidden relative">
                                      {t.avatarUrl ? (
                                        <img
                                          src={t.avatarUrl}
                                          alt={t.name}
                                          className="w-full h-full object-contain p-1"
                                          onError={(e) => {
                                            (e.target as HTMLImageElement).src = "/customer list/1.webp";
                                          }}
                                        />
                                      ) : t.gender === "woman" ? (
                                        <span className="text-sm">👩</span>
                                      ) : (
                                        <span className="text-sm">👨</span>
                                      )}
                                    </div>
                                    <div className="overflow-hidden flex-1">
                                      <p className="text-xs font-bold text-[#1C1E23] truncate leading-tight">
                                        {t.name}
                                      </p>
                                      <p className="text-[10px] text-[#595F6E] font-medium truncate mt-0.5">
                                        {t.role}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex items-center justify-between pt-2 border-t border-[#E8E4DC]">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingTestimonial(t);
                                        setTestimonialForm({
                                          id: t.id,
                                          name: t.name,
                                          role: t.role,
                                          review: t.review,
                                          rating: t.rating || 5,
                                          gender: t.gender || "neutral",
                                          avatarUrl: t.avatarUrl || "/customer list/1.webp",
                                          active: t.active !== false,
                                        });
                                        setTestimonialModalOpen(true);
                                      }}
                                      className="clay-btn-secondary px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono text-[#473BBA] flex items-center gap-1.5"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                      <span>Edit Logo &amp; Text</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm(`Remove testimonial from ${t.name}?`)) {
                                          const updated = testimonialsList.filter((item) => item.id !== t.id);
                                          handleSaveTestimonialsToStorefront(updated);
                                        }
                                      }}
                                      className="text-[#7A7E89] hover:text-rose-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                                      title="Delete testimonial"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Sub-Tab: Personal & Contact Details Workspace */}
                  {cmsSubTab === "contact" && (
                    <div className="space-y-6">
                      {/* Top Action & Status Strip */}
                      <div className="clay-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-[#E8E4DC]/40 border border-[#E8E4DC] flex items-center justify-center text-[#473BBA]">
                            <Phone className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="text-xs font-extrabold text-[#1C1E23] uppercase tracking-wider font-mono">
                              Storefront Contact &amp; Social Engine
                            </h5>
                            <p className="text-[11px] text-[#595F6E] font-medium font-sans">
                              Controls phone, WhatsApp, email, map, footer credits, and dynamic social channels across the live store.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveContactAndSocials()}
                          disabled={cmsSaving}
                          className="clay-btn-primary px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-60 w-full sm:w-auto justify-center"
                        >
                          <Save className="w-4 h-4" />
                          <span>{cmsSaving ? "Saving..." : "Save & Publish Live"}</span>
                        </button>
                      </div>

                      {/* Card 1: Direct Contact Information */}
                      <div className="clay-card p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                              <Phone className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <h5 className="text-xs font-extrabold text-[#1C1E23] uppercase tracking-wider font-mono">
                                Personal &amp; Business Contact Details
                              </h5>
                              <p className="text-[11px] text-[#595F6E] font-sans">
                                Displayed across Contact Us page, Header quick actions, and Storefront Footer.
                              </p>
                            </div>
                          </div>
                          <span className="clay-badge-mint text-[9px] font-bold font-mono px-2 py-0.5">Live Sync</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Phone Number */}
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              Direct Phone Number *
                            </label>
                            <input
                              type="text"
                              value={contactForm.phone}
                              onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                              placeholder="+91 96320 22529"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                            <p className="text-[10px] text-[#7A7E89] font-sans">Visible customer support dial number.</p>
                          </div>

                          {/* WhatsApp Number */}
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              WhatsApp Direct Number *
                            </label>
                            <input
                              type="text"
                              value={contactForm.whatsapp}
                              onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })}
                              placeholder="919632022529"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                            <p className="text-[10px] text-[#7A7E89] font-sans">Digits with country code, e.g. <code>919632022529</code> for click-to-chat links.</p>
                          </div>

                          {/* Official Email */}
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              Official Email Address *
                            </label>
                            <input
                              type="email"
                              value={contactForm.email}
                              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                              placeholder="orders@customworks.in"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                            <p className="text-[10px] text-[#7A7E89] font-sans">Receives inquiry forwards and displays on storefront.</p>
                          </div>

                          {/* Support Note */}
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              Support Handwritten Note
                            </label>
                            <input
                              type="text"
                              value={contactForm.supportNote}
                              onChange={(e) => setContactForm({ ...contactForm, supportNote: e.target.value })}
                              placeholder="(we reply fast 💬)"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                            <p className="text-[10px] text-[#7A7E89] font-sans">Playful note displayed next to WhatsApp in the footer.</p>
                          </div>

                          {/* Office Address */}
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              Studio / Office Address
                            </label>
                            <input
                              type="text"
                              value={contactForm.address}
                              onChange={(e) => setContactForm({ ...contactForm, address: e.target.value })}
                              placeholder="Bangalore, Karnataka, India"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                          </div>

                          {/* Google Maps Directions URL */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                                Google Maps Directions URL
                              </label>
                              {contactForm.mapUrl && (
                                <a
                                  href={contactForm.mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#473BBA] hover:underline flex items-center gap-1 font-mono"
                                >
                                  <span>Test Map</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                            <input
                              type="text"
                              value={contactForm.mapUrl}
                              onChange={(e) => setContactForm({ ...contactForm, mapUrl: e.target.value })}
                              placeholder="https://maps.google.com/..."
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Card 2: Designer & Creator Attribution ("Designed by Arnav Paniya") */}
                      <div className="clay-card p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                              <Sparkles className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <h5 className="text-xs font-extrabold text-[#1C1E23] uppercase tracking-wider font-mono">
                                Designer &amp; Creator Credits (Attached Link)
                              </h5>
                              <p className="text-[11px] text-[#595F6E] font-sans">
                                Powers the &ldquo;Designed by [Name]&rdquo; credit link displayed in the bottom footer copyright row.
                              </p>
                            </div>
                          </div>
                          <span className="clay-badge-lavender text-[9px] font-bold font-mono px-2 py-0.5">Footer Credit</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                              Designer / Creator Name *
                            </label>
                            <input
                              type="text"
                              value={linksForm.designerName}
                              onChange={(e) => setLinksForm({ ...linksForm, designerName: e.target.value })}
                              placeholder="Arnav Paniya"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                                Attached Portfolio / Website Link *
                              </label>
                              {linksForm.designerUrl && (
                                <a
                                  href={linksForm.designerUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#473BBA] hover:underline flex items-center gap-1 font-mono"
                                >
                                  <span>Visit Portfolio</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                            <input
                              type="text"
                              value={linksForm.designerUrl}
                              onChange={(e) => setLinksForm({ ...linksForm, designerUrl: e.target.value })}
                              placeholder="https://arnavpaniya.netlify.app/"
                              className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                            />
                          </div>
                        </div>

                        {/* Live Footer Credit Simulation Preview */}
                        <div className="bg-[#F2EFE8] rounded-xl p-3 border border-[#E8E4DC] flex items-center justify-between text-xs font-sans text-[#595F6E]">
                          <span className="font-mono text-[10px] uppercase font-bold text-[#7A7E89]">Live Footer Preview:</span>
                          <div className="text-right">
                            <span>Designed by </span>
                            <a
                              href={linksForm.designerUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#1C1E23] font-bold underline underline-offset-2 hover:text-[#473BBA]"
                            >
                              {linksForm.designerName || "Arnav Paniya"}
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Card 3: Dynamic Social Media Channels */}
                      <div className="clay-card p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E4DC] pb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600">
                              <Share2 className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <h5 className="text-xs font-extrabold text-[#1C1E23] uppercase tracking-wider font-mono">
                                Social Media Channels ({linksForm.socials.length})
                              </h5>
                              <p className="text-[11px] text-[#595F6E] font-sans">
                                Add any new social media channels dynamically. They render automatically across the storefront footer.
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingSocial(null);
                              setSocialForm({
                                id: `soc-${Date.now()}`,
                                platform: "Instagram",
                                url: "",
                                handle: "",
                                active: true,
                              });
                              setSocialModalOpen(true);
                            }}
                            className="clay-btn-primary px-3.5 py-2 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add New Social Media</span>
                          </button>
                        </div>

                        {/* Social Media Items Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {linksForm.socials.map((soc, idx) => {
                            const isActive = soc.active !== false;
                            return (
                              <div
                                key={soc.id || idx}
                                className={`clay-card p-4 space-y-3 flex flex-col justify-between transition-all ${
                                  !isActive ? "opacity-60 bg-[#F2EFE8]" : ""
                                }`}
                              >
                                <div className="space-y-2">
                                  {/* Top Platform & Active Pill */}
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      <div className="w-7 h-7 rounded-lg bg-white border border-[#E8E4DC] flex items-center justify-center text-[#473BBA] shadow-xs">
                                        <Share2 className="w-3.5 h-3.5" />
                                      </div>
                                      <span className="text-xs font-bold text-[#1C1E23] font-sans">{soc.platform}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedSocials = linksForm.socials.map((s) =>
                                          s.id === soc.id ? { ...s, active: !isActive } : s
                                        );
                                        setLinksForm({ ...linksForm, socials: updatedSocials });
                                      }}
                                      className={`text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded-full cursor-pointer transition-colors ${
                                        isActive ? "clay-badge-mint" : "clay-badge-amber"
                                      }`}
                                      title="Toggle live visibility"
                                    >
                                      {isActive ? "Active" : "Hidden"}
                                    </button>
                                  </div>

                                  {/* Handle / Username */}
                                  {soc.handle && (
                                    <p className="text-[11px] font-mono text-[#595F6E] truncate">
                                      {soc.handle}
                                    </p>
                                  )}

                                  {/* URL */}
                                  <p className="text-[10px] text-[#7A7E89] truncate font-mono">
                                    {soc.url || "No link specified"}
                                  </p>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-between pt-2 border-t border-[#E8E4DC]">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingSocial(soc);
                                        setSocialForm({ ...soc });
                                        setSocialModalOpen(true);
                                      }}
                                      className="clay-btn-secondary px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono text-[#473BBA] flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                      <span>Edit</span>
                                    </button>

                                    {soc.url && (
                                      <a
                                        href={soc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[#595F6E] hover:text-[#1C1E23] p-1 rounded-md"
                                        title="Open destination link"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm(`Remove ${soc.platform} from social channels?`)) {
                                        const updatedSocials = linksForm.socials.filter((s) => s.id !== soc.id);
                                        setLinksForm({ ...linksForm, socials: updatedSocials });
                                      }
                                    }}
                                    className="text-[#7A7E89] hover:text-rose-500 p-1 rounded-md cursor-pointer transition-colors"
                                    title="Delete channel"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {activeTab === "orders" && (
                <div className="space-y-6">
                  {/* Search and filter toolbar */}
                  <div className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Search query field */}
                    <div className="w-full md:w-96 relative">
                      <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        placeholder="Search Client ID, Name, or Email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 font-medium"
                      />
                    </div>

                    {/* Status & payment select widgets */}
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-[9px] font-bold uppercase text-gray-400 tracking-wider font-mono">Filters:</span>
                      </div>

                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="glass-input rounded-xl px-3 py-2 text-[10px] font-bold uppercase text-gray-300 font-mono cursor-pointer"
                      >
                        <option value="all">ALL LEDGER STATUSES</option>
                        <option value="ready_to_ship">READY TO SHIP</option>
                        <option value="dispatched">DISPATCHED</option>
                        <option value="delivered">DELIVERED</option>
                      </select>

                      <select
                        value={paymentFilter}
                        onChange={(e) => setPaymentFilter(e.target.value)}
                        className="glass-input rounded-xl px-3 py-2 text-[10px] font-bold uppercase text-gray-300 font-mono cursor-pointer"
                      >
                        <option value="all">ALL PAYMENTS</option>
                        <option value="paid">PAID</option>
                        <option value="partial">PARTIAL</option>
                        <option value="pending">PENDING</option>
                      </select>
                    </div>
                  </div>

                  {/* Master orders table ledger */}
                  <div className="glass-panel rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                            <th className="py-4 px-6">ID</th>
                            <th className="py-4 px-6">Timestamp</th>
                            <th className="py-4 px-6">Customer Snapshot</th>
                            <th className="py-4 px-6">Amount</th>
                            <th className="py-4 px-6">Billing</th>
                            <th className="py-4 px-6">Fulfillment</th>
                            <th className="py-4 px-6 text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs font-semibold">
                          {(() => {
                            const ledgerOrders = filteredOrders.filter((o) =>
                              ["ready_to_ship", "dispatched", "delivered"].includes(o.status)
                            );

                            if (ledgerOrders.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={7} className="py-12 text-center text-gray-500 italic">
                                    No completed production jobs match query coordinates.
                                  </td>
                                </tr>
                              );
                            }

                            return ledgerOrders.map((o) => {
                              // Status color badges
                              let statusClass = "glow-badge-zinc";
                              let statusLabel: string = o.status;
                              if (o.status === "ready_to_ship") {
                                statusClass = "glow-badge-amber";
                                statusLabel = "Printed / Ready to Ship";
                              } else if (o.status === "dispatched") {
                                statusClass = "glow-badge-indigo";
                                statusLabel = "Dispatched (Shipped)";
                              } else if (o.status === "delivered") {
                                statusClass = "glow-badge-emerald";
                                statusLabel = "Delivered";
                              }

                              // Payment billing state badges
                              let payClass = "glow-badge-zinc";
                              if (o.payment.status === "paid")
                                payClass = "glow-badge-emerald";
                              else if (o.payment.status === "partial")
                                payClass = "glow-badge-amber";
                              else if (o.payment.status === "pending")
                                payClass = "glow-badge-rose";
                              else if (o.payment.status === "cod")
                                payClass = "glow-badge-zinc";

                              const d = new Date(o.date);
                              const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d
                                .getHours()
                                .toString()
                                .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;

                              return (
                                <tr
                                  key={o.id}
                                  className="hover:bg-white/[0.01] border-b border-white/5 transition-colors"
                                >
                                  <td className="py-4 px-6 font-bold font-mono text-gray-200 text-xs">
                                    {o.id}
                                  </td>
                                  <td className="py-4 px-6 text-gray-400 font-mono font-medium">{dStr}</td>
                                  <td className="py-4 px-6">
                                    <div className="flex items-center gap-3">
                                      <div className="h-8 w-8 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-bold flex items-center justify-center text-[10px] overflow-hidden shrink-0">
                                        {o.customerSnapshot.profilePic ? (
                                          <img
                                            src={o.customerSnapshot.profilePic}
                                            alt={o.customerSnapshot.name}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          o.customerSnapshot.name
                                            ? o.customerSnapshot.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                                            : "?"
                                        )}
                                      </div>
                                      <div>
                                        <p className="text-xs font-bold text-white">
                                          {o.customerSnapshot.name}
                                        </p>
                                        <p className="text-[10px] text-gray-500 font-semibold font-mono">
                                          {o.customerSnapshot.email}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-4 px-6 font-bold text-gray-150 font-mono">
                                    {formatINR(o.pricing.totalAmount)}
                                  </td>
                                  <td className="py-4 px-6">
                                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${payClass}`}>
                                      {o.payment.status}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6">
                                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${statusClass}`}>
                                      {statusLabel}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-right">
                                    {o.status === "ready_to_ship" && (
                                      <button
                                        onClick={() => handleAdvanceStatus(o.id, "dispatched")}
                                        className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono mr-2"
                                      >
                                        <Truck className="w-3.5 h-3.5" />
                                        <span>Dispatch</span>
                                      </button>
                                    )}
                                    {o.status === "dispatched" && (
                                      <button
                                        onClick={() => handleAdvanceStatus(o.id, "delivered")}
                                        className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono mr-2"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span>Deliver</span>
                                      </button>
                                    )}
                                    <button
                                      onClick={() => setInspectedOrderId(o.id)}
                                      className="glow-button-secondary text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono"
                                    >
                                      <span>Inspect</span>
                                      <ChevronRight className="w-3 h-3" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Design Approvals */}
              {activeTab === "designs" && (
                <div className="space-y-6">
                  {(() => {
                    const activeDesigns = designs.filter((d) => {
                      const o = orders.find((ord) => ord.id === d.orderId);
                      return o && !["delivered", "cancelled", "returned"].includes(o.status);
                    });

                    if (activeDesigns.length === 0) {
                      return (
                        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                          <Check className="w-10 h-10 text-emerald-400 bg-emerald-500/10 p-2.5 rounded-full border border-emerald-500/20" />
                          <h4 className="text-sm font-bold text-white">All Clear!</h4>
                          <p className="text-xs text-gray-400">
                            No customized layout alignments are currently awaiting design approvals audit.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="designApprovalsGrid">
                        {activeDesigns.map((d, index) => {
                          const parsed = parseCustomOptions(d);
                          const firstUrl = parsed.designFileUrl ? parsed.designFileUrl.split(",")[0].trim() : "";
                          const matchedProd = products.find(p => p.id === d.productId || p.name?.toLowerCase() === d.productName?.toLowerCase());
                          const prodImg = matchedProd?.images ? matchedProd.images.split(",")[0].trim() : "";
                          const mockImage = resolveImageUrl(firstUrl) || resolveImageUrl(prodImg) || "";
                          const hasRevisedDesign = d.designStatus === "change_requested";
                          
                          // Look for revised design URL
                          const revisionEntry = d.artworkReview?.find((r: any) => r.itemId === d.itemId && r.type === "designer_revised");
                          const revisedUrl = revisionEntry?.revisedArtworkUrl || "";

                          return (
                            <div
                              key={index}
                              className="clay-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between border border-[#E8E4DC] bg-white shadow-sm hover:shadow-md transition-all duration-300"
                            >
                              <div className={`absolute top-0 left-0 w-full h-[3px] ${hasRevisedDesign ? 'bg-[#533BE6]' : 'bg-amber-500'}`}></div>

                              <div className="flex flex-col md:flex-row gap-5 mb-5">
                                {/* Layout Canvas preview */}
                                <DesignPreviewBox
                                  size="md"
                                  firstUrl={firstUrl}
                                  prodImg={prodImg}
                                  filename={parsed.designFileUploaded}
                                  productName={d.productName}
                                  onDownload={() => firstUrl && downloadFile(firstUrl, parsed.designFileUploaded)}
                                  resolveImageUrl={resolveImageUrl}
                                />

                                {/* Product Specifications */}
                                <div className="flex-1 space-y-3">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                      <span className="text-[11px] font-mono font-black text-[#533BE6] uppercase tracking-wide">
                                        {d.orderId}
                                      </span>
                                      <span className="text-gray-300">•</span>
                                      <span className={`text-[10px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded-full ${hasRevisedDesign ? 'clay-badge-lavender text-[#533BE6]' : 'clay-badge-amber text-amber-700'}`}>
                                        {hasRevisedDesign ? 'Revision Prepared' : 'Awaiting Review'}
                                      </span>
                                      {parsed.needsDesignHelp && (
                                        <span className="clay-badge-amber text-amber-900 font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase font-mono flex items-center gap-1 border border-amber-300 shadow-3xs">
                                          <HelpCircle size={11} className="text-amber-700" />
                                          <span>Design Help Needed</span>
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="text-base font-extrabold text-[#1C1E23] leading-snug">{d.productName}</h4>
                                    <div className="flex items-center gap-2.5 mt-2 bg-[#FAF8F5] border border-[#E8E4DC] p-2.5 rounded-xl">
                                      <div className="h-8 w-8 rounded-full bg-[#533BE6]/10 text-[#533BE6] border border-[#533BE6]/20 font-black flex items-center justify-center text-xs overflow-hidden shrink-0">
                                        {d.customerProfilePic ? (
                                          <img
                                            src={d.customerProfilePic}
                                            alt={d.customerName}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          d.customerName
                                            ? d.customerName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                                            : "?"
                                        )}
                                      </div>
                                      <div>
                                        <p className="text-xs font-bold text-[#1C1E23]">
                                          Client: {d.customerName}
                                        </p>
                                        {d.customerPhone && (
                                          <p className="text-[10px] text-[#595F6E] font-mono font-medium">
                                            {d.customerPhone}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 gap-2 text-xs bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E4DC] font-mono">
                                    {parsed.needsDesignHelp && (
                                      <div className="bg-amber-50 border border-amber-300/80 rounded-xl p-2.5 flex items-center gap-2 text-amber-950 font-bold text-xs font-sans">
                                        <HelpCircle size={15} className="text-amber-600 shrink-0" />
                                        <span>Client requested design team assistance / formatting help.</span>
                                      </div>
                                    )}
                                    <div className="flex justify-between items-center border-b border-[#E8E4DC] pb-1.5">
                                      <span className="text-[#595F6E] font-bold text-[10px] uppercase">QUANTITY:</span>
                                      <span className="text-[#1C1E23] font-black">{parsed.quantity} pcs</span>
                                    </div>
                                    <div className="flex justify-between items-start border-b border-[#E8E4DC] pb-1.5">
                                      <span className="text-[#595F6E] font-bold text-[10px] uppercase shrink-0">TYPE:</span>
                                      <span className="text-[#1C1E23] font-bold text-right max-w-[70%] break-words">{parsed.type}</span>
                                    </div>
                                    <div className="flex flex-col items-start gap-1.5 pt-0.5">
                                      <span className="text-[#595F6E] font-bold text-[10px] uppercase shrink-0">ORIGINAL FILES:</span>
                                      {parsed.designFileUrl ? (
                                        <div className="flex flex-col gap-1.5 w-full">
                                          {(() => {
                                            const urls = parsed.designFileUrl.split(",").map(u => u.trim());
                                            const filenames = parsed.designFileUploaded.split(",").map(f => f.trim());
                                            return urls.map((url, idx) => {
                                              const filename = filenames[idx] || url.split("/").pop() || "Design File";
                                              return (
                                                <button
                                                  key={idx}
                                                  type="button"
                                                  onClick={() => downloadFile(url, filename)}
                                                  className="flex items-center gap-2 text-[#533BE6] font-bold hover:bg-[#533BE6]/10 px-2.5 py-1.5 rounded-lg border border-[#533BE6]/20 bg-white transition-all text-xs w-full text-left cursor-pointer"
                                                >
                                                  <FileDown size={14} className="shrink-0 text-[#533BE6]" />
                                                  <span className="break-all">{filename}</span>
                                                </button>
                                              );
                                            });
                                          })()}
                                        </div>
                                      ) : (
                                        <span className="text-[#7E8494] font-medium italic text-xs">{parsed.designFileUploaded}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Revision Decision triggers */}
                              <div className="space-y-4 pt-4 border-t border-[#E8E4DC]">
                                <div>
                                  <span className="text-[10px] font-bold uppercase text-[#595F6E] block mb-1 font-mono">
                                    Design Description:
                                  </span>
                                  <p className="text-xs text-[#2A2E37] bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E4DC] italic font-medium leading-relaxed">
                                    &quot;{parsed.designDescription}&quot;
                                  </p>
                                </div>

                                {revisedUrl && (
                                  <div className="bg-[#FAF8F5] border border-[#533BE6]/20 p-3 rounded-xl space-y-2">
                                    <p className="text-[10px] text-[#533BE6] font-bold uppercase tracking-wider font-mono">
                                      Uploaded Approval / Final Design:
                                    </p>
                                    <div className="flex items-center justify-between">
                                      <a
                                        href={resolveImageUrl(revisedUrl)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-[#533BE6] font-bold hover:underline flex items-center gap-1.5 break-all"
                                      >
                                        <FileDown size={14} className="shrink-0 text-[#533BE6]" />
                                        <span className="break-all">{revisedUrl.split('/').pop()}</span>
                                      </a>
                                    </div>
                                    {revisionEntry?.notes && (
                                      <p className="text-[11px] text-[#595F6E] italic font-medium">
                                        Notes: &quot;{revisionEntry.notes}&quot;
                                      </p>
                                    )}
                                  </div>
                                )}

                                {/* Designer Review Workflow Controls */}
                                <div className="space-y-3 pt-2">
                                  {/* Option A: Direct mark ready */}
                                  <button
                                    type="button"
                                    onClick={() => handleMarkPrintReady(d.orderId, d.itemId)}
                                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-white shadow-sm"
                                  >
                                    <Check className="w-4 h-4" />
                                    <span>Option A: Print Ready</span>
                                  </button>

                                  {/* WhatsApp Design Approval Gateway */}
                                  {d.customerPhone && (() => {
                                    const cleanPhone = d.customerPhone.replace(/[^0-9]/g, "");
                                    const phoneWithCountry = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;
                                    const messageText = `Hi *${d.customerName}*,\n\nYour custom design mockup for Order *#${d.orderId}* (*${d.productName}*) is ready for your review!\n\nPlease check the layout and approve it here:\nhttps://www.customworks.in/orders/${d.orderId}\n\nThanks,\nCustomWorks`;
                                    const whatsappUrl = `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(messageText)}`;
                                    return (
                                      <a
                                        href={whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer text-center shadow-sm"
                                      >
                                        <MessageCircle className="w-4 h-4" />
                                        <span>Send Design Approval (WhatsApp)</span>
                                      </a>
                                    );
                                  })()}

                                  {/* Option B: Requires Changes Workflow */}
                                  <div className="border border-[#E8E4DC] bg-[#FAF8F5] rounded-xl p-4 space-y-3">
                                    <p className="text-[11px] text-[#533BE6] font-bold uppercase tracking-wider font-mono">
                                      Option B: Requires Changes
                                    </p>
                                    
                                    {/* WhatsApp Link */}
                                    {d.customerPhone && (() => {
                                      const cleanPhone = d.customerPhone.replace(/[^0-9]/g, "");
                                      const phoneWithCountry = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;
                                      const messageText = `Hi *${d.customerName}*,\n\nYour custom design mockup for Order *#${d.orderId}* (*${d.productName}*) is ready for your review!\n\nPlease check the layout and approve it here:\nhttps://www.customworks.in/orders/${d.orderId}\n\nThanks,\nCustomWorks`;
                                      const whatsappUrl = `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(messageText)}`;
                                      return (
                                        <a
                                          href={whatsappUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="w-full py-2 rounded-xl bg-white hover:bg-emerald-50 text-xs font-bold text-emerald-700 border border-emerald-300 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-center"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5" />
                                          <span>Send Revision Details (WhatsApp)</span>
                                        </a>
                                      );
                                    })()}

                                    <div className="space-y-1.5 pt-1">
                                      <label className="text-[9px] font-mono font-bold text-[#595F6E] block uppercase">
                                        UPLOAD APPROVAL / FINAL DESIGN
                                      </label>
                                      <input
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf,.ai,.cdr,.psd"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
                                            setRevisedFiles(prev => ({ ...prev, [d.itemId]: file }));
                                          }
                                        }}
                                        className="w-full text-xs text-[#595F6E] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border file:border-[#533BE6]/20 file:text-[10px] file:font-bold file:bg-[#533BE6]/10 file:text-[#533BE6] hover:file:bg-[#533BE6]/20"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <textarea
                                        value={revisionNotes[d.itemId] || ""}
                                        onChange={(e) => setRevisionNotes(prev => ({ ...prev, [d.itemId]: e.target.value }))}
                                        rows={2}
                                        placeholder="Approval details / revision notes..."
                                        className="w-full p-2.5 text-xs rounded-xl bg-white border border-[#E8E4DC] text-[#1C1E23] placeholder-[#7E8494] focus:outline-none focus:border-[#533BE6]"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleUploadRevisedArtwork(d.orderId, d.itemId)}
                                      disabled={!revisedFiles[d.itemId]}
                                      className="glow-button w-full py-2.5 rounded-xl bg-[#533BE6] hover:bg-[#4732c8] disabled:opacity-50 text-white text-xs font-bold font-mono inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                                    >
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>Upload Approval/Final Design</span>
                                    </button>

                                    {hasRevisedDesign && (
                                      <button
                                        type="button"
                                        onClick={() => handleMarkPrintReady(d.orderId, d.itemId)}
                                        className="w-full py-2.5 mt-2 rounded-xl bg-[#533BE6] hover:bg-[#4732c8] text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                                      >
                                        <ArrowRight className="w-3.5 h-3.5" />
                                        <span>Continue to Printing Queue</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
              {/* Tab: Printing Queue */}
              {activeTab === "printing" && (
                <div className="space-y-6">
                  {(() => {
                    const printingOrders = orders.filter((o) =>
                      ["approved_for_printing", "printing_in_progress"].includes(o.status)
                    );

                    if (printingOrders.length === 0) {
                      return (
                        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                          <Check className="w-10 h-10 text-emerald-400 bg-emerald-500/10 p-2.5 rounded-full border border-emerald-500/20" />
                          <h4 className="text-sm font-bold text-white">Queue Clear!</h4>
                          <p className="text-xs text-gray-400">
                            No orders are currently waiting in the printing queue.
                          </p>
                        </div>
                      );
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {printingOrders.map((o) => {
                          const d = new Date(o.date);
                          const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;

                          return (
                            <div
                              key={o.id}
                              className="clay-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between border border-[#E8E4DC] hover:border-[#533BE6]/30 transition-all duration-300 bg-white"
                            >
                              <div className="absolute top-0 left-0 w-full h-[3px] bg-[#533BE6]"></div>

                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono font-bold text-[#533BE6] uppercase">
                                      {o.id}
                                    </span>
                                    <span className="text-[10px] text-[#595F6E] font-mono">{dStr}</span>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full tracking-wider font-mono ${
                                      o.status === "printing_in_progress"
                                        ? "clay-badge-lavender text-[#533BE6] animate-pulse"
                                        : "clay-badge-amber text-amber-700"
                                    }`}
                                  >
                                    {o.status === "printing_in_progress" ? "Printing" : "Awaiting Print"}
                                  </span>
                                </div>

                                <div className="bg-[#FAF8F5] border border-[#E8E4DC] p-4 rounded-xl flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-full bg-[#533BE6]/10 text-[#533BE6] border border-[#533BE6]/20 font-bold flex items-center justify-center text-[10px] overflow-hidden shrink-0">
                                    {o.customerSnapshot.profilePic ? (
                                      <img
                                        src={o.customerSnapshot.profilePic}
                                        alt={o.customerSnapshot.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      o.customerSnapshot.name
                                        ? o.customerSnapshot.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                                        : "?"
                                    )}
                                  </div>
                                  <div className="space-y-0.5">
                                    <p className="text-xs font-bold text-[#1C1E23]">Client: {o.customerSnapshot.name}</p>
                                    <p className="text-[10px] text-[#595F6E] font-mono">{o.customerSnapshot.phone}</p>
                                  </div>
                                </div>

                                <div className="space-y-3">
                                  <p className="text-[10px] font-bold text-[#595F6E] uppercase tracking-wider font-mono">
                                    Items to Print
                                  </p>
                                  {o.items.map((item: any, idx: number) => {
                                    const parsed = parseCustomOptions({
                                      customization: item.customization,
                                      customSummary: item.customSummary || ""
                                    });

                                    // Look for revised design URL
                                    const review = o.artworkReview?.find(
                                      (r: any) => r.itemId === item.id || r.itemId === item.productId
                                    );
                                    const finalArtworkUrl = review?.revisedArtworkUrl || item.customization?.uploadedImageUrl || item.customization?.designPreviewUrl || null;
                                    const designFilename = review?.revisedArtworkUrl
                                      ? review.revisedArtworkUrl.split("/").pop()
                                      : item.customization?.designFileUploaded || "artwork";

                                    return (
                                      <div
                                        key={idx}
                                        className="bg-[#FAF8F5] border border-[#E8E4DC] rounded-xl p-3.5 space-y-2.5"
                                      >
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <h5 className="text-xs font-bold text-[#1C1E23]">{item.productName}</h5>
                                            <p className="text-[10px] text-[#595F6E] font-mono mt-0.5">
                                              Qty: {item.quantity} | Type: {parsed.type}
                                            </p>
                                          </div>
                                        </div>

                                        {finalArtworkUrl ? (
                                          <button
                                            type="button"
                                            onClick={() => downloadFile(finalArtworkUrl, designFilename)}
                                            className="w-full py-2 rounded-lg bg-[#533BE6]/10 hover:bg-[#533BE6]/15 text-xs font-bold text-[#533BE6] border border-[#533BE6]/25 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                                          >
                                            <FileDown size={14} />
                                            <span>Download Final Approved Design</span>
                                          </button>
                                        ) : (
                                          <p className="text-[10px] text-[#7E8494] italic font-medium">No artwork files attached.</p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="pt-4 border-t border-[#E8E4DC] mt-4 flex gap-2">
                                {o.status === "approved_for_printing" && (
                                  <button
                                    onClick={() => handleAdvanceStatus(o.id, "printing_in_progress")}
                                    className="flex-1 py-2.5 rounded-xl bg-[#533BE6] hover:bg-[#432ec7] text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                                  >
                                    <Sliders className="w-3.5 h-3.5" />
                                    <span>Start Printing</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => handleAdvanceStatus(o.id, "ready_to_ship")}
                                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Printing Done</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}


              {/* Tab: Payments Hub */}
              {activeTab === "payments" && (
                <div className="glass-panel rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                          <th className="py-4 px-6">ID</th>
                          <th className="py-4 px-6">Customer Snapshot</th>
                          <th className="py-4 px-6">Invoice value</th>
                          <th className="py-4 px-6">Reconciled</th>
                          <th className="py-4 px-6">Balance Outstanding</th>
                          <th className="py-4 px-6">Status</th>
                          <th className="py-4 px-6 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs font-semibold">
                        {orders.map((o) => {
                          const outstanding =
                            o.payment.status === "paid"
                              ? 0
                              : o.pricing.totalAmount - o.payment.amountPaid;

                          let payClass = "glow-badge-zinc";
                          if (o.payment.status === "paid")
                            payClass = "glow-badge-emerald";
                          else if (o.payment.status === "partial")
                            payClass = "glow-badge-amber";
                          else if (o.payment.status === "pending")
                            payClass = "glow-badge-rose";
                          else if (o.payment.status === "cod")
                            payClass = "glow-badge-zinc";

                          const isPaid = o.payment.status === "paid";

                          return (
                            <tr
                              key={o.id}
                              className="hover:bg-white/[0.01] border-b border-white/5 transition-colors"
                            >
                              <td className="py-4 px-6 font-bold font-mono text-gray-200 text-xs">
                                {o.id}
                              </td>
                               <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-bold flex items-center justify-center text-[10px] overflow-hidden shrink-0">
                                    {o.customerSnapshot.profilePic ? (
                                      <img
                                        src={o.customerSnapshot.profilePic}
                                        alt={o.customerSnapshot.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      o.customerSnapshot.name
                                        ? o.customerSnapshot.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                                        : "?"
                                    )}
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-white">
                                      {o.customerSnapshot.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 font-semibold font-mono">
                                      {o.customerSnapshot.phone}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-6 font-bold text-gray-200 font-mono">
                                {formatINR(o.pricing.totalAmount)}
                              </td>
                              <td className="py-4 px-6 font-bold text-gray-400 font-mono">
                                {formatINR(o.payment.amountPaid)}
                              </td>
                              <td
                                className={`py-4 px-6 font-bold font-mono ${
                                  outstanding > 0 ? "text-indigo-400" : "text-gray-500"
                                }`}
                              >
                                {formatINR(outstanding)}
                              </td>
                              <td className="py-4 px-6">
                                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${payClass}`}>
                                  {o.payment.status}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                {isPaid ? (
                                  <span className="text-[9px] font-bold uppercase text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1 font-mono">
                                    <Check className="w-3 h-3" />
                                    <span>Settled</span>
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleRecordSettlement(o.id)}
                                    className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono"
                                  >
                                    <CreditCard className="w-3 h-3" />
                                    <span>Record Settlement</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab: Invoicing Queue */}
              {activeTab === "invoices" && (
                <div className="space-y-6">
                  {orders.filter((o) => o.status === "order_received").length === 0 ? (
                    <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                      <Check className="w-10 h-10 text-emerald-400 bg-emerald-500/10 p-2.5 rounded-full border border-emerald-500/20" />
                      <h4 className="text-sm font-bold text-white">Queue Clear!</h4>
                      <p className="text-xs text-gray-400">
                        No orders are currently waiting for invoice upload.
                      </p>
                    </div>
                  ) : (
                    <div className="glass-panel rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                              <th className="py-4 px-6">ID</th>
                              <th className="py-4 px-6">Recipient Name</th>
                              <th className="py-4 px-6">Compiled date</th>
                              <th className="py-4 px-6">Order Total</th>
                              <th className="py-4 px-6">Status</th>
                              <th className="py-4 px-6 text-right"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-xs font-semibold">
                            {orders
                              .filter((o) => o.status === "order_received")
                              .map((o) => {
                                const d = new Date(o.date);
                                const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d.getFullYear()}`;
                                const hasInvoice = !!o.invoiceUrl;
                                const hasCustomDesigns = (o.items || []).some(
                                  (i: any) =>
                                    i.designStatus === "pending_approval" ||
                                    i.designStatus === "change_requested" ||
                                    i.customization ||
                                    i.customSummary ||
                                    i.designPreviewUrl
                                );

                                return (
                                  <tr
                                    key={o.id}
                                    className="hover:bg-white/[0.01] border-b border-white/5 transition-colors"
                                  >
                                    <td className="py-4 px-6 font-bold font-mono text-gray-200 text-xs">
                                      <div>{o.id}</div>
                                      {hasCustomDesigns ? (
                                        <span className="text-[8px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                                          Custom Artwork
                                        </span>
                                      ) : (
                                        <span className="text-[8px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                                          Standard Print
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-4 px-6">
                                      <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-bold flex items-center justify-center text-[10px] overflow-hidden shrink-0">
                                          {o.customerSnapshot.profilePic ? (
                                            <img
                                              src={o.customerSnapshot.profilePic}
                                              alt={o.customerSnapshot.name}
                                              className="w-full h-full object-cover"
                                            />
                                          ) : (
                                            o.customerSnapshot.name
                                              ? o.customerSnapshot.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
                                              : "?"
                                          )}
                                        </div>
                                        <span className="font-bold text-white">
                                          {o.customerSnapshot.name}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="py-4 px-6 text-gray-500 font-semibold font-mono">{dStr}</td>
                                    <td className="py-4 px-6 font-bold text-gray-200 font-mono">
                                      {formatINR(o.pricing.totalAmount)}
                                    </td>
                                    <td className="py-4 px-6">
                                      {hasInvoice ? (
                                        <span className="text-[9px] font-bold uppercase text-emerald-400 bg-emerald-500/5 border border-emerald-500/15 px-2.5 py-0.5 rounded-full tracking-wider font-mono">
                                          Generated
                                        </span>
                                      ) : (
                                        <span className="text-[9px] font-bold uppercase text-amber-500 bg-amber-500/5 border border-amber-500/15 px-2.5 py-0.5 rounded-full tracking-wider font-mono animate-pulse">
                                          Awaiting Generation
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                      {hasCustomDesigns ? (
                                        <button
                                          onClick={() => handleAdvanceStatus(o.id, "artwork_review")}
                                          className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono mr-2 bg-indigo-600 hover:bg-indigo-700 text-white"
                                          title="Advance order to Design Review queue"
                                        >
                                          <Clock className="w-3 h-3" />
                                          <span>Send to Design Review ✦</span>
                                        </button>
                                      ) : (
                                        <button
                                          onClick={() => handleAdvanceStatus(o.id, "approved_for_printing")}
                                          className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono mr-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                                          title="No custom design needed. Advance directly to Printing Queue."
                                        >
                                          <Sliders className="w-3 h-3" />
                                          <span>Send to Printing Queue ✦</span>
                                        </button>
                                      )}
                                      <a
                                        href={`/invoice-generator?orderId=${o.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="glow-button-secondary text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg transition-all inline-flex items-center gap-1.5 text-gray-300 hover:text-white mr-2 font-mono"
                                      >
                                        <FileText className="w-3.5 h-3.5 text-indigo-400" />
                                        <span>Custom Invoice</span>
                                      </a>
                                      {hasInvoice && (
                                        <a
                                          href={`${API_URL}/invoices/${o.id}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="glow-button-secondary text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg transition-all inline-flex items-center gap-1 text-gray-300 hover:text-white mr-2 font-mono"
                                        >
                                          <FileDown className="w-3 h-3 text-[#6366f1]" />
                                          <span>Download Bill</span>
                                        </a>
                                      )}
                                      <button
                                        onClick={() => triggerUploadInvoice(o.id)}
                                        className="glow-button-secondary text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono mr-2"
                                      >
                                        <Upload className="w-3 h-3 text-emerald-400" />
                                        <span>Upload Invoice</span>
                                      </button>
                                      <button
                                        onClick={() => handleCompileInvoice(o.id)}
                                        className="glow-button text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-mono"
                                      >
                                        <RefreshCw className="w-3 h-3" />
                                        <span>{hasInvoice ? "Re-generate" : "Generate Bill"}</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Detailed Sales Analytics */}
              {activeTab === "analytics" && (
                <div className="space-y-6">
                  {/* Top Analytics Metrics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="glass-panel rounded-2xl p-4 space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Today&apos;s Sales</p>
                      <h4 className="text-lg font-black text-emerald-400 font-mono">
                        {formatINR(analytics.summary?.revenueToday || 0)}
                      </h4>
                      <p className="text-[9px] text-gray-400 font-medium">
                        {analytics.summary?.ordersToday || 0} orders today
                      </p>
                    </div>
                    <div className="glass-panel rounded-2xl p-4 space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">This Month</p>
                      <h4 className="text-lg font-black text-indigo-400 font-mono">
                        {formatINR(analytics.summary?.revenueThisMonth || 0)}
                      </h4>
                      <p className="text-[9px] text-gray-400 font-medium">
                        {analytics.summary?.ordersThisMonth || 0} orders this month
                      </p>
                    </div>
                    <div className="glass-panel rounded-2xl p-4 space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">This Year</p>
                      <h4 className="text-lg font-black text-white font-mono">
                        {formatINR(analytics.summary?.revenueThisYear || 0)}
                      </h4>
                      <p className="text-[9px] text-gray-400 font-medium">Gross annual sales</p>
                    </div>
                    <div className="glass-panel rounded-2xl p-4 space-y-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Total Revenue</p>
                      <h4 className="text-lg font-black text-[#6366f1] font-mono">
                        {formatINR(analytics.summary?.totalRevenue || 0)}
                      </h4>
                      <p className="text-[9px] text-gray-400 font-medium">Lifetime collections</p>
                    </div>
                    <div className="glass-panel rounded-2xl p-4 space-y-1 col-span-2 lg:col-span-1">
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Total Orders</p>
                      <h4 className="text-lg font-black text-white font-mono">
                        {analytics.summary?.totalOrders || 0}
                      </h4>
                      <p className="text-[9px] text-gray-400 font-medium">Orders logged since launch</p>
                    </div>
                  </div>

                  {/* Sales Performance Comparison Toolbar & Widgets */}
                  <div className="glass-panel rounded-2xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-white/5 pb-3">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Sales Performance Comparison</h4>
                        <p className="text-[10px] text-gray-400 font-medium">Compare sales metrics across different time periods</p>
                      </div>
                      <select
                        value={comparisonPeriod}
                        onChange={(e) => setComparisonPeriod(e.target.value as any)}
                        className="glass-input rounded-xl px-3 py-2 text-[10px] font-bold uppercase text-gray-300 font-mono cursor-pointer"
                      >
                        <option value="day">Today vs Yesterday</option>
                        <option value="week">This Week vs Last Week</option>
                        <option value="month">This Month vs Last Month</option>
                        <option value="year">This Year vs Last Year</option>
                      </select>
                    </div>

                    {(() => {
                      const comparison = analytics.periodComparisons?.[comparisonPeriod];
                      const revGrowth = comparison?.revenueGrowth || 0;
                      const ordGrowth = comparison?.ordersGrowth || 0;

                      return (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-[#111827]/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                            <div>
                              <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider font-mono">Revenue</p>
                              <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-sm font-black text-white font-mono">
                                  {formatINR(comparison?.currentRevenue || 0)}
                                </span>
                                <span className="text-[10px] text-gray-500 font-mono font-medium">
                                  vs {formatINR(comparison?.previousRevenue || 0)}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full font-mono flex items-center gap-1 ${
                                revGrowth >= 0
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              }`}
                            >
                              {revGrowth >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                              {Math.abs(revGrowth)}%
                            </span>
                          </div>

                          <div className="bg-[#111827]/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                            <div>
                              <p className="text-[9px] font-bold text-gray-500 uppercase tracking-wider font-mono">Orders Volume</p>
                              <div className="flex items-baseline gap-2 mt-1">
                                <span className="text-sm font-black text-white font-mono">
                                  {comparison?.currentOrders || 0}
                                </span>
                                <span className="text-[10px] text-gray-500 font-mono font-medium">
                                  vs {comparison?.previousOrders || 0}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full font-mono flex items-center gap-1 ${
                                ordGrowth >= 0
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              }`}
                            >
                              {ordGrowth >= 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                              {Math.abs(ordGrowth)}%
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Primary Trends Charts Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Daily Sales Trend Chart */}
                    <div className="glass-panel rounded-2xl p-6 h-[340px] flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Daily Sales Trend</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium">Daily revenue breakdown (last 30 days)</p>
                      </div>
                      <div className="flex-1 relative">
                        <canvas ref={dailyTrendChartRef} id="dailyTrendChart"></canvas>
                      </div>
                    </div>

                    {/* Order Volume Trend Chart */}
                    <div className="glass-panel rounded-2xl p-6 h-[340px] flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Order Volume Trends</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium">Daily order intake frequency (last 30 days)</p>
                      </div>
                      <div className="flex-1 relative">
                        <canvas ref={orderVolumeChartRef} id="orderVolumeChart"></canvas>
                      </div>
                    </div>

                    {/* Monthly Sales Trend Chart */}
                    <div className="glass-panel rounded-2xl p-6 h-[340px] flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Monthly Revenue</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium">Monthly revenue breakdown (last 12 months)</p>
                      </div>
                      <div className="flex-1 relative">
                        <canvas ref={monthlyTrendChartRef} id="monthlyTrendChart"></canvas>
                      </div>
                    </div>

                    {/* Cumulative Revenue Growth Chart */}
                    <div className="glass-panel rounded-2xl p-6 h-[340px] flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Cumulative Revenue Growth</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium">Cumulative revenue path over the last 12 months</p>
                      </div>
                      <div className="flex-1 relative">
                        <canvas ref={revenueGrowthChartRef} id="revenueGrowthChart"></canvas>
                      </div>
                    </div>
                  </div>


                  {/* Secondary Insights & Customization metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Customer Cohort Retention Card */}
                    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-[340px]">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Customer Cohort Analysis</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium">Analysis of customer acquisition & retention</p>
                      </div>
                      <div className="space-y-4 font-semibold text-xs text-gray-300">
                        <div className="bg-[#111827]/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                          <span>New Customer Accounts</span>
                          <span className="text-white font-bold font-mono">
                            {analytics.summary?.newCustomers || 0}
                          </span>
                        </div>
                        <div className="bg-[#111827]/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                          <span>Returning Customer Accounts</span>
                          <span className="text-indigo-400 font-bold font-mono">
                            {analytics.summary?.returningCustomers || 0}
                          </span>
                        </div>
                        <div className="bg-[#111827]/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                          <span>Repeat Purchase Rate</span>
                          <span className="text-emerald-400 font-bold font-mono text-sm">
                            {(analytics.summary?.repeatPurchasePercentage || 0).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Operational Funnel Loading */}
                    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between h-[340px]">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">Operations Funnel Counts</h4>
                        <p className="text-[10px] text-gray-400 mb-4 font-medium font-medium">Total active orders processing load</p>
                      </div>
                      <div className="space-y-3 font-semibold text-[11px] text-gray-300">
                        <div className="flex justify-between items-center bg-[#111827]/40 border border-white/5 px-4 py-2.5 rounded-xl">
                          <span>1. Invoicing Queue</span>
                          <span className="text-white font-bold font-mono">{analytics.summary?.operations?.invoicing || 0}</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#111827]/40 border border-white/5 px-4 py-2.5 rounded-xl">
                          <span>2. Design Review</span>
                          <span className="text-amber-400 font-bold font-mono">{analytics.summary?.operations?.designReview || 0}</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#111827]/40 border border-white/5 px-4 py-2.5 rounded-xl">
                          <span>3. Printing Queue</span>
                          <span className="text-purple-400 font-bold font-mono">{analytics.summary?.operations?.awaitingPrint || 0}</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#111827]/40 border border-white/5 px-4 py-2.5 rounded-xl">
                          <span>4. In Production</span>
                          <span className="text-indigo-400 font-bold font-mono">{analytics.summary?.operations?.inProduction || 0}</span>
                        </div>
                        <div className="flex justify-between items-center bg-[#111827]/40 border border-white/5 px-4 py-2.5 rounded-xl">
                          <span>5. Dispatched Ledger</span>
                          <span className="text-emerald-400 font-bold font-mono">{analytics.summary?.operations?.dispatched || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Customer CRM */}
              {activeTab === "customers" && (
                <div className="glass-panel rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                          <th className="py-4 px-6">Customer profile</th>
                          <th className="py-4 px-6">Contact registry</th>
                          <th className="py-4 px-6">Orders conversions</th>
                          <th className="py-4 px-6">Total spendings</th>
                          <th className="py-4 px-6">Segment classification</th>
                          <th className="py-4 px-6 text-right"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs font-semibold">
                        {customerCRMList.map((c, idx) => {
                          let seg = "VIP Client";
                          let segClass = "glow-badge-purple";

                          if (c.totalSpend < 2000) {
                            seg = "Standard Client";
                            segClass = "glow-badge-zinc";
                          } else if (c.totalSpend < 8000) {
                            seg = "High Potential";
                            segClass = "glow-badge-blue";
                          }

                          return (
                            <tr
                              key={idx}
                              className="hover:bg-white/[0.01] border-b border-white/5 transition-colors"
                            >
                              <td className="py-4 px-6 font-bold text-white flex items-center gap-2">
                                <div className="h-7 w-7 rounded-full bg-indigo-500/10 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/20">
                                  {c.name.charAt(0)}
                                </div>
                                <span>{c.name}</span>
                              </td>
                              <td className="py-4 px-6">
                                <p className="text-xs text-gray-300 font-semibold font-mono">{c.email}</p>
                                <p className="text-[10px] text-gray-500 font-semibold font-mono">{c.phone}</p>
                              </td>
                              <td className="py-4 px-6 font-bold text-gray-400 font-mono">
                                {c.ordersCount} customized orders
                              </td>
                              <td className="py-4 px-6 font-black text-white font-mono">
                                {formatINR(c.totalSpend)}
                              </td>
                              <td className="py-4 px-6">
                                <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${segClass}`}>
                                  {seg}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                                  Active Segment
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}



              {/* Tab: Products Registry */}
              {activeTab === "products" && (
                <div className="space-y-6">
                  {/* Product CRUD Action toolbar */}
                  <div className="clay-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-base font-extrabold text-[#1C1E23] tracking-tight">Dynamic Product Registry</h4>
                        <span className="clay-badge-lavender text-[10px] font-bold uppercase font-mono px-2 py-0.5">
                          {products.length} Products
                        </span>
                      </div>
                      <p className="text-xs text-[#595F6E] font-medium">
                        Real-time catalog pricing, wholesale tier matrices, media assets &amp; storefront synchronization
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <button
                        onClick={() => handleOpenProductModal()}
                        className="clay-btn-primary font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono w-full md:w-auto"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Register Product</span>
                      </button>
                    </div>
                  </div>

                  {/* Search and Category Filter Strip */}
                  <div className="clay-card p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <div className="relative flex-1 w-full">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A7E89]" />
                        <input
                          type="text"
                          value={productSearchQuery}
                          onChange={(e) => setProductSearchQuery(e.target.value)}
                          placeholder="Search products by title, category, slug, or ID..."
                          className="w-full clay-input pl-10 pr-4 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                        />
                        {productSearchQuery && (
                          <button
                            onClick={() => setProductSearchQuery("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-mono text-[#595F6E] whitespace-nowrap self-end sm:self-auto">
                        <span>Showing</span>
                        <strong className="text-[#1C1E23]">
                          {products.filter((p) => {
                            const matchesCat = selectedCategoryFilter === "All" || (p.category || "Apparel & Uniforms") === selectedCategoryFilter;
                            const matchesSearch = !productSearchQuery || 
                              p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                              (p.category || "").toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                              (p.slug || "").toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                              p.id.toLowerCase().includes(productSearchQuery.toLowerCase());
                            return matchesCat && matchesSearch;
                          }).length}
                        </strong>
                        <span>of {products.length} products</span>
                      </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
                      {[
                        "All",
                        "Business Cards",
                        "Apparel & Uniforms",
                        "Corporate Identity",
                        "Marketing & Promotions",
                        "Corporate Gifting",
                        "Stickers & Tags",
                        "Office & Stationery",
                        "Speciality Printing",
                      ].map((cat) => {
                        const isSelected = selectedCategoryFilter === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategoryFilter(cat)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all duration-200 cursor-pointer font-mono ${
                              isSelected
                                ? "clay-btn-inset-active text-[#473BBA] shadow-inner font-extrabold"
                                : "clay-btn-secondary text-[#595F6E] hover:text-[#1C1E23]"
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Registered products table */}
                  <div className="clay-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E8E4DC] text-[10px] text-[#595F6E] font-bold uppercase tracking-wider bg-[#F9F7F2] font-mono">
                            <th className="py-4 px-5">Item</th>
                            <th className="py-4 px-5">Category &amp; Slug</th>
                            <th className="py-4 px-5">Base Unit Rate</th>
                            <th className="py-4 px-5">Wholesale Tiers</th>
                            <th className="py-4 px-5">Inventory / MOQ</th>
                            <th className="py-4 px-5">Status</th>
                            <th className="py-4 px-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFECE6] text-xs font-semibold">
                          {products
                            .filter((p) => {
                              const matchesCat = selectedCategoryFilter === "All" || (p.category || "Apparel & Uniforms") === selectedCategoryFilter;
                              const matchesSearch = !productSearchQuery || 
                                p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                                (p.category || "").toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                                (p.slug || "").toLowerCase().includes(productSearchQuery.toLowerCase()) ||
                                p.id.toLowerCase().includes(productSearchQuery.toLowerCase());
                              return matchesCat && matchesSearch;
                            })
                            .map((p) => {
                              let statusBadge = "clay-badge-mint";
                              if (p.status === "Draft") statusBadge = "clay-badge-amber";
                              else if (p.status === "Archived") statusBadge = "clay-badge-rose";

                              const imageList = (p.images || "").split(",").map((s) => s.trim()).filter(Boolean);
                              const primaryImg = resolveProductImageUrl(imageList[0]);
                              const tierCount = Array.isArray(p.price_tiers) ? p.price_tiers.length : 0;

                              return (
                                <tr
                                  key={p.id}
                                  className="hover:bg-[#FAF8F5] transition-colors"
                                >
                                  <td className="py-4 px-5">
                                    <div className="flex items-center gap-3">
                                      <div className="w-12 h-12 rounded-xl bg-white border border-[#E8E4DC] overflow-hidden shrink-0 shadow-sm relative flex items-center justify-center">
                                        <img
                                          src={primaryImg || PRODUCT_PLACEHOLDER_ICON}
                                          alt={p.name}
                                          className="w-full h-full object-contain p-1"
                                          crossOrigin="anonymous"
                                          onError={handleProductImgError}
                                        />
                                      </div>
                                      <div>
                                        <div className="font-extrabold text-[#1C1E23] text-sm flex items-center gap-1.5">
                                          <span>{p.name}</span>
                                          {p.badge && (
                                            <span className="clay-badge-rose text-[9px] font-bold font-mono px-1.5 py-0.2">
                                              {p.badge}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-[10px] text-[#7A7E89] font-mono flex items-center gap-2 mt-0.5">
                                          <span>ID: {p.id}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-4 px-5">
                                    <span className="clay-badge-lavender text-[10px] font-bold font-mono px-2 py-0.5 inline-block mb-1">
                                      {p.category || "Apparel & Uniforms"}
                                    </span>
                                    <p className="text-[10px] text-[#7A7E89] font-mono truncate max-w-[140px]" title={p.slug}>
                                      /{p.slug || p.id}
                                    </p>
                                  </td>
                                  <td className="py-4 px-5 font-mono">
                                    <div className="text-sm font-extrabold text-[#1C1E23]">
                                      {formatINR(p.price)}
                                    </div>
                                    {p.original_price && p.original_price > p.price && (
                                      <div className="text-[10px] text-[#7A7E89] line-through">
                                        {formatINR(p.original_price)}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-4 px-5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="clay-badge-sky text-[10px] font-bold font-mono px-2 py-0.5">
                                        {tierCount > 0 ? `${tierCount} Tiers` : "Default Tier"}
                                      </span>
                                    </div>
                                    {tierCount > 0 && Array.isArray(p.price_tiers) && p.price_tiers[0] && (
                                      <p className="text-[10px] text-[#595F6E] font-mono mt-0.5">
                                        from {formatINR(p.price_tiers[p.price_tiers.length - 1]?.price || p.price)}/ea
                                      </p>
                                    )}
                                  </td>
                                  <td className="py-4 px-5 font-mono">
                                    <div className="text-xs font-bold text-[#1C1E23]">
                                      {p.stock} in stock
                                    </div>
                                    <div className="text-[10px] text-[#595F6E]">
                                      MOQ: {p.moq || 1} units
                                    </div>
                                  </td>
                                  <td className="py-4 px-5">
                                    <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 font-mono ${statusBadge}`}>
                                      {p.status}
                                    </span>
                                  </td>
                                  <td className="py-4 px-5 text-right whitespace-nowrap">
                                    <button
                                      onClick={() => handleOpenProductModal(p)}
                                      className="clay-btn-secondary text-[11px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 mr-2 cursor-pointer font-mono text-[#3A3385]"
                                      title="Edit details and view live real-time storefront simulator"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Edit &amp; Preview</span>
                                    </button>
                                    <button
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="clay-badge-rose text-[11px] font-bold uppercase tracking-wider py-1.5 px-2.5 rounded-lg inline-flex items-center gap-1 cursor-pointer font-mono hover:opacity-80 transition-opacity"
                                      title="Remove product"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
              {/* Tab: Leads Desk */}
              {activeTab === "leads" && (
                <div className="space-y-6">
                  <div className="glass-panel rounded-2xl p-5 flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-bold text-white">Leads Desk / Quote Requests</h4>
                      <p className="text-[10px] text-gray-400 font-medium">
                        View and update status of inbound client quote requests
                      </p>
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl overflow-hidden">
                    {leads.length === 0 ? (
                      <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
                        <MessageSquare className="w-10 h-10 text-indigo-400 bg-indigo-500/10 p-2.5 rounded-full border border-indigo-500/20" />
                        <h4 className="text-sm font-bold text-white">No Leads Found</h4>
                        <p className="text-xs text-gray-400">
                          Quote request submission records are currently empty.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                              <th className="py-4 px-6">Date</th>
                              <th className="py-4 px-6">Customer Details</th>
                              <th className="py-4 px-6">Product Requirement</th>
                              <th className="py-4 px-6">Est. Qty</th>
                              <th className="py-4 px-6">Additional Notes</th>
                              <th className="py-4 px-6">Status</th>
                              <th className="py-4 px-6 text-right">Update Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-xs font-semibold">
                            {leads.map((l) => {
                              let statusClass = "glow-badge-zinc";
                              if (l.status === "New Lead") statusClass = "glow-badge-blue";
                              else if (l.status === "Contacted") statusClass = "glow-badge-amber";
                              else if (l.status === "Converted") statusClass = "glow-badge-emerald";
                              else if (l.status === "Lost") statusClass = "glow-badge-zinc";

                              const leadDate = l.createdAt ? new Date(l.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

                              return (
                                <tr key={l.id} className="hover:bg-white/[0.01] border-b border-white/5 transition-colors">
                                  <td className="py-4 px-6 text-gray-400 font-mono font-medium">{leadDate}</td>
                                  <td className="py-4 px-6">
                                    <p className="text-xs font-bold text-white">{l.name}</p>
                                    <p className="text-[10px] text-gray-500 font-semibold font-mono">{l.phone}</p>
                                  </td>
                                  <td className="py-4 px-6 font-bold text-indigo-400">{l.productRequirement}</td>
                                  <td className="py-4 px-6 font-bold text-gray-200 font-mono">{l.quantity} units</td>
                                  <td className="py-4 px-6 text-gray-400 max-w-xs truncate" title={l.additionalNotes}>{l.additionalNotes || "—"}</td>
                                  <td className="py-4 px-6">
                                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${statusClass}`}>
                                      {l.status}
                                    </span>
                                  </td>
                                  <td className="py-4 px-6 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <select
                                        value={l.status}
                                        onChange={(e) => handleUpdateLeadStatus(l.id, e.target.value)}
                                        className="bg-[#030712] border border-white/5 text-[10px] font-bold text-gray-300 py-1.5 px-2.5 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer font-mono"
                                      >
                                        <option value="New Lead">New Lead</option>
                                        <option value="Contacted">Contacted</option>
                                        <option value="Converted">Converted</option>
                                        <option value="Lost">Lost</option>
                                      </select>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteLead(l.id)}
                                        className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                                        title="Delete Lead"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab: Communications CRM */}
              {activeTab === "whatsapp_logs" && (() => {
                const pendingLogs = whatsappLogs.filter((l) => l.status === "pending");
                const currentDispatchMode = emailSettings["email_dispatch_mode"] || "manual";

                // Filter logs based on active view filter
                const filteredAllLogs = whatsappLogs.filter((log) => {
                  if (crmViewFilter === "pending") return log.status === "pending";
                  if (crmViewFilter === "sent") return log.status !== "pending";
                  return true;
                });

                // Build contact list grouped by phone/email
                const contactMap = new Map<string, { phone: string; email: string; orderIds: Set<string>; count: number; pendingCount: number; lastTimestamp: string; lastMessage: string }>();
                filteredAllLogs.forEach((log) => {
                  const phone = log.phone || log.recipientEmail || "Unknown";
                  const email = log.recipientEmail || "";
                  const ts = log.sent_at || log.sentAt || log.createdAt || log.created_at || "";
                  if (!contactMap.has(phone)) {
                    contactMap.set(phone, { phone, email, orderIds: new Set(), count: 0, pendingCount: 0, lastTimestamp: ts, lastMessage: log.message || "" });
                  }
                  const entry = contactMap.get(phone)!;
                  entry.count++;
                  if (log.status === "pending") entry.pendingCount++;
                  const oid = log.order_id || log.orderId;
                  if (oid) entry.orderIds.add(String(oid));
                  if (ts && (!entry.lastTimestamp || new Date(ts) > new Date(entry.lastTimestamp))) {
                    entry.lastTimestamp = ts;
                    entry.lastMessage = log.message || "";
                  }
                });
                const contacts = Array.from(contactMap.values()).sort((a, b) => {
                  if (b.pendingCount !== a.pendingCount) return b.pendingCount - a.pendingCount;
                  if (!a.lastTimestamp) return 1;
                  if (!b.lastTimestamp) return -1;
                  return new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime();
                });

                const threadLogs = selectedCrmContact
                  ? filteredAllLogs.filter((l) => (l.phone || l.recipientEmail || "Unknown") === selectedCrmContact).sort((a, b) => {
                      const ta = new Date(a.sent_at || a.sentAt || a.created_at || a.createdAt || 0).getTime();
                      const tb = new Date(b.sent_at || b.sentAt || b.created_at || b.createdAt || 0).getTime();
                      return ta - tb;
                    })
                  : [];

                return (
                <div className="space-y-4">
                  {/* Top Header Card */}
                  <div className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-sm font-bold text-gray-900">Communications CRM · Client Email &amp; Chat Hub</h4>
                        {pendingLogs.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/30 animate-pulse font-mono">
                            <Clock className="w-3 h-3" /> {pendingLogs.length} Pending Review
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 font-medium mt-0.5">
                        Control step emails before they send: edit drafts, send on your schedule, or discard.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {/* Email Dispatch Control Switcher */}
                      <button
                        onClick={() => handleToggleDispatchMode(currentDispatchMode)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold font-mono transition-all border cursor-pointer ${
                          currentDispatchMode === "manual"
                            ? "bg-amber-500/10 text-amber-800 border-amber-500/30 hover:bg-amber-500/20 shadow-xs"
                            : "bg-emerald-500/10 text-emerald-800 border-emerald-500/30 hover:bg-emerald-500/20 shadow-xs"
                        }`}
                        title="Click to toggle between Manual Review Mode (Drafts) and Instant Auto-Send"
                      >
                        {currentDispatchMode === "manual" ? (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                            <span>Mode: Review &amp; Edit Drafts</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Mode: Instant Auto-Send</span>
                          </>
                        )}
                      </button>

                      {/* View Filters */}
                      <div className="inline-flex p-0.5 rounded-xl bg-black/5 border border-black/5">
                        <button
                          onClick={() => setCrmViewFilter("all")}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            crmViewFilter === "all" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-800"
                          }`}
                        >
                          All ({whatsappLogs.length})
                        </button>
                        <button
                          onClick={() => setCrmViewFilter("pending")}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                            crmViewFilter === "pending"
                              ? "bg-amber-500 text-white shadow-xs"
                              : "text-amber-700 hover:text-amber-900"
                          }`}
                        >
                          <span>Pending</span>
                          <span className="text-[9px] px-1 py-0.2 rounded-full bg-amber-600/30">{pendingLogs.length}</span>
                        </button>
                        <button
                          onClick={() => setCrmViewFilter("sent")}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            crmViewFilter === "sent" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-800"
                          }`}
                        >
                          Sent
                        </button>
                      </div>

                      {/* Compose Direct Email */}
                      <button
                        onClick={() => {
                          const contactEmail = selectedCrmContact?.includes("@") ? selectedCrmContact : "";
                          setComposeEmailForm({ to: contactEmail, subject: "", message: "", orderId: "", phone: selectedCrmContact || "" });
                          setShowComposeEmailModal(true);
                        }}
                        className="clay-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm cursor-pointer"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Compose Email</span>
                      </button>
                    </div>
                  </div>

                  {/* Pending Step Emails Approval Queue (Horizontal Carousel / Cards) */}
                  {pendingLogs.length > 0 && (
                    <div className="rounded-2xl p-4 bg-amber-50/80 border border-amber-300 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-800 flex items-center justify-center font-bold">
                            <Clock className="w-4 h-4 text-amber-700 animate-pulse" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                              Emails Awaiting Your Approval ({pendingLogs.length})
                            </h5>
                            <p className="text-[10px] text-amber-800">
                              Generated upon step completion. Review and customize the content before sending, or discard if not needed.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {pendingLogs.map((pLog) => {
                          const oid = pLog.orderId || pLog.order_id || "Order";
                          const isSending = crmSendingId === String(pLog.id);
                          const isDiscarding = crmDiscardingId === String(pLog.id);
                          const cleanSubject = pLog.subject || pLog.message?.split("\n\n")[0]?.replace(/^Subject:\s*/, "") || "Order Notification";
                          const snippet = pLog.message?.replace(/^Subject:[\s\S]*?\n\n/, "").slice(0, 100) || "";
                          const targetRecipient = pLog.recipientEmail || pLog.phone || "Customer";

                          return (
                            <div key={pLog.id} className="bg-white rounded-xl p-3.5 border border-amber-200 shadow-xs flex flex-col justify-between space-y-2.5">
                              <div>
                                <div className="flex items-center justify-between gap-1 mb-1.5">
                                  <span className="text-[10px] font-extrabold font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                                    #{oid}
                                  </span>
                                  <span className="text-[9px] font-bold font-mono uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 truncate max-w-[130px]">
                                    {pLog.event?.replace(/^Email:\s*/i, "")}
                                  </span>
                                </div>
                                <div className="text-[11px] font-bold text-gray-900 font-mono truncate" title={cleanSubject}>
                                  {cleanSubject}
                                </div>
                                <div className="text-[10px] text-gray-500 font-mono truncate mt-0.5">
                                  To: <strong>{targetRecipient}</strong>
                                </div>
                                <p className="text-[10px] text-gray-600 line-clamp-2 mt-1 leading-relaxed">
                                  {snippet}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 pt-2 border-t border-gray-100">
                                <button
                                  onClick={() => handleOpenEmailReview(pLog)}
                                  className="flex-1 py-1 px-2 rounded-lg text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 inline-flex items-center justify-center gap-1 transition-all cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Review &amp; Edit</span>
                                </button>
                                <button
                                  onClick={() => handleSendPendingEmail(pLog.id)}
                                  disabled={isSending || isDiscarding}
                                  className="py-1 px-2.5 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center gap-1 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                                >
                                  {isSending ? (
                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Send className="w-3 h-3" />
                                  )}
                                  <span>Send</span>
                                </button>
                                <button
                                  onClick={() => handleDiscardPendingEmail(pLog.id)}
                                  disabled={isSending || isDiscarding}
                                  className="py-1 px-2 rounded-lg text-[10px] font-bold text-red-600 hover:bg-red-50 border border-red-200 inline-flex items-center justify-center gap-1 transition-all disabled:opacity-50 cursor-pointer"
                                  title="Discard email draft (do not send)"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Split Pane: Channels + Conversation Thread */}
                  <div className="flex gap-4 h-[calc(100vh-280px)]">
                    {/* Left Pane – Contact List */}
                    <div className="w-[35%] glass-panel rounded-2xl flex flex-col overflow-hidden">
                      <div className="px-4 py-3 border-b border-black/5 bg-black/[0.01] flex items-center justify-between">
                        <div>
                          <h5 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Client Channels</h5>
                          <p className="text-[9px] text-gray-500 mt-0.5">{contacts.length} conversation threads</p>
                        </div>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {contacts.length === 0 ? (
                          <div className="p-10 text-center flex flex-col items-center justify-center gap-3">
                            <MessageCircle className="w-9 h-9 text-indigo-400 bg-indigo-500/10 p-2 rounded-full border border-indigo-500/20" />
                            <h4 className="text-xs font-bold text-gray-800">No Messages Found</h4>
                            <p className="text-[10px] text-gray-500">Communication logs matching your filter will appear here.</p>
                          </div>
                        ) : (
                          contacts.map((c) => {
                            const isActive = selectedCrmContact === c.phone;
                            const lastTs = c.lastTimestamp ? new Date(c.lastTimestamp).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
                            return (
                              <button
                                key={c.phone}
                                onClick={() => setSelectedCrmContact(c.phone)}
                                className={`w-full text-left px-4 py-3.5 border-b border-black/5 transition-all duration-150 hover:bg-black/[0.02] ${
                                  isActive ? "bg-indigo-50/80 border-l-3 border-l-indigo-600" : ""
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className={`text-xs font-bold font-mono ${isActive ? "text-indigo-800" : "text-gray-900"}`}>{c.phone}</span>
                                  <span className="text-[9px] text-gray-500 font-mono">{lastTs}</span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[9px] text-gray-500 font-medium truncate">
                                    Orders: {Array.from(c.orderIds).map((id) => `#${id}`).join(", ") || "—"}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                  <p className="text-[10px] text-gray-500 truncate max-w-[70%]">{c.lastMessage}</p>
                                  <div className="flex items-center gap-1">
                                    {c.pendingCount > 0 && (
                                      <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono animate-pulse">
                                        {c.pendingCount} pending
                                      </span>
                                    )}
                                    <span className="glow-badge-purple text-[8px] font-bold px-1.5 py-0.5 rounded-full">{c.count}</span>
                                  </div>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Right Pane – Conversation Thread */}
                    <div className="w-[65%] glass-panel rounded-2xl flex flex-col overflow-hidden">
                      {!selectedCrmContact ? (
                        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-10">
                          <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                            <MessageCircle className="w-7 h-7 text-indigo-500" />
                          </div>
                          <h4 className="text-sm font-bold text-gray-800">Select a Client Channel</h4>
                          <p className="text-[10px] text-gray-500 text-center max-w-xs">
                            Choose a client channel from the left panel to review message threads, send queued step emails, or compose direct communications.
                          </p>
                        </div>
                      ) : (
                        <>
                          {/* Thread Header */}
                          <div className="px-5 py-3.5 border-b border-black/5 bg-black/[0.01] flex items-center justify-between">
                            <div>
                              <div className="flex items-center gap-2">
                                <h5 className="text-xs font-bold text-gray-900 font-mono">{selectedCrmContact}</h5>
                                {threadLogs.some((l) => l.status === "pending") && (
                                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 font-mono animate-pulse">
                                    Has Pending Approval
                                  </span>
                                )}
                              </div>
                              <p className="text-[9px] text-gray-500 mt-0.5">{threadLogs.length} messages in history</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  const contactEmail = selectedCrmContact.includes("@") ? selectedCrmContact : "";
                                  setComposeEmailForm({ to: contactEmail, subject: "", message: "", orderId: "", phone: selectedCrmContact });
                                  setShowComposeEmailModal(true);
                                }}
                                className="clay-btn-secondary px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Mail className="w-3 h-3 text-indigo-600" />
                                <span>Email Client</span>
                              </button>
                              <button
                                onClick={() => setSelectedCrmContact(null)}
                                className="text-gray-400 hover:text-gray-600 p-1 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Messages Scroll Area */}
                          <div
                            className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-3.5"
                            ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}
                          >
                            {threadLogs.map((log) => {
                              const isEmail = (log.event || "").startsWith("Email:");
                              const isPending = log.status === "pending";
                              const isDiscarded = log.status === "discarded";
                              const ts = log.sent_at || log.sentAt || log.createdAt || log.created_at
                                ? new Date(log.sent_at || log.sentAt || log.createdAt || log.created_at).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "—";
                              const isSending = crmSendingId === String(log.id);

                              if (isPending) {
                                return (
                                  <div key={log.id} className="rounded-2xl p-4 border-2 border-dashed border-amber-400 bg-amber-50/90 shadow-xs space-y-2">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white font-mono flex items-center gap-1">
                                          <Clock className="w-2.5 h-2.5 animate-spin" /> Draft · Awaiting Your Approval
                                        </span>
                                        <span className="text-[10px] font-bold text-amber-900 font-mono">
                                          {log.event}
                                        </span>
                                      </div>
                                      {(log.order_id || log.orderId) && (
                                        <span className="text-[10px] font-bold font-mono text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                                          #{log.order_id || log.orderId}
                                        </span>
                                      )}
                                    </div>

                                    {log.recipientEmail && (
                                      <div className="text-[10px] text-gray-600 font-mono">
                                        Recipient: <strong>{log.recipientEmail}</strong>
                                      </div>
                                    )}

                                    <div className="bg-white/80 rounded-xl p-3 border border-amber-200">
                                      <p className="text-[11px] text-gray-800 font-mono whitespace-pre-wrap leading-relaxed">
                                        {log.message}
                                      </p>
                                    </div>

                                    <div className="flex items-center justify-between pt-1">
                                      <span className="text-[9px] text-amber-800 font-mono">
                                        Generated by {log.adminUser || log.admin_user || "System"} on {ts}
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={() => handleOpenEmailReview(log)}
                                          className="clay-btn-secondary px-3 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <Edit2 className="w-3 h-3 text-indigo-600" />
                                          <span>Edit Draft</span>
                                        </button>
                                        <button
                                          onClick={() => handleSendPendingEmail(log.id)}
                                          disabled={isSending}
                                          className="clay-btn-primary px-3 py-1 rounded-lg text-[10px] font-bold text-white inline-flex items-center gap-1 shadow-xs cursor-pointer disabled:opacity-50"
                                        >
                                          {isSending ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                                          <span>Send Email</span>
                                        </button>
                                        <button
                                          onClick={() => handleDiscardPendingEmail(log.id)}
                                          className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 border border-red-200 cursor-pointer"
                                          title="Discard this draft (do not send)"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div key={log.id} className="flex flex-col gap-1">
                                  {/* Bubble */}
                                  <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 border ${
                                      isDiscarded
                                        ? "bg-gray-100 border-gray-300 opacity-60"
                                        : isEmail
                                        ? "bg-indigo-50/80 border-indigo-200"
                                        : "bg-emerald-50/80 border-emerald-200"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 mb-1.5">
                                      {isEmail ? (
                                        <Mail className="w-3 h-3 text-indigo-600 flex-shrink-0" />
                                      ) : (
                                        <MessageCircle className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                      )}
                                      <span
                                        className={`text-[9px] font-bold font-mono uppercase tracking-wider ${
                                          isDiscarded ? "text-gray-500" : isEmail ? "text-indigo-700" : "text-emerald-700"
                                        }`}
                                      >
                                        {log.event}
                                      </span>
                                      {isDiscarded && (
                                        <span className="text-[8px] font-bold font-mono uppercase px-1.5 py-0.2 rounded bg-gray-200 text-gray-700">
                                          DISCARDED
                                        </span>
                                      )}
                                      {(log.order_id || log.orderId) && (
                                        <span className="text-[9px] font-bold text-indigo-700 font-mono ml-auto">
                                          #{log.order_id || log.orderId}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-gray-800 font-mono whitespace-pre-wrap leading-relaxed">
                                      {log.message}
                                    </p>
                                  </div>
                                  {/* Timestamp + Admin */}
                                  <div className="flex items-center gap-2 ml-2">
                                    <span className="text-[9px] text-gray-500 font-mono">{ts}</span>
                                    {(log.adminUser || log.admin_user) && (log.adminUser || log.admin_user) !== "System" && (
                                      <span className="text-[8px] text-amber-700 font-mono">· by {log.adminUser || log.admin_user}</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Quick Compose / Reply Footer */}
                          <div className="p-3 border-t border-black/5 bg-black/[0.01] space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Subject: e.g. Update regarding your order..."
                                value={crmThreadSubject}
                                onChange={(e) => setCrmThreadSubject(e.target.value)}
                                className="clay-input flex-1 px-3 py-1.5 rounded-xl text-xs font-mono"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <textarea
                                rows={2}
                                placeholder="Type a message or notification to this client..."
                                value={crmThreadMessage}
                                onChange={(e) => setCrmThreadMessage(e.target.value)}
                                className="clay-input flex-1 px-3 py-1.5 rounded-xl text-xs font-mono resize-none"
                              />
                              <button
                                onClick={async () => {
                                  if (!crmThreadSubject.trim() || !crmThreadMessage.trim()) {
                                    toast.error("Please enter both a subject and a message.");
                                    return;
                                  }
                                  const targetEmail = selectedCrmContact.includes("@")
                                    ? selectedCrmContact
                                    : threadLogs.find((l) => l.recipientEmail)?.recipientEmail || "";
                                  if (!targetEmail) {
                                    toast.error("No recipient email found for this contact. Use 'Compose Email' to specify an email address.");
                                    return;
                                  }
                                  await handleComposeDirectEmail({
                                    to: targetEmail,
                                    subject: crmThreadSubject,
                                    message: crmThreadMessage,
                                    phone: selectedCrmContact,
                                  });
                                  setCrmThreadSubject("");
                                  setCrmThreadMessage("");
                                }}
                                className="clay-btn-primary px-3 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1 shadow-sm cursor-pointer self-end"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Send</span>
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                );
              })()}

              {/* Tab: Newsletter Desk */}
              {activeTab === "newsletter" && (
                <div className="space-y-6">
                  {/* Top Header Card */}
                  <div className="clay-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#6355EE]/10 border border-[#6355EE]/20 flex items-center justify-center text-[#6355EE] shadow-sm">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-extrabold text-[#1C1E23]">
                          Newsletter &amp; Email Subscribers Desk
                        </h4>
                        <p className="text-xs text-[#5A606E] font-medium">
                          Monitor subscribers, view acquisition sources, and export audiences for campaign broadcasts
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => setShowBroadcastModal(true)}
                        className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white cursor-pointer shadow-md"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Compose Broadcast ✦</span>
                      </button>
                      <button
                        onClick={handleExportNewsletterCSV}
                        className="clay-btn-secondary inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#1C1E23] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                      <button
                        onClick={() => fetchData(undefined, false)}
                        className="clay-btn-secondary inline-flex items-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-bold text-[#1C1E23] cursor-pointer"
                        title="Refresh subscribers"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 4 Clay Metric Counters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="clay-card-lavender p-5">
                      <p className="text-xs font-bold text-[#6355EE] uppercase tracking-wider font-mono">Total Audience</p>
                      <p className="text-2xl font-black text-[#1C1E23] mt-1 font-mono">{newsletterStats.total}</p>
                      <p className="text-[11px] text-[#5A606E] mt-1">Lifetime captured emails</p>
                    </div>
                    <div className="clay-card-mint p-5">
                      <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono">Active Subscribers</p>
                      <p className="text-2xl font-black text-emerald-900 mt-1 font-mono">{newsletterStats.active}</p>
                      <p className="text-[11px] text-emerald-800/80 mt-1">Ready for broadcasts</p>
                    </div>
                    <div className="clay-card-sky p-5">
                      <p className="text-xs font-bold text-sky-700 uppercase tracking-wider font-mono">Joined Today</p>
                      <p className="text-2xl font-black text-sky-900 mt-1 font-mono">+{newsletterStats.today}</p>
                      <p className="text-[11px] text-sky-800/80 mt-1">New readers today</p>
                    </div>
                    <div className="clay-card-peach p-5">
                      <p className="text-xs font-bold text-rose-700 uppercase tracking-wider font-mono">Campaigns Sent</p>
                      <p className="text-2xl font-black text-rose-900 mt-1 font-mono">{broadcastsHistory.length}</p>
                      <p className="text-[11px] text-rose-800/80 mt-1">Broadcasts dispatched</p>
                    </div>
                  </div>

                  {/* Sub-tab Navigation */}
                  <div className="flex items-center gap-2 border-b border-[#E8E4DC] pb-3">
                    <button
                      onClick={() => setNewsletterSubTab("subscribers")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        newsletterSubTab === "subscribers"
                          ? "clay-btn-inset-active text-[#533BE6]"
                          : "text-[#5A606E] hover:text-[#1C1E23]"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Active Audience ({newsletterStats.total})</span>
                    </button>
                    <button
                      onClick={() => setNewsletterSubTab("history")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        newsletterSubTab === "history"
                          ? "clay-btn-inset-active text-[#533BE6]"
                          : "text-[#5A606E] hover:text-[#1C1E23]"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Sent Campaigns</span>
                      {broadcastsHistory.length > 0 && (
                        <span className="clay-badge-lavender text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                          {broadcastsHistory.length}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => setNewsletterSubTab("banner")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                        newsletterSubTab === "banner"
                          ? "clay-btn-inset-active text-[#533BE6]"
                          : "text-[#5A606E] hover:text-[#1C1E23]"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Banner &amp; Headline</span>
                    </button>
                  </div>

                  {/* SUB-TAB 1: Active Subscribers */}
                  {newsletterSubTab === "subscribers" && (
                    <div className="space-y-4">
                      {/* Filters & Search Toolbar */}
                      <div className="clay-panel p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="relative flex-1 max-w-md">
                          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767C8C]" />
                          <input
                            type="text"
                            placeholder="Search by subscriber email..."
                            value={newsletterSearch}
                            onChange={(e) => setNewsletterSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white/80 rounded-xl border border-black/5 text-xs text-[#1C1E23] placeholder:text-[#8E94A2] focus:outline-none focus:ring-1 focus:ring-[#6355EE]"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 p-1 bg-white/60 rounded-xl border border-black/5 self-start sm:self-auto">
                          {(["all", "subscribed", "unsubscribed"] as const).map((filter) => (
                            <button
                              key={filter}
                              onClick={() => setNewsletterStatusFilter(filter)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                                newsletterStatusFilter === filter
                                  ? "bg-[#6355EE] text-white shadow-xs"
                                  : "text-[#5A606E] hover:text-[#1C1E23]"
                              }`}
                            >
                              {filter}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Subscribers Table */}
                      <div className="clay-panel overflow-hidden">
                        {filteredNewsletterSubscribers.length === 0 ? (
                          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-[#6355EE]/10 flex items-center justify-center text-[#6355EE]">
                              <Mail className="w-6 h-6" />
                            </div>
                            <h4 className="text-sm font-bold text-[#1C1E23]">No Subscribers Found</h4>
                            <p className="text-xs text-[#5A606E] max-w-sm">
                              {newsletterSearch
                                ? "No subscribers match your search filter."
                                : "Your newsletter audience will populate here as users sign up through the website footer."}
                            </p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-[#EBE6DC] text-[10px] text-[#767C8C] font-extrabold uppercase tracking-wider bg-[#F9F7F2] font-mono">
                                  <th className="py-3.5 px-6">Subscriber</th>
                                  <th className="py-3.5 px-6">Source</th>
                                  <th className="py-3.5 px-6">Status</th>
                                  <th className="py-3.5 px-6">Subscribed Date</th>
                                  <th className="py-3.5 px-6 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#EBE6DC] text-xs font-semibold">
                                {filteredNewsletterSubscribers.map((s) => {
                                  const isSubscribed = s.status === "subscribed";
                                  const subDate = s.createdAt
                                    ? new Date(s.createdAt).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })
                                    : "—";

                                  return (
                                    <tr key={s.id} className="hover:bg-white/60 transition-colors">
                                      <td className="py-4 px-6">
                                        <div className="flex items-center gap-2.5">
                                          <div className="w-7 h-7 rounded-full bg-[#6355EE]/10 flex items-center justify-center text-[#6355EE] font-bold text-xs uppercase">
                                            {s.email.charAt(0)}
                                          </div>
                                          <div>
                                            <p className="font-bold text-[#1C1E23]">{s.email}</p>
                                            <p className="text-[10px] text-[#8E94A2] font-mono">ID: #{s.id}</p>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="py-4 px-6">
                                        <span className="clay-badge-slate text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full">
                                          {s.source || "footer"}
                                        </span>
                                      </td>
                                      <td className="py-4 px-6">
                                        <span
                                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full font-mono tracking-wide ${
                                            isSubscribed ? "clay-badge-emerald" : "clay-badge-rose"
                                          }`}
                                        >
                                          {s.status}
                                        </span>
                                      </td>
                                      <td className="py-4 px-6 text-[#5A606E] font-mono text-[11px]">{subDate}</td>
                                      <td className="py-4 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                          <button
                                            onClick={() => handleToggleSubscriberStatus(s.id, s.status)}
                                            disabled={newsletterActionLoading === String(s.id)}
                                            className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-[#DED8CC] bg-white hover:bg-[#FAF8F5] text-[#1C1E23] transition-colors cursor-pointer disabled:opacity-50"
                                          >
                                            {isSubscribed ? "Unsubscribe" : "Re-subscribe"}
                                          </button>
                                          <button
                                            onClick={() => handleDeleteSubscriber(s.id)}
                                            disabled={newsletterActionLoading === String(s.id)}
                                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                                            title="Delete subscriber"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB 2: Broadcast History */}
                  {newsletterSubTab === "history" && (
                    <div className="space-y-4">
                      {broadcastsHistory.length === 0 ? (
                        <div className="clay-panel p-12 text-center flex flex-col items-center justify-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-[#6355EE]/10 flex items-center justify-center text-[#6355EE]">
                            <Send className="w-6 h-6" />
                          </div>
                          <h4 className="text-base font-bold text-[#1C1E23]">No Broadcasts Sent Yet</h4>
                          <p className="text-xs text-[#5A606E] max-w-sm">
                            Click &ldquo;Compose Broadcast ✦&rdquo; above to create your first newsletter campaign and dispatch it to active subscribers.
                          </p>
                          <button
                            onClick={() => setShowBroadcastModal(true)}
                            className="clay-btn-primary px-4 py-2 rounded-xl text-xs font-bold text-white mt-2"
                          >
                            Compose First Campaign ↗
                          </button>
                        </div>
                      ) : (
                        <div className="grid gap-4">
                          {broadcastsHistory.map((b) => {
                            const bDate = b.sentAt
                              ? new Date(b.sentAt).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "—";

                            return (
                              <div key={b.id} className="clay-card p-5 space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8E4DC] pb-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-lg bg-[#6355EE]/10 flex items-center justify-center text-[#6355EE]">
                                      <Send className="w-3.5 h-3.5" />
                                    </span>
                                    <div>
                                      <h5 className="text-sm font-bold text-[#1C1E23]">{b.subject}</h5>
                                      {b.headline && b.headline !== b.subject && (
                                        <p className="text-xs text-[#5A606E]">{b.headline}</p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 self-start sm:self-auto">
                                    <span className="clay-badge-emerald text-[10px] font-mono font-bold px-2.5 py-1 rounded-full">
                                      {b.recipientCount} Recipients
                                    </span>
                                    <span className="text-[11px] text-[#767C8C] font-mono">{bDate}</span>
                                  </div>
                                </div>
                                <div className="text-xs text-[#4A4843] whitespace-pre-wrap line-clamp-3 bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E4DC]">
                                  {b.bodyText}
                                </div>
                                {b.ctaText && b.ctaUrl && (
                                  <div className="flex items-center gap-2 text-xs text-[#6355EE] font-bold">
                                    <span>CTA Button:</span>
                                    <a
                                      href={b.ctaUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline hover:text-[#533BE6]"
                                    >
                                      {b.ctaText} ({b.ctaUrl})
                                    </a>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* SUB-TAB 3: Banner & Headline Customizer */}
                  {newsletterSubTab === "banner" && (
                    <div className="space-y-6">
                      {/* Top Header Card */}
                      <div className="clay-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="clay-badge-lavender text-[10px] font-bold uppercase font-mono px-2 py-0.5">
                              Live Storefront Banner
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold text-[#1C1E23]">
                            Newsletter Bar Headline &amp; Copy Customizer
                          </h4>
                          <p className="text-xs text-[#5A606E] font-medium">
                            Change the headline, badge, and copy that appear in the newsletter subscription bar across all storefront pages.
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setNewsletterBannerForm({
                                badge: "The CustomWorks Print Club",
                                headline: "Get 10% Off Your First Run + Monthly Print Drops",
                                subtitle: "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
                              });
                              toast.info("Reset to default copy. Click 'Publish Changes Live' to apply.");
                            }}
                            className="clay-btn-secondary px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#1C1E23] cursor-pointer"
                          >
                            Reset Defaults
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveNewsletterBanner}
                            disabled={savingNewsletterBanner}
                            className="clay-btn-primary px-5 py-2.5 rounded-2xl text-xs font-bold text-white cursor-pointer shadow-md inline-flex items-center gap-2 disabled:opacity-60"
                          >
                            {savingNewsletterBanner ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>Publishing...</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Publish Changes Live ✦</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Live Visual Preview matching User's Storefront Screenshot */}
                      <div className="clay-panel p-6">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#767C8C] font-mono">
                            Live Storefront Visual Preview
                          </span>
                          <span className="text-[11px] text-[#6355EE] font-mono font-bold">
                            Interactive Preview
                          </span>
                        </div>
                        
                        {/* Storefront Replica Banner */}
                        <div className="rounded-3xl border border-[#DED8CC] bg-[#EFE9DC]/80 p-6 sm:p-8 shadow-sm">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="max-w-xl">
                              <div className="inline-flex items-center gap-1.5 font-dm-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6355EE] mb-2">
                                <Sparkles className="w-3.5 h-3.5 text-[#6355EE]" />
                                <span>{newsletterBannerForm.badge || "THE CUSTOMWORKS PRINT CLUB"}</span>
                              </div>
                              <h3 className="font-anton uppercase text-2xl sm:text-3xl leading-tight text-[#171715] tracking-tight">
                                {newsletterBannerForm.headline || "GET 10% OFF YOUR FIRST RUN + MONTHLY PRINT DROPS"}
                              </h3>
                              <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] mt-2 leading-relaxed">
                                {newsletterBannerForm.subtitle || "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts."}
                              </p>
                            </div>

                            <div className="w-full lg:max-w-md shrink-0">
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2 sm:bg-white sm:rounded-full sm:p-1.5 sm:border sm:border-[#DED8CC] sm:shadow-inner pointer-events-none opacity-90">
                                <div className="relative flex flex-1 items-center bg-white rounded-2xl sm:rounded-none sm:bg-transparent border border-[#DED8CC] sm:border-0 shadow-xs sm:shadow-none p-1.5 sm:p-0">
                                  <div className="flex items-center pl-3.5 text-[#767C8C]">
                                    <Mail className="w-4 h-4" />
                                  </div>
                                  <span className="w-full px-3 py-2 text-xs sm:text-sm text-[#8C8A84] font-dm-sans">
                                    Enter your email for print drops...
                                  </span>
                                </div>
                                <span className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-[#C9FF00] text-[#171715] font-dm-sans font-bold text-xs px-5 py-3 sm:py-2.5 rounded-2xl sm:rounded-full shrink-0 shadow-sm text-center">
                                  Subscribe ↗
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[#767C8C] mt-2 px-2">
                                <span>✦ Monthly drops only</span>
                                <span>1-click unsubscribe anytime</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Editing Form */}
                      <div className="clay-panel p-6 space-y-5">
                        <h5 className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                          Banner Copy Settings
                        </h5>

                        {/* Headline */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-[#1C1E23]">
                              Newsletter Headline <span className="text-red-500">*</span>
                            </label>
                            <span className="text-[11px] text-[#767C8C] font-mono">
                              {newsletterBannerForm.headline.length} chars
                            </span>
                          </div>
                          <input
                            type="text"
                            value={newsletterBannerForm.headline}
                            onChange={(e) =>
                              setNewsletterBannerForm((prev) => ({ ...prev, headline: e.target.value }))
                            }
                            placeholder="e.g. GET 10% OFF YOUR FIRST RUN + MONTHLY PRINT DROPS"
                            className="clay-input w-full px-4 py-3 text-sm font-bold text-[#1C1E23] rounded-xl uppercase"
                          />
                          <p className="text-[11px] text-[#5A606E] mt-1">
                            Shown in bold uppercase font on the storefront newsletter bar.
                          </p>

                          {/* Quick Headline Presets */}
                          <div className="flex flex-wrap items-center gap-2 mt-2.5">
                            <span className="text-[10px] font-bold text-[#767C8C] uppercase font-mono">Quick Suggestions:</span>
                            {[
                              "GET 10% OFF YOUR FIRST RUN + MONTHLY PRINT DROPS",
                              "GET 15% OFF YOUR FIRST BULK ORDER + STUDIO PERKS",
                              "JOIN 5,000+ CREATIVES FOR EXCLUSIVE MONTHLY PRINT DROPS",
                              "UNLOCK 10% OFF + FRESH PAPER & PACKAGING GUIDES",
                            ].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setNewsletterBannerForm((prev) => ({ ...prev, headline: preset }))}
                                className="text-[10px] font-mono font-bold bg-[#FAF8F5] border border-[#E8E4DC] hover:border-[#6355EE] hover:text-[#6355EE] px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-left"
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Badge / Tagline */}
                        <div>
                          <label className="block text-xs font-bold text-[#1C1E23] mb-1.5">
                            Badge / Club Tagline
                          </label>
                          <input
                            type="text"
                            value={newsletterBannerForm.badge}
                            onChange={(e) =>
                              setNewsletterBannerForm((prev) => ({ ...prev, badge: e.target.value }))
                            }
                            placeholder="e.g. THE CUSTOMWORKS PRINT CLUB"
                            className="clay-input w-full px-4 py-2.5 text-xs font-bold text-[#1C1E23] rounded-xl uppercase tracking-wider"
                          />
                          <p className="text-[11px] text-[#5A606E] mt-1">
                            Small purple eyebrow badge displayed right above the main headline.
                          </p>
                        </div>

                        {/* Subtitle / Value Proposition */}
                        <div>
                          <label className="block text-xs font-bold text-[#1C1E23] mb-1.5">
                            Subtitle / Description
                          </label>
                          <textarea
                            rows={3}
                            value={newsletterBannerForm.subtitle}
                            onChange={(e) =>
                              setNewsletterBannerForm((prev) => ({ ...prev, subtitle: e.target.value }))
                            }
                            placeholder="e.g. Join founders, creative directors, and merch makers receiving fresh paper guides..."
                            className="clay-input w-full px-4 py-2.5 text-xs text-[#1C1E23] rounded-xl resize-none leading-relaxed"
                          />
                          <p className="text-[11px] text-[#5A606E] mt-1">
                            Secondary text explaining the value proposition of subscribing.
                          </p>
                        </div>

                        {/* Action buttons at bottom */}
                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E4DC]">
                          <button
                            type="button"
                            onClick={() => {
                              setNewsletterBannerForm({
                                badge: "The CustomWorks Print Club",
                                headline: "Get 10% Off Your First Run + Monthly Print Drops",
                                subtitle: "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts.",
                              });
                            }}
                            className="clay-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold text-[#1C1E23] cursor-pointer"
                          >
                            Reset Defaults
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveNewsletterBanner}
                            disabled={savingNewsletterBanner}
                            className="clay-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md inline-flex items-center gap-2 disabled:opacity-60"
                          >
                            {savingNewsletterBanner ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>Publishing...</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Publish Changes Live ✦</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Reports & Exports */}
              {activeTab === "reports" && (
                <div className="space-y-6">
                  {/* PDF Report Generator */}
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-5">
                      <Download className="w-5 h-5 text-indigo-400" />
                      <div>
                        <h4 className="text-sm font-bold text-white">PDF Report Generator</h4>
                        <p className="text-[10px] text-gray-400 font-medium">Generate branded PDF reports with filters</p>
                      </div>
                    </div>

                    {/* Filter Controls */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
                      <div>
                        <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1 block font-mono">Report Type</label>
                        <select
                          value={reportType}
                          onChange={(e) => setReportType(e.target.value as any)}
                          className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer"
                        >
                          <option value="orders">Orders</option>
                          <option value="payments">Payments</option>
                          <option value="products">Products</option>
                          <option value="designs">Designs</option>
                          <option value="summary">Full Summary</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1 block font-mono">Date From</label>
                        <input
                          type="date"
                          value={reportDateFrom}
                          onChange={(e) => setReportDateFrom(e.target.value)}
                          className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1 block font-mono">Date To</label>
                        <input
                          type="date"
                          value={reportDateTo}
                          onChange={(e) => setReportDateTo(e.target.value)}
                          className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1 block font-mono">Status Filter</label>
                        <select
                          value={reportStatusFilter}
                          onChange={(e) => setReportStatusFilter(e.target.value)}
                          className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer"
                        >
                          <option value="all">All Statuses</option>
                          <option value="order_received">Order Received</option>
                          <option value="processing">Processing</option>
                          <option value="artwork_review">Artwork Review</option>
                          <option value="approved_for_printing">Approved for Printing</option>
                          <option value="printing_in_progress">Printing</option>
                          <option value="ready_to_ship">Ready to Ship</option>
                          <option value="dispatched">Dispatched</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1 block font-mono">Client Search</label>
                        <input
                          type="text"
                          value={reportClientSearch}
                          onChange={(e) => setReportClientSearch(e.target.value)}
                          placeholder="Filter by name..."
                          className="w-full h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                        />
                      </div>
                    </div>

                    {/* Summary + Generate */}
                    <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] text-gray-400 font-mono">
                          Records: <strong className="text-white">{reportType === 'products' ? products.length : reportType === 'designs' ? designs.length : orders.length}</strong>
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          Range: <strong className="text-white">{reportDateFrom || 'All'} → {reportDateTo || 'Present'}</strong>
                        </span>
                      </div>
                      <button
                        onClick={generatePDF}
                        className="glow-button px-5 py-2 rounded-xl text-xs font-bold cursor-pointer font-mono inline-flex items-center gap-2"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Generate PDF
                      </button>
                    </div>
                  </div>

                  {/* Email Notification Settings */}
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="flex items-center gap-3 mb-5">
                      <Settings className="w-5 h-5 text-indigo-400" />
                      <div>
                        <h4 className="text-sm font-bold text-white">Email Notification Settings</h4>
                        <p className="text-[10px] text-gray-400 font-medium">Toggle automated transactional email dispatches per event</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {/* Global Toggle */}
                      <button
                        onClick={() => toggleEmailSetting('email_notifications_enabled')}
                        className="w-full flex items-center justify-between px-4 py-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <Mail className="w-4 h-4 text-indigo-400" />
                          <div className="text-left">
                            <span className="text-xs font-bold text-white">Global Email Notifications</span>
                            <p className="text-[9px] text-gray-500 mt-0.5">Master switch for all automated email dispatches</p>
                          </div>
                        </div>
                        {emailSettings['email_notifications_enabled'] === 'true' ? (
                          <ToggleRight className="w-6 h-6 text-emerald-400" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-gray-600" />
                        )}
                      </button>

                      {/* Dispatch Control Mode */}
                      <button
                        onClick={() => handleToggleDispatchMode(emailSettings['email_dispatch_mode'] || 'manual')}
                        disabled={emailSettings['email_notifications_enabled'] !== 'true'}
                        className={`w-full flex items-center justify-between px-4 py-3 bg-white/[0.02] border border-white/5 rounded-xl transition-all group ${
                          emailSettings['email_notifications_enabled'] !== 'true'
                            ? 'opacity-40 cursor-not-allowed'
                            : 'hover:bg-white/[0.04] cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          <div className="text-left">
                            <span className="text-xs font-bold text-white">Email Dispatch Control Mode</span>
                            <p className="text-[9px] text-gray-500 mt-0.5">
                              {(emailSettings['email_dispatch_mode'] || 'manual') === 'manual'
                                ? 'Manual Review (Drafts) — step completion queues email drafts for approval in CRM'
                                : 'Instant Auto-Send — emails send directly upon step completion'}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                          (emailSettings['email_dispatch_mode'] || 'manual') === 'manual'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                          {(emailSettings['email_dispatch_mode'] || 'manual') === 'manual' ? 'Drafts / Review' : 'Auto-Send'}
                        </span>
                      </button>

                      <div className="border-t border-white/5 my-3"></div>

                      {/* Per-Event Toggles */}
                      {[
                        { key: 'email_toggle_payment_verified', label: 'Payment Verified', desc: 'When payment is confirmed' },
                        { key: 'email_toggle_payment_rejected', label: 'Payment Rejected', desc: 'When payment verification fails' },
                        { key: 'email_toggle_design_submitted', label: 'Design Submitted for Review', desc: 'When artwork enters review queue' },
                        { key: 'email_toggle_design_approved', label: 'Design Approved', desc: 'When design is approved for production' },
                        { key: 'email_toggle_design_revision', label: 'Design Revision Requested', desc: 'When design changes are needed' },
                        { key: 'email_toggle_revised_ready', label: 'Revised Design Ready', desc: 'When updated design is ready for re-review' },
                        { key: 'email_toggle_status_changed', label: 'Order Status Changed', desc: 'General status transition alerts' },
                        { key: 'email_toggle_completed', label: 'Order Completed/Delivered', desc: 'Final delivery confirmation' },
                      ].map((toggle) => (
                        <button
                          key={toggle.key}
                          onClick={() => toggleEmailSetting(toggle.key)}
                          disabled={emailSettings['email_notifications_enabled'] !== 'true'}
                          className={`w-full flex items-center justify-between px-4 py-2.5 border border-white/5 rounded-xl transition-all ${
                            emailSettings['email_notifications_enabled'] !== 'true'
                              ? 'opacity-40 cursor-not-allowed bg-white/[0.01]'
                              : 'hover:bg-white/[0.04] cursor-pointer bg-white/[0.02]'
                          }`}
                        >
                          <div className="text-left">
                            <span className="text-xs font-semibold text-gray-200">{toggle.label}</span>
                            <p className="text-[9px] text-gray-500 mt-0.5">{toggle.desc}</p>
                          </div>
                          {emailSettings[toggle.key] === 'true' ? (
                            <ToggleRight className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <ToggleLeft className="w-5 h-5 text-gray-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Slide-in Order Details Right Drawer */}
      <AnimatePresence>
        {inspectedOrderId && (
          <>
            {/* Drawer Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectedOrderId(null)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 cursor-pointer"
            />

            {/* Slider Drawer panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 26, stiffness: 210 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-[550px] bg-[#FAF8F5] border-l border-[#E8E4DC] shadow-2xl z-50 flex flex-col justify-between overflow-hidden"
            >
              {/* Drawer Top Header */}
              <div className="h-20 px-6 border-b border-[#E8E4DC] flex items-center justify-between bg-white relative">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#533BE6] to-transparent"></div>
                <h3 className="text-xs font-bold uppercase text-[#1C1E23] tracking-widest inline-flex items-center gap-2 font-mono">
                  <Sliders className="w-4 h-4 text-[#533BE6]" />
                  <span>Order: #{inspectedOrderId}</span>
                </h3>
                <div className="flex items-center gap-2">
                  {!isEditingOrder && inspectedOrder && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingOrder(true);
                        setEditFormOrder(JSON.parse(JSON.stringify(inspectedOrder)));
                      }}
                      className="h-8 px-3 rounded-lg bg-[#533BE6]/10 hover:bg-[#533BE6]/20 border border-[#533BE6]/20 text-[10px] font-bold uppercase text-[#533BE6] cursor-pointer transition-all font-mono"
                    >
                      Edit Order
                    </button>
                  )}
                  <button
                    onClick={() => setInspectedOrderId(null)}
                    className="h-8 w-8 rounded-lg bg-[#FAF8F5] hover:bg-[#E8E4DC] border border-[#E8E4DC] flex items-center justify-center transition-colors cursor-pointer text-[#595F6E] hover:text-[#1C1E23]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[#FAF8F5]">
                {drawerLoading ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-500">
                    <RefreshCw className="w-8 h-8 animate-spin text-[#6366f1]" />
                    <p className="text-[10px] uppercase tracking-wider font-bold font-mono">
                      Syncing order detail registry...
                    </p>
                  </div>
                ) : isEditingOrder && editFormOrder ? (
                  <div className="space-y-6">
                    {/* EDIT MODE FORM */}
                    
                    {/* Section 1: Customer Profile */}
                    <div className="space-y-3 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                        Edit Customer Profile
                      </span>
                      <div className="space-y-2">
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">CUSTOMER NAME</label>
                          <input
                            type="text"
                            value={editFormOrder.customerSnapshot.name}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              customerSnapshot: { ...editFormOrder.customerSnapshot, name: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">CUSTOMER EMAIL</label>
                          <input
                            type="email"
                            value={editFormOrder.customerSnapshot.email}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              customerSnapshot: { ...editFormOrder.customerSnapshot, email: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">CUSTOMER PHONE</label>
                          <input
                            type="text"
                            value={editFormOrder.customerSnapshot.phone}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              customerSnapshot: { ...editFormOrder.customerSnapshot, phone: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-655 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Shipping Destination */}
                    <div className="space-y-3 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                        Edit Shipping Destination
                      </span>
                      <div className="space-y-2">
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">RECIPIENT NAME</label>
                          <input
                            type="text"
                            value={editFormOrder.shippingAddress.name}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              shippingAddress: { ...editFormOrder.shippingAddress, name: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">ADDRESS LINE 1</label>
                          <input
                            type="text"
                            value={editFormOrder.shippingAddress.line1}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              shippingAddress: { ...editFormOrder.shippingAddress, line1: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">ADDRESS LINE 2 (OPTIONAL)</label>
                          <input
                            type="text"
                            value={editFormOrder.shippingAddress.line2 || ""}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              shippingAddress: { ...editFormOrder.shippingAddress, line2: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">PINCODE</label>
                            <input
                              type="text"
                              maxLength={6}
                              placeholder="560001"
                              value={editFormOrder.shippingAddress.pincode}
                              onChange={async (e) => {
                                const cleanPin = e.target.value.replace(/\D/g, "").slice(0, 6);
                                setEditFormOrder((prev) => prev ? ({
                                  ...prev,
                                  shippingAddress: { ...prev.shippingAddress, pincode: cleanPin }
                                }) : null);

                                if (cleanPin.length === 6) {
                                  try {
                                    const res = await fetch(`${API_URL}/pincode/${cleanPin}`);
                                    if (res.ok) {
                                      const data = await res.json();
                                      if (data.success && data.state) {
                                        setEditFormOrder((prev) => prev ? ({
                                          ...prev,
                                          shippingAddress: {
                                            ...prev.shippingAddress,
                                            pincode: cleanPin,
                                            state: data.state,
                                            city: data.city || prev.shippingAddress.city,
                                          }
                                        }) : null);
                                        toast.success(`Auto-filled: ${data.city ? `${data.city}, ` : ""}${data.state}`);
                                      }
                                    }
                                  } catch {}
                                }
                              }}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium font-mono tracking-wider"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">STATE</label>
                            <select
                              value={editFormOrder.shippingAddress.state}
                              onChange={(e) => {
                                const newState = e.target.value;
                                const citiesInState = INDIA_CITIES_BY_STATE[newState] || [];
                                const newCity = citiesInState.includes(editFormOrder.shippingAddress.city)
                                  ? editFormOrder.shippingAddress.city
                                  : (citiesInState[0] || "");
                                setEditFormOrder((prev) => prev ? ({
                                  ...prev,
                                  shippingAddress: { ...prev.shippingAddress, state: newState, city: newCity }
                                }) : null);
                              }}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
                            >
                              <option value="" disabled>Select State</option>
                              {INDIA_STATES.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">CITY</label>
                            <select
                              value={editFormOrder.shippingAddress.city}
                              onChange={(e) => setEditFormOrder((prev) => prev ? ({
                                ...prev,
                                shippingAddress: { ...prev.shippingAddress, city: e.target.value }
                              }) : null)}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
                            >
                              <option value="" disabled>Select City</option>
                              {(() => {
                                const st = editFormOrder.shippingAddress.state;
                                const list = st && INDIA_CITIES_BY_STATE[st] ? [...INDIA_CITIES_BY_STATE[st]] : [];
                                if (editFormOrder.shippingAddress.city && !list.includes(editFormOrder.shippingAddress.city)) {
                                  list.unshift(editFormOrder.shippingAddress.city);
                                }
                                return list.map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ));
                              })()}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Customized Items */}
                    <div className="space-y-4 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                          Edit Customized Items
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const newItems = [...editFormOrder.items, {
                              itemId: `item-${Date.now()}`,
                              productName: "New Product",
                              quantity: 1,
                              unitPrice: 100,
                              variant: "Default Options",
                              designStatus: "pending_approval",
                              customSummary: "",
                              customization: {
                                text: "",
                                placement: "Default",
                                textColor: "Black",
                                fontStyle: "Arial",
                                uploadedImageUrl: "",
                                additionalNotes: ""
                              }
                            }];
                            setEditFormOrder({ ...editFormOrder, items: newItems });
                          }}
                          className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded text-[9px] font-bold text-indigo-400 font-mono cursor-pointer"
                        >
                          + Add Item
                        </button>
                      </div>
                      <div className="space-y-4">
                        {editFormOrder.items.map((item, idx) => (
                          <div key={idx} className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-2 relative">
                            <button
                              type="button"
                              onClick={() => {
                                const newItems = editFormOrder.items.filter((_, i) => i !== idx);
                                setEditFormOrder({ ...editFormOrder, items: newItems });
                              }}
                              className="absolute top-2 right-2 text-gray-500 hover:text-red-400 cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="grid grid-cols-3 gap-2">
                              <div className="col-span-2">
                                <label className="text-[8px] text-gray-500 font-mono block">PRODUCT NAME</label>
                                <input
                                  type="text"
                                  value={item.productName}
                                  onChange={(e) => {
                                    const copy = [...editFormOrder.items];
                                    copy[idx] = { ...copy[idx], productName: e.target.value };
                                    setEditFormOrder({ ...editFormOrder, items: copy });
                                  }}
                                  className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-sans font-medium"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] text-gray-500 font-mono block">QTY</label>
                                <input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const copy = [...editFormOrder.items];
                                    copy[idx] = { ...copy[idx], quantity: parseInt(e.target.value) || 0 };
                                    setEditFormOrder({ ...editFormOrder, items: copy });
                                  }}
                                  className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[8px] text-gray-500 font-mono block">UNIT PRICE (₹)</label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={item.unitPrice}
                                  onChange={(e) => {
                                    const copy = [...editFormOrder.items];
                                    copy[idx] = { ...copy[idx], unitPrice: parseFloat(e.target.value) || 0 };
                                    setEditFormOrder({ ...editFormOrder, items: copy });
                                  }}
                                  className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="text-[8px] text-gray-500 font-mono block">DESIGN STATUS</label>
                                <select
                                  value={item.designStatus || "pending_approval"}
                                  onChange={(e) => {
                                    const copy = [...editFormOrder.items];
                                    copy[idx] = { ...copy[idx], designStatus: e.target.value };
                                    setEditFormOrder({ ...editFormOrder, items: copy });
                                  }}
                                  className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-sans font-medium"
                                >
                                  <option value="pending_approval">Pending Approval</option>
                                  <option value="approved">Approved</option>
                                  <option value="change_requested">Change Requested</option>
                                  <option value="not_required">Not Required</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="text-[8px] text-gray-500 font-mono block">VARIANT DETAILS / CHIPS</label>
                              <input
                                type="text"
                                value={item.variant ? (typeof item.variant === "object" ? JSON.stringify(item.variant) : String(item.variant)) : ""}
                                onChange={(e) => {
                                  const copy = [...editFormOrder.items];
                                  let val: any = e.target.value;
                                  try {
                                    val = JSON.parse(e.target.value);
                                  } catch (err) {}
                                  copy[idx] = { ...copy[idx], variant: val };
                                  setEditFormOrder({ ...editFormOrder, items: copy });
                                }}
                                className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-mono"
                                placeholder="JSON or string options..."
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-gray-500 font-mono block">CUSTOM SUMMARY / SPEC CHIPS</label>
                              <input
                                type="text"
                                value={item.customSummary || ""}
                                onChange={(e) => {
                                  const copy = [...editFormOrder.items];
                                  copy[idx] = { ...copy[idx], customSummary: e.target.value };
                                  setEditFormOrder({ ...editFormOrder, items: copy });
                                }}
                                className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-mono"
                                placeholder="specs: 300 GSM (Standard), double-sided"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-gray-500 font-mono block">DESIGN FILE URLS (COMMA SEPARATED)</label>
                              <input
                                type="text"
                                value={item.customization?.uploadedImageUrl || ""}
                                onChange={(e) => {
                                  const copy = [...editFormOrder.items];
                                  const cust = copy[idx].customization || { placement: "Default", fontStyle: "Arial" };
                                  copy[idx] = {
                                    ...copy[idx],
                                    customization: { ...cust, uploadedImageUrl: e.target.value }
                                  };
                                  setEditFormOrder({ ...editFormOrder, items: copy });
                                }}
                                className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-mono"
                                placeholder="/uploads/temp_designs/temp-hash.png"
                              />
                            </div>
                            <div>
                              <label className="text-[8px] text-gray-500 font-mono block">DESIGN DESCRIPTION</label>
                              <textarea
                                value={item.customization?.additionalNotes || ""}
                                onChange={(e) => {
                                  const copy = [...editFormOrder.items];
                                  const cust = copy[idx].customization || { placement: "Default", fontStyle: "Arial" };
                                  copy[idx] = {
                                    ...copy[idx],
                                    customization: { ...cust, additionalNotes: e.target.value }
                                  };
                                  setEditFormOrder({ ...editFormOrder, items: copy });
                                }}
                                rows={2}
                                className="w-full bg-[#030712] border border-white/5 rounded-lg p-1.5 text-xs text-white font-sans font-medium"
                                placeholder="Additional customer design specs..."
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 4: Ledger Pricing */}
                    <div className="space-y-3 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                          Edit Pricing Ledger
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const sub = editFormOrder.items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
                            const gstVal = Math.round(sub * 0.18 * 100) / 100;
                            const discount = editFormOrder.pricing.discountAmount || 0;
                            const shipping = editFormOrder.pricing.shippingCharge || 0;
                            const total = Math.max(0, sub - discount + gstVal + shipping);
                            
                            setEditFormOrder({
                              ...editFormOrder,
                              pricing: {
                                ...editFormOrder.pricing,
                                subtotal: sub,
                                gst: gstVal,
                                totalAmount: total
                              }
                            });
                            toast.success("Recalculated ledger from items!");
                          }}
                          className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded text-[9px] font-bold text-emerald-400 font-mono cursor-pointer"
                        >
                          Auto-Calculate
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">SUBTOTAL (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormOrder.pricing.subtotal}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, subtotal: parseFloat(e.target.value) || 0 }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">DISCOUNT CODE</label>
                          <input
                            type="text"
                            value={editFormOrder.pricing.discountCode || ""}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, discountCode: e.target.value }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">DISCOUNT AMT (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormOrder.pricing.discountAmount}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, discountAmount: parseFloat(e.target.value) || 0 }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">GST TAX (18%) (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormOrder.pricing.gst}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, gst: parseFloat(e.target.value) || 0 }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">SHIPPING CHARGE (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormOrder.pricing.shippingCharge}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, shippingCharge: parseFloat(e.target.value) || 0 }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-indigo-400 font-bold font-mono block mb-1">GRAND TOTAL (₹)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={editFormOrder.pricing.totalAmount}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              pricing: { ...editFormOrder.pricing, totalAmount: parseFloat(e.target.value) || 0 }
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-indigo-400 font-bold focus:border-indigo-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 5: Order Status & Tracking */}
                    <div className="space-y-3 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                        Edit Order Status & Tracking
                      </span>
                      <div className="space-y-2">
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">ORDER STATUS</label>
                          <select
                            value={editFormOrder.status}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              status: e.target.value as any
                            })}
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                          >
                            <option value="order_received">Order Received</option>
                            <option value="processing">Processing</option>
                            <option value="artwork_review">Artwork Review</option>
                            <option value="approved_for_printing">Approved for Printing</option>
                            <option value="printing_in_progress">Printing in Progress</option>
                            <option value="packed">Packed</option>
                            <option value="ready_to_ship">Ready to Ship</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="delivered">Delivered</option>
                            <option value="returned">Returned</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">TRACKING NUMBER</label>
                          <input
                            type="text"
                            value={editFormOrder.trackingNumber || ""}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              trackingNumber: e.target.value
                            })}
                            placeholder="N/A"
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">TRACKING URL</label>
                          <input
                            type="text"
                            value={editFormOrder.trackingUrl || ""}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              trackingUrl: e.target.value
                            })}
                            placeholder="N/A"
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 6: Invoices & Integrations */}
                    <div className="space-y-3 bg-[#111827]/40 border border-white/5 p-4 rounded-2xl">
                      <span className="text-[9px] font-bold uppercase text-indigo-400 tracking-wider block font-mono">
                        Edit Invoice Integrations
                      </span>
                      <div className="space-y-2">
                        <div>
                          <label className="text-[9px] text-gray-500 font-mono block mb-1">TAX INVOICE PDF URL</label>
                          <input
                            type="text"
                            value={editFormOrder.invoiceUrl || ""}
                            onChange={(e) => setEditFormOrder({
                              ...editFormOrder,
                              invoiceUrl: e.target.value
                            })}
                            placeholder="e.g. /invoices/pdf/CW-00000X.pdf"
                            className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white font-mono placeholder:text-gray-650 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom Save Action Controls */}
                    <div className="flex gap-3 pt-4 border-t border-white/5">
                      <button
                        type="button"
                        onClick={handleSaveOrderEdits}
                        className="flex-1 py-3 bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white uppercase tracking-wider rounded-xl cursor-pointer font-mono"
                      >
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingOrder(false);
                          setEditFormOrder(null);
                        }}
                        className="flex-1 py-3 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 text-xs font-bold text-gray-300 uppercase tracking-wider rounded-xl cursor-pointer font-mono"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : inspectedOrder ? (
                  <>
                    {/* Status Advance Action bar */}
                    <div className="flex gap-3 bg-white p-4 border border-[#E8E4DC] rounded-2xl shadow-sm">
                      {(() => {
                        const workflow = [
                          "order_received",
                          "artwork_review",
                          "approved_for_printing",
                          "printing_in_progress",
                          "ready_to_ship",
                          "dispatched",
                          "delivered"
                        ];
                        const curIdx = workflow.indexOf(inspectedOrder.status);
                        const canAdvance = curIdx !== -1 && curIdx < workflow.length - 1;

                        return canAdvance ? (
                          <button
                            onClick={() => handleAdvanceStatus(inspectedOrder.id, workflow[curIdx + 1])}
                            className="flex-1 bg-[#533BE6] hover:bg-[#432ec7] text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer font-mono shadow-sm transition-all"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Advance: {workflow[curIdx + 1].toUpperCase().replace(/_/g, " ")}</span>
                          </button>
                        ) : (
                          <div className="flex-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 select-none font-mono">
                            <Check className="w-4 h-4" />
                            <span>Fulfillment Completed</span>
                          </div>
                        );
                      })()}

                      {inspectedOrder.payment.status !== "paid" && (
                        <button
                          onClick={() => handleRecordSettlement(inspectedOrder.id)}
                          className="flex-1 bg-white hover:bg-[#FAF8F5] border border-[#E8E4DC] text-[#1C1E23] font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer font-mono shadow-sm transition-all"
                        >
                          <CreditCard className="w-4 h-4 text-[#533BE6]" />
                          <span>Reconcile balance</span>
                        </button>
                      )}
                    </div>

                    {/* Profile and Destination details */}
                    <div className="grid grid-cols-2 gap-6 bg-white border border-[#E8E4DC] p-5 rounded-2xl shadow-sm">
                      <div>
                        <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block mb-2 font-mono">
                          Customer Profile
                        </span>
                        <p className="text-sm font-bold text-[#1C1E23]">{inspectedOrder.customerSnapshot.name}</p>
                        {(inspectedOrder.customerSnapshot as any)?.companyName && (
                          <p className="text-xs text-[#595F6E] font-medium">{(inspectedOrder.customerSnapshot as any).companyName}</p>
                        )}
                        <p className="text-xs text-[#595F6E] mt-1 font-mono">
                          {inspectedOrder.customerSnapshot.email}
                        </p>
                        <p className="text-xs text-[#7E8494] mt-0.5 font-mono">
                          {inspectedOrder.customerSnapshot.phone}
                        </p>
                        {((inspectedOrder.customerSnapshot as any)?.gstin || (inspectedOrder.shippingAddress as any)?.gstin) && (
                          <span className="inline-block mt-2 text-[10px] font-mono font-bold text-[#533BE6] bg-[#533BE6]/10 border border-[#533BE6]/20 px-2 py-0.5 rounded">
                            GSTIN: {(inspectedOrder.customerSnapshot as any)?.gstin || (inspectedOrder.shippingAddress as any)?.gstin}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block mb-2 font-mono">
                          Shipping Destination
                        </span>
                        <p className="text-xs font-bold text-[#1C1E23]">{inspectedOrder.shippingAddress.name}</p>
                        <p className="text-xs text-[#595F6E] leading-relaxed mt-1">
                          {inspectedOrder.shippingAddress.line1}
                          <br />
                          {inspectedOrder.shippingAddress.line2 && (
                            <>
                              {inspectedOrder.shippingAddress.line2}
                              <br />
                            </>
                          )}
                          {inspectedOrder.shippingAddress.city}, {inspectedOrder.shippingAddress.state} —{" "}
                          <span className="font-mono text-[#1C1E23] font-bold">{inspectedOrder.shippingAddress.pincode}</span>
                        </p>
                      </div>
                    </div>

                    {/* Customized product list */}
                    <div className="space-y-3">
                      <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block font-mono">
                        Customized Items
                      </span>
                      {inspectedOrder.items.map((item, index) => {
                        const parsedItem = parseCustomOptions(item);
                        const firstUrl = parsedItem.designFileUrl ? parsedItem.designFileUrl.split(",")[0].trim() : "";
                        const matchedProduct = products.find(p => p.id === (item as any).productId || p.name.toLowerCase() === item.productName?.toLowerCase());
                        const resolvedImg = resolveImageUrl(firstUrl) || (matchedProduct?.images?.[0] ? resolveImageUrl(matchedProduct.images[0]) : null);
                        return (
                          <div
                            key={index}
                            className="bg-white border border-[#E8E4DC] rounded-2xl p-4 flex gap-4 shadow-sm"
                          >
                            <DesignPreviewBox
                              size="sm"
                              firstUrl={firstUrl}
                              prodImg={matchedProduct?.images?.[0]}
                              filename={parsedItem.designFileUploaded}
                              productName={item.productName}
                              onDownload={() => firstUrl && downloadFile(firstUrl, parsedItem.designFileUploaded)}
                              resolveImageUrl={resolveImageUrl}
                            />
                            <div className="flex-1 space-y-1.5 font-mono">
                              <h4 className="text-xs font-bold text-[#1C1E23] font-sans">{item.productName}</h4>
                              <p className="text-[9px] text-[#595F6E] font-semibold uppercase tracking-wider">
                                Qty: {item.quantity} × {formatINR(item.unitPrice)}
                              </p>
                              
                              <div className="text-[10px] bg-[#FAF8F5] p-3 rounded-xl border border-[#E8E4DC] text-[#1C1E23] mt-2 space-y-2">
                                {parsedItem.needsDesignHelp && (
                                  <div className="bg-amber-50 border border-amber-300/80 rounded-xl p-2.5 flex items-center gap-2 text-amber-950 font-bold text-xs font-sans">
                                    <HelpCircle size={15} className="text-amber-600 shrink-0" />
                                    <span>Client requested design assistance / adjustment</span>
                                  </div>
                                )}
                                <div className="flex justify-between items-center border-b border-[#E8E4DC] pb-1.5">
                                  <span className="text-[#595F6E] font-bold">QUANTITY:</span>
                                  <span className="text-[#1C1E23] font-bold">{parsedItem.quantity} pcs</span>
                                </div>
                                <div className="flex justify-between items-start border-b border-[#E8E4DC] pb-1.5">
                                  <span className="text-[#595F6E] font-bold shrink-0">TYPE:</span>
                                  <span className="text-[#1C1E23] font-semibold text-right max-w-[70%] break-words">{parsedItem.type}</span>
                                </div>
                                <div className="flex flex-col items-start gap-2 border-b border-[#E8E4DC] pb-1.5">
                                  <span className="text-[#595F6E] font-bold shrink-0">DESIGN FILES:</span>
                                  {parsedItem.designFileUrl ? (
                                    <div className="flex flex-col gap-1.5 w-full">
                                      {(() => {
                                        const urls = parsedItem.designFileUrl.split(",").map(u => u.trim());
                                        const filenames = parsedItem.designFileUploaded.split(",").map(f => f.trim());
                                        return urls.map((url, idx) => {
                                          const filename = filenames[idx] || url.split("/").pop() || "Design File";
                                          return (
                                            <button
                                              key={idx}
                                              type="button"
                                              onClick={() => downloadFile(url, filename)}
                                              className="flex items-center gap-2 text-[#533BE6] bg-white border border-[#533BE6]/20 font-bold hover:bg-[#533BE6]/10 px-2.5 py-1.5 rounded-lg transition-colors break-all text-left text-xs"
                                            >
                                              <FileDown size={12} className="shrink-0 text-[#533BE6]" />
                                              <span className="break-all">{filename}</span>
                                            </button>
                                          );
                                        });
                                      })()}
                                      {parsedItem.designFileUrl.includes(",") && (
                                        <button
                                          type="button"
                                          onClick={async () => {
                                            const urls = parsedItem.designFileUrl.split(",").map(u => u.trim());
                                            const filenames = parsedItem.designFileUploaded.split(",").map(f => f.trim());
                                            for (let idx = 0; idx < urls.length; idx++) {
                                              const filename = filenames[idx] || urls[idx].split("/").pop() || "design-file";
                                              await downloadFile(urls[idx], filename);
                                              if (idx < urls.length - 1) await new Promise(r => setTimeout(r, 500));
                                            }
                                          }}
                                          className="flex items-center gap-1.5 mt-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-300 w-fit cursor-pointer"
                                        >
                                          <FileDown size={10} />
                                          Download All ({parsedItem.designFileUrl.split(",").length} files)
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[#7E8494] font-medium italic text-xs break-all">{parsedItem.designFileUploaded}</span>
                                  )}
                                </div>
                                <div className="border-b border-[#E8E4DC] pb-1.5">
                                  <span className="text-[#595F6E] font-bold block mb-1">DESIGN DESCRIPTION:</span>
                                  <p className="text-xs text-[#2A2E37] bg-white p-2.5 rounded-lg border border-[#E8E4DC] italic font-medium">
                                    &quot;{parsedItem.designDescription}&quot;
                                  </p>
                                </div>
                                <div className="flex justify-between items-center pt-0.5">
                                  <span className="text-[#595F6E] font-bold">DESIGN STATUS:</span>
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                    item.designStatus === "approved"
                                      ? "clay-badge-emerald text-emerald-800"
                                      : item.designStatus === "change_requested"
                                      ? "clay-badge-amber text-amber-800"
                                      : "clay-badge-lavender text-[#533BE6]"
                                  }`}>
                                    {(item.designStatus || "pending_approval").replace(/_/g, " ")}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Reconcile details calculations pricing */}
                    <div className="bg-white border border-[#E8E4DC] p-5 rounded-2xl space-y-3.5 font-mono shadow-sm">
                      <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block">
                        Ledger Pricing Statement
                      </span>
                      <div className="space-y-2 text-xs font-semibold text-[#595F6E]">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="text-[#1C1E23] font-bold">{formatINR(inspectedOrder.pricing.subtotal)}</span>
                        </div>
                        {inspectedOrder.pricing.discountAmount > 0 && (
                          <div className="flex justify-between text-[#533BE6] font-bold">
                            <span>Discount (applied {inspectedOrder.pricing.discountCode})</span>
                            <span>-{formatINR(inspectedOrder.pricing.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>GST (18% applied tax)</span>
                          <span className="text-[#1C1E23] font-bold">{formatINR(inspectedOrder.pricing.gst)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping charges</span>
                          <span className="text-[#1C1E23] font-bold">
                            {formatINR(inspectedOrder.pricing.shippingCharge)}
                          </span>
                        </div>
                        <div className="h-px bg-[#E8E4DC] my-2"></div>
                        <div className="flex justify-between text-[#1C1E23] font-bold text-sm">
                          <span>Invoice Grand Total</span>
                          <span className="text-[#533BE6] font-black">
                            {formatINR(inspectedOrder.pricing.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status history log timeline */}
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block font-mono">
                        Ledger Tracking Timeline Logs
                      </span>
                      <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 space-y-4 shadow-sm">
                        {inspectedOrder.statusHistory.map((h, i) => {
                          const d = new Date(h.changedAt);
                          const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d
                            .getHours()
                            .toString()
                            .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
                          return (
                            <div
                              key={i}
                              className="relative pl-6 pb-4 last:pb-0 border-l border-[#E8E4DC]"
                            >
                              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-[#533BE6]/20 border border-[#533BE6]"></div>
                              <p className="text-xs font-bold text-[#1C1E23] capitalize leading-none">
                                {h.status.replace(/_/g, " ")}
                              </p>
                              <p className="text-[10px] text-[#595F6E] font-semibold mt-1 font-mono">
                                {dStr} — Logged by: <span className="text-[#533BE6] font-bold">{h.changedBy}</span>
                              </p>
                              <p className="text-xs text-[#595F6E] mt-1.5 italic font-medium">
                                &quot;{h.note || "Status updated."}&quot;
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Notes addition internally */}
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold uppercase text-[#595F6E] tracking-wider block font-mono">
                        CRM Internal Operator Notes
                      </span>
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Log internal operator details..."
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleAddNote(inspectedOrder.id);
                              }
                            }}
                            className="flex-1 bg-white border border-[#E8E4DC] rounded-xl px-4 py-3 text-xs text-[#1C1E23] placeholder-[#7E8494] focus:outline-none focus:border-[#533BE6] shadow-sm"
                          />
                          <button
                            onClick={() => handleAddNote(inspectedOrder.id)}
                            className="bg-[#533BE6] hover:bg-[#432ec7] text-white font-bold text-xs uppercase tracking-widest px-5 rounded-xl cursor-pointer font-mono shadow-sm transition-all"
                          >
                            Log
                          </button>
                        </div>
                        <div className="space-y-2.5 max-h-48 overflow-y-auto">
                          {inspectedOrder.adminNotes.length === 0 ? (
                            <p className="text-xs text-[#7E8494] italic p-3 text-center bg-white border border-[#E8E4DC] rounded-xl">
                              No operator details logged yet.
                            </p>
                          ) : (
                            inspectedOrder.adminNotes.map((n, i) => {
                              const d = new Date(n.addedAt);
                              const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d
                                .getHours()
                                .toString()
                                .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
                              return (
                                <div
                                  key={i}
                                  className="bg-white border border-[#E8E4DC] rounded-xl p-3 space-y-1.5 shadow-sm"
                                >
                                  <div className="flex justify-between font-mono text-[9px]">
                                    <span className="font-bold text-[#533BE6] uppercase">
                                      {n.addedBy}
                                    </span>
                                    <span className="text-[#595F6E] font-semibold">{dStr}</span>
                                  </div>
                                  <p className="text-xs text-[#1C1E23] font-medium italic">&quot;{n.note}&quot;</p>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-center text-gray-500 font-mono">Order not found.</p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modal: Design Approval Revision Details */}
      <AnimatePresence>
        {revisionTarget && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRevisionTarget(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />

            {/* Modal Card content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="glass-panel rounded-2xl w-full max-w-[480px] p-6 shadow-2xl relative overflow-hidden z-10"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-rose-500"></div>

              <div className="flex justify-between items-center mb-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white inline-flex items-center gap-2 font-mono">
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                  <span>Request design revision</span>
                </h4>
                <button
                  onClick={() => setRevisionTarget(null)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Log the specific alignment revision coordinates or textual tweaks required. This instruction set
                  will be dispatched directly to the customer&apos;s portal dashboard.
                </p>

                <div>
                  <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                    Revision instructions
                  </label>
                  <textarea
                    id="revisionReasonText"
                    required
                    rows={4}
                    value={revisionReason}
                    onChange={(e) => setRevisionReason(e.target.value)}
                    placeholder="e.g. Please align the text centered on the chest block, keeping within raw bounding constraints..."
                    className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 font-medium resize-none font-sans"
                  ></textarea>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setRevisionTarget(null)}
                    className="px-4 py-2 bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitRevision}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all duration-300 cursor-pointer font-mono"
                  >
                    Dispatch Request
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal: Comprehensive Product Registry Studio & Live Storefront Simulator */}
      <AnimatePresence>
        {productModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-2 sm:p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProductModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              className="bg-[#F6F3ED] border border-[#E8E4DC] rounded-3xl w-full max-w-[1380px] h-[92vh] shadow-[0_25px_60px_rgba(0,0,0,0.25)] relative overflow-hidden z-10 flex flex-col"
            >
              {/* Studio Header Bar */}
              <div className="px-6 py-4 border-b border-[#E8E4DC] bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white border border-[#E8E4DC] shadow-sm flex items-center justify-center text-[#473BBA]">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#1C1E23] tracking-tight">
                        {editingProduct ? `Edit Product: ${editingProduct.name}` : "Register New Catalog Product"}
                      </h3>
                      <span className="clay-badge-lavender text-[9px] font-bold uppercase font-mono px-2 py-0.5">
                        Dynamic Studio
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7A7E89] font-medium">
                      All pricing, images, specifications &amp; wholesale volume tiers update the live website immediately
                    </p>
                  </div>
                </div>

                {/* View Mode & Storefront Link Buttons */}
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center bg-[#EFECE6] p-1 rounded-xl gap-1 text-[11px] font-mono font-bold">
                    <button
                      type="button"
                      onClick={() => setPreviewModalMode("split")}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        previewModalMode === "split"
                          ? "bg-white text-[#1C1E23] shadow-sm"
                          : "text-[#595F6E] hover:text-[#1C1E23]"
                      }`}
                    >
                      Dual View
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewModalMode("editor")}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        previewModalMode === "editor"
                          ? "bg-white text-[#1C1E23] shadow-sm"
                          : "text-[#595F6E] hover:text-[#1C1E23]"
                      }`}
                    >
                      Editor Only
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewModalMode("preview")}
                      className={`px-3 py-1.5 rounded-lg transition-all ${
                        previewModalMode === "preview"
                          ? "bg-white text-[#1C1E23] shadow-sm"
                          : "text-[#595F6E] hover:text-[#1C1E23]"
                      }`}
                    >
                      Storefront Preview
                    </button>
                  </div>

                  {prodForm.slug && (
                    <a
                      href={`http://localhost:3000/products/${prodForm.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="clay-btn-secondary px-3 py-1.5 rounded-xl text-[11px] font-bold font-mono text-[#473BBA] inline-flex items-center gap-1.5 hover:opacity-80"
                      title="Open product page on storefront in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Live Website</span>
                    </a>
                  )}

                  <button
                    onClick={() => setProductModalOpen(false)}
                    className="w-8 h-8 rounded-xl bg-white border border-[#E8E4DC] text-[#7A7E89] hover:text-[#1C1E23] flex items-center justify-center cursor-pointer shadow-sm ml-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Main Dual-Pane Body */}
              <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                {/* LEFT PANE: ADMINISTRATOR DYNAMIC EDITOR */}
                {(previewModalMode === "split" || previewModalMode === "editor") && (
                  <div
                    className={`${
                      previewModalMode === "editor" ? "lg:col-span-12" : "lg:col-span-7"
                    } h-full overflow-y-auto p-6 space-y-6 border-r border-[#E8E4DC] bg-[#FAF8F5]`}
                  >
                    {/* Navigation Tabs */}
                    <div className="flex items-center gap-2 border-b border-[#E8E4DC] pb-3 text-xs font-mono font-bold overflow-x-auto">
                      {[
                        { id: "general", label: "General Details" },
                        { id: "pricing", label: "Wholesale Tiers & Pricing" },
                        { id: "options", label: `Specifications & Options (${prodForm.options?.length || 0})` },
                        { id: "assets", label: "Media Gallery" },
                        { id: "specs", label: "Specs & Copy" },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setProdFormTab(tab.id as any)}
                          className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                            prodFormTab === tab.id
                              ? "clay-btn-inset-active text-[#473BBA] font-extrabold shadow-inner"
                              : "text-[#595F6E] hover:text-[#1C1E23] hover:bg-white/50"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <form id="productRegistryForm" onSubmit={handleSaveProduct} className="space-y-6">
                      {/* TAB 1: GENERAL DETAILS */}
                      {prodFormTab === "general" && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Product Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={prodForm.name}
                              onChange={(e) => {
                                const newName = e.target.value;
                                setProdForm((prev) => ({
                                  ...prev,
                                  name: newName,
                                  slug: prev.slug || newName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                                }));
                              }}
                              placeholder="e.g. Classic Oversized Heavyweight Tee"
                              className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-sans"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Storefront URL Slug *
                              </label>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-[11px]">
                                  /products/
                                </span>
                                <input
                                  type="text"
                                  required
                                  value={prodForm.slug}
                                  onChange={(e) => setProdForm({ ...prodForm, slug: e.target.value })}
                                  placeholder="visiting-card-300gsm"
                                  className="w-full clay-input pl-22 pr-4 py-2.5 text-xs text-[#1C1E23] font-mono"
                                />
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider font-mono">
                                  Primary Category *
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProductModalOpen(false);
                                    setActiveTab("store_config");
                                    setStoreConfigSubTab("categories");
                                  }}
                                  className="text-[10px] text-[#473BBA] hover:underline font-mono font-bold cursor-pointer"
                                  title="Open Categories Manager"
                                >
                                  + Edit Categories
                                </button>
                              </div>
                              <select
                                value={prodForm.category}
                                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono cursor-pointer font-bold"
                              >
                                {categoriesList.filter(c => c.active).map(c => (
                                  <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                                {prodForm.category && !categoriesList.some(c => c.name === prodForm.category) && (
                                  <option value={prodForm.category}>{prodForm.category}</option>
                                )}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Promotional Badge
                              </label>
                              <input
                                type="text"
                                value={prodForm.badge}
                                onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                                placeholder="e.g. Bestseller, Opening Sale"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-sans"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Customizer Engine
                              </label>
                              <select
                                value={prodForm.customizerType}
                                onChange={(e) => setProdForm({ ...prodForm, customizerType: e.target.value })}
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono cursor-pointer"
                              >
                                <option value="standard-tiers">Standard Volume Tiers</option>
                                <option value="business-cards">Business Cards Matrix</option>
                                <option value="apparel">Apparel &amp; Uniforms</option>
                                <option value="banners">Banners &amp; Signage</option>
                                <option value="lanyards">Lanyards &amp; IDs</option>
                                <option value="email-quote-only">Enquiry / Quote Only</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Product GST % Rate
                              </label>
                              <select
                                value={prodForm.gstRate}
                                onChange={(e) => setProdForm({ ...prodForm, gstRate: e.target.value })}
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono cursor-pointer font-bold"
                              >
                                <option value="18">18% (Standard Print &amp; Merch)</option>
                                <option value="12">12% (Apparel &amp; Uniforms)</option>
                                <option value="5">5% (Essential Paper &amp; Books)</option>
                                <option value="0">0% (GST Exempt / Nil)</option>
                                <option value="28">28% (Luxury Goods)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Catalog Status
                              </label>
                              <select
                                value={prodForm.status}
                                onChange={(e) =>
                                  setProdForm({ ...prodForm, status: e.target.value as "Active" | "Draft" | "Archived" })
                                }
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono cursor-pointer font-bold"
                              >
                                <option value="Active">ACTIVE IN CATALOG</option>
                                <option value="Draft">DRAFT / HIDDEN</option>
                                <option value="Archived">ARCHIVED / DISCONTINUED</option>
                              </select>
                            </div>
                          </div>

                          {/* Quick Specification Configurator Shortcut */}
                          <div className="p-4 bg-white border border-[#E8E4DC] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-[#473BBA]/10 text-[#473BBA] flex items-center justify-center shrink-0">
                                <Sliders className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-xs font-bold font-mono text-[#1C1E23] block">
                                  Specifications &amp; Finishes ({prodForm.options?.length || 0} active)
                                </span>
                                <span className="text-[11px] text-[#595F6E] block font-sans">
                                  {prodForm.options && prodForm.options.length > 0
                                    ? `Includes: ${prodForm.options.map(o => o.name).join(", ")}`
                                    : "Choose Size, Color, Print Type, Paper GSM, Corners, or manual custom specs"}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setProdFormTab("options")}
                              className="px-3.5 py-2 rounded-xl bg-[#473BBA] hover:bg-[#3B30A0] text-white text-xs font-mono font-bold transition-all cursor-pointer shrink-0 shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
                            >
                              <span>Configure Specifications &rarr;</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* TAB 2: WHOLESALE TIERS & PRICING */}
                      {prodFormTab === "pricing" && (
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Base Price (₹) *
                              </label>
                              <input
                                type="number"
                                required
                                min={0}
                                step="any"
                                value={prodForm.price}
                                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                                placeholder="149"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Strikethrough Price (₹)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={prodForm.originalPrice}
                                onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                                placeholder="199"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#7A7E89] font-mono"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                MOQ (Min Units) *
                              </label>
                              <input
                                type="number"
                                required
                                min={1}
                                value={prodForm.moq}
                                onChange={(e) => setProdForm({ ...prodForm, moq: e.target.value })}
                                placeholder="50"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Increment Step *
                              </label>
                              <input
                                type="number"
                                required
                                min={1}
                                value={prodForm.increment}
                                onChange={(e) => setProdForm({ ...prodForm, increment: e.target.value })}
                                placeholder="1"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                Raw Stock Count
                              </label>
                              <input
                                type="number"
                                required
                                min={0}
                                value={prodForm.stock}
                                onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                                placeholder="150"
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                                GST Rate (%) *
                              </label>
                              <select
                                value={prodForm.gstRate}
                                onChange={(e) => setProdForm({ ...prodForm, gstRate: e.target.value })}
                                className="w-full clay-input px-3 py-2.5 text-xs text-[#1C1E23] font-mono cursor-pointer font-bold"
                              >
                                <option value="18">18% (Print/Merch)</option>
                                <option value="12">12% (Apparel/Wear)</option>
                                <option value="5">5% (Paper/Books)</option>
                                <option value="0">0% (Nil / Exempt)</option>
                                <option value="28">28% (Luxury)</option>
                              </select>
                            </div>
                          </div>

                          {/* Dynamic Wholesale Tiers Section */}
                          <div className="clay-card p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h5 className="text-xs font-extrabold text-[#1C1E23] tracking-tight">
                                  Wholesale Volume Tier Matrix
                                </h5>
                                <p className="text-[10px] text-[#595F6E]">
                                  Progressive bulk price breaks. When customers increase quantity, the rate drops dynamically.
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const base = Number(prodForm.price) || 100;
                                    const moq = Number(prodForm.moq) || 50;
                                    const generated: PriceTier[] = [
                                      { min: moq, max: Math.max(moq * 2 - 1, moq), price: Math.round(base * 100) / 100 },
                                      { min: moq * 2, max: Math.max(moq * 5 - 1, moq * 2), price: Math.round(base * 0.9 * 100) / 100 },
                                      { min: moq * 5, max: Math.max(moq * 10 - 1, moq * 5), price: Math.round(base * 0.8 * 100) / 100 },
                                      { min: moq * 10, max: 999999, price: Math.round(base * 0.7 * 100) / 100 },
                                    ];
                                    setProdForm((prev) => ({ ...prev, priceTiers: generated }));
                                    toast.success("Standard 4-tier volume curve generated!");
                                  }}
                                  className="clay-btn-secondary px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold text-[#473BBA]"
                                >
                                  Auto-Generate Curve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const lastTier = prodForm.priceTiers[prodForm.priceTiers.length - 1];
                                    const newMin = lastTier ? (lastTier.max === 999999 ? lastTier.min * 2 : lastTier.max + 1) : (Number(prodForm.moq) || 50);
                                    const newMax = newMin * 2;
                                    const newPrice = lastTier ? Math.round(lastTier.price * 0.9 * 100) / 100 : (Number(prodForm.price) || 100);
                                    setProdForm((prev) => ({
                                      ...prev,
                                      priceTiers: [...prev.priceTiers, { min: newMin, max: newMax, price: newPrice }],
                                    }));
                                  }}
                                  className="clay-btn-primary px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>Add Tier</span>
                                </button>
                              </div>
                            </div>

                            {/* Tiers List */}
                            <div className="space-y-2 pt-2">
                              {prodForm.priceTiers.length === 0 ? (
                                <div className="text-center py-6 text-[#7A7E89] text-xs font-mono">
                                  No wholesale tiers configured. Flat base price ({formatINR(Number(prodForm.price) || 0)}) will apply across all volumes.
                                </div>
                              ) : (
                                prodForm.priceTiers.map((tier, idx) => {
                                  const base = Number(prodForm.price) || tier.price;
                                  const discount = base > 0 ? Math.round(((base - tier.price) / base) * 100) : 0;
                                  return (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-2 bg-white/70 p-2.5 rounded-xl border border-[#E8E4DC] text-xs font-mono"
                                    >
                                      <span className="w-6 text-center font-bold text-[#7A7E89]">#{idx + 1}</span>
                                      <div className="flex items-center gap-1.5 flex-1">
                                        <div className="flex-1">
                                          <span className="text-[9px] text-[#7A7E89] block font-sans">Min Qty</span>
                                          <input
                                            type="number"
                                            value={tier.min}
                                            onChange={(e) => {
                                              const updated = [...prodForm.priceTiers];
                                              updated[idx] = { ...updated[idx], min: Number(e.target.value) };
                                              setProdForm({ ...prodForm, priceTiers: updated });
                                            }}
                                            className="w-full clay-input px-2 py-1 text-xs font-mono"
                                          />
                                        </div>
                                        <span className="text-[#7A7E89] pt-3">-</span>
                                        <div className="flex-1">
                                          <span className="text-[9px] text-[#7A7E89] block font-sans">Max Qty</span>
                                          <input
                                            type="number"
                                            value={tier.max === 999999 ? 99999 : tier.max}
                                            onChange={(e) => {
                                              const updated = [...prodForm.priceTiers];
                                              updated[idx] = { ...updated[idx], max: Number(e.target.value) };
                                              setProdForm({ ...prodForm, priceTiers: updated });
                                            }}
                                            className="w-full clay-input px-2 py-1 text-xs font-mono"
                                          />
                                        </div>
                                        <div className="flex-1">
                                          <span className="text-[9px] text-[#7A7E89] block font-sans">Rate (₹/unit)</span>
                                          <input
                                            type="number"
                                            step="any"
                                            value={tier.price}
                                            onChange={(e) => {
                                              const updated = [...prodForm.priceTiers];
                                              updated[idx] = { ...updated[idx], price: Number(e.target.value) };
                                              setProdForm({ ...prodForm, priceTiers: updated });
                                            }}
                                            className="w-full clay-input px-2 py-1 text-xs font-mono font-extrabold text-[#1C1E23]"
                                          />
                                        </div>
                                      </div>

                                      <div className="w-20 text-center shrink-0">
                                        {discount > 0 ? (
                                          <span className="clay-badge-mint text-[9px] font-bold px-1.5 py-0.5">
                                            -{discount}% off
                                          </span>
                                        ) : (
                                          <span className="text-[10px] text-[#7A7E89]">Base</span>
                                        )}
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          const updated = prodForm.priceTiers.filter((_, i) => i !== idx);
                                          setProdForm({ ...prodForm, priceTiers: updated });
                                        }}
                                        className="text-[#7A7E89] hover:text-rose-500 p-1.5 cursor-pointer"
                                        title="Remove tier"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TAB: SPECIFICATION OPTIONS & FINISHES */}
                      {prodFormTab === "options" && (
                        <div className="space-y-6">
                          {/* Options Header & Presets Bar */}
                          <div className="clay-card p-5 bg-[#FAF8F5] border border-[#E8E4DC] rounded-2xl space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <Sliders className="w-4 h-4 text-[#473BBA]" />
                                  <h5 className="text-xs font-black text-[#1C1E23] tracking-tight font-mono uppercase">
                                    Product Specification Matrix &amp; Finishes
                                  </h5>
                                  <span className="clay-badge-mint text-[9px] font-bold font-mono px-2 py-0.5">
                                    {prodForm.options?.length || 0} Configured
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#595F6E] mt-0.5 font-sans">
                                  Specify the exact options (Size, Color, Print Type, Paper GSM, Corners, etc.) or add custom specifications.
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={handleAddOptionGroup}
                                className="clay-btn-primary px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shadow-sm self-start md:self-auto"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>+ Custom Specification (Manual)</span>
                              </button>
                            </div>

                            {/* Quick Add Specification Pills */}
                            <div className="pt-2 border-t border-[#E8E4DC] space-y-2">
                              <span className="text-[10px] font-bold uppercase font-mono text-[#7A7E89] block">
                                Quick Add Standard Specification Groups:
                              </span>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {[
                                  { key: "size", label: "+ Size (S-3XL)", icon: "📏" },
                                  { key: "color", label: "+ Color Swatches", icon: "🎨" },
                                  { key: "print_type", label: "+ Print Position / Method", icon: "🖨️" },
                                  { key: "gsm", label: "+ Paper GSM", icon: "📄" },
                                  { key: "sides", label: "+ Print Sides", icon: "📑" },
                                  { key: "finish", label: "+ Corners Finish", icon: "✂️" },
                                  { key: "lamination", label: "+ Lamination / Coating", icon: "✨" },
                                  { key: "material", label: "+ Fabric / Material", icon: "🧵" },
                                ].map((spec) => (
                                  <button
                                    key={spec.key}
                                    type="button"
                                    onClick={() => handleAppendPresetSpec(spec.key)}
                                    className="px-2.5 py-1.5 rounded-lg border border-[#D5D0C7] bg-white hover:border-[#473BBA] hover:text-[#473BBA] text-[11px] font-mono font-semibold text-[#1C1E23] transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                                  >
                                    <span>{spec.icon}</span>
                                    <span>{spec.label}</span>
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Category Matrix Templates */}
                            <div className="pt-2 border-t border-[#E8E4DC] flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase font-mono text-[#7A7E89]">
                                Or Preload Full Category Matrix:
                              </span>
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("apparel")}
                                  className="px-2.5 py-1 rounded-lg border border-[#D5D0C7] bg-[#F5F2EC] hover:bg-white text-[10px] font-mono font-bold text-[#1C1E23] cursor-pointer transition-all"
                                >
                                  👕 Apparel (Size+Color+Print)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("cards")}
                                  className="px-2.5 py-1 rounded-lg border border-[#D5D0C7] bg-[#F5F2EC] hover:bg-white text-[10px] font-mono font-bold text-[#1C1E23] cursor-pointer transition-all"
                                >
                                  💳 Visiting Cards (GSM+Sides+Corners)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("stickers")}
                                  className="px-2.5 py-1 rounded-lg border border-[#D5D0C7] bg-[#F5F2EC] hover:bg-white text-[10px] font-mono font-bold text-[#1C1E23] cursor-pointer transition-all"
                                >
                                  🏷️ Stickers &amp; Labels
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("banners")}
                                  className="px-2.5 py-1 rounded-lg border border-[#D5D0C7] bg-[#F5F2EC] hover:bg-white text-[10px] font-mono font-bold text-[#1C1E23] cursor-pointer transition-all"
                                >
                                  🚩 Banners &amp; Flex
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Groups List */}
                          {(!prodForm.options || prodForm.options.length === 0) ? (
                            <div className="p-8 text-center bg-white rounded-2xl border-2 border-dashed border-[#E8E4DC] space-y-4">
                              <div className="w-12 h-12 rounded-2xl bg-[#473BBA]/10 text-[#473BBA] mx-auto flex items-center justify-center">
                                <Sliders className="w-6 h-6" />
                              </div>
                              <div className="max-w-md mx-auto space-y-1">
                                <h6 className="text-sm font-black text-[#1C1E23] font-mono">No Specifications Configured</h6>
                                <p className="text-xs text-[#595F6E] font-sans">
                                  Use the quick add buttons above to pick standard specifications (Size, Color, Print Type, GSM, Corners) or create a custom manual specification.
                                </p>
                              </div>
                              <div className="flex items-center justify-center gap-3 pt-1 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("apparel")}
                                  className="px-3.5 py-2 rounded-xl border border-[#D5D0C7] bg-[#FAF8F5] text-xs font-mono font-bold text-[#1C1E23] hover:bg-white transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                  <span>👕 Preload Apparel Specs</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLoadCategoryPreset("cards")}
                                  className="px-3.5 py-2 rounded-xl border border-[#D5D0C7] bg-[#FAF8F5] text-xs font-mono font-bold text-[#1C1E23] hover:bg-white transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                  <span>💳 Preload Visiting Card Specs</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={handleAddOptionGroup}
                                  className="clay-btn-primary px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-sm"
                                >
                                  <Plus className="w-4 h-4" />
                                  <span>+ Create Manual Specification</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {prodForm.options.map((opt, optIdx) => (
                                <div
                                  key={optIdx}
                                  className="clay-card p-5 space-y-4 bg-white border border-[#E8E4DC] rounded-2xl shadow-sm"
                                >
                                  {/* Group Header */}
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E4DC]">
                                    <div className="flex items-center gap-2">
                                      <span className="clay-badge-mint text-[10px] font-mono font-extrabold px-2.5 py-1">
                                        SPEC #{optIdx + 1}
                                      </span>
                                      <span className="text-xs font-black text-[#1C1E23] font-mono uppercase tracking-wide">
                                        {opt.name || `Option Group ${optIdx + 1}`}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveOptionGroup(optIdx)}
                                        className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border border-transparent hover:border-rose-200"
                                        title="Delete specification group"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Remove Group</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* Group Configuration Fields */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1 font-mono">
                                        Display Name (Client Facing) *
                                      </label>
                                      <input
                                        type="text"
                                        value={opt.name || ""}
                                        onChange={(e) => handleUpdateOptionGroup(optIdx, "name", e.target.value)}
                                        placeholder="e.g. Paper GSM, Print Sides, Corners Finish"
                                        className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23] font-sans font-semibold"
                                      />
                                    </div>

                                    <div>
                                      <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1 font-mono">
                                        Option Key / Code (Unique Identifier) *
                                      </label>
                                      <input
                                        type="text"
                                        value={opt.key || ""}
                                        onChange={(e) => handleUpdateOptionGroup(optIdx, "key", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                                        placeholder="e.g. gsm, sides, finish, lamination"
                                        className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23] font-mono"
                                      />
                                    </div>
                                  </div>

                                  {/* Choices / Selection Pills */}
                                  <div className="space-y-2 pt-1">
                                    <div className="flex items-center justify-between">
                                      <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider font-mono">
                                        Selectable Choices / Pills ({opt.choices?.length || 0})
                                      </label>
                                      <span className="text-[10px] text-[#7A7E89] font-mono">
                                        Default selection is indicated by the checkmark pill
                                      </span>
                                    </div>

                                    <div className="space-y-2">
                                      {opt.choices?.map((choice, choiceIdx) => {
                                        const isDefault = opt.defaultValue === choice.value;
                                        return (
                                          <div
                                            key={choiceIdx}
                                            className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-2 transition-all ${
                                              isDefault
                                                ? "bg-[#FAF8F5] border-[#473BBA]/30 shadow-xs"
                                                : "bg-[#FAFAFA] border-[#E8E4DC]"
                                            }`}
                                          >
                                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2">
                                              {/* Choice Label */}
                                              <div className="sm:col-span-6">
                                                <input
                                                  type="text"
                                                  value={choice.label || ""}
                                                  onChange={(e) => handleUpdateChoice(optIdx, choiceIdx, "label", e.target.value)}
                                                  placeholder="Choice Label (e.g. 300 GSM Standard)"
                                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2.5 py-1.5 text-xs text-[#1C1E23] font-medium"
                                                />
                                              </div>

                                              {/* Choice Value */}
                                              <div className="sm:col-span-3">
                                                <input
                                                  type="text"
                                                  value={choice.value || ""}
                                                  onChange={(e) => handleUpdateChoice(optIdx, choiceIdx, "value", e.target.value)}
                                                  placeholder="Value (e.g. 300gsm)"
                                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2.5 py-1.5 text-xs text-[#1C1E23] font-mono"
                                                />
                                              </div>

                                              {/* Price Adjustment */}
                                              <div className="sm:col-span-3 flex items-center gap-1">
                                                <span className="text-[11px] font-mono text-[#7A7E89]">+₹</span>
                                                <input
                                                  type="number"
                                                  step="0.01"
                                                  min="0"
                                                  value={choice.priceAdj !== undefined ? choice.priceAdj : 0}
                                                  onChange={(e) => handleUpdateChoice(optIdx, choiceIdx, "priceAdj", parseFloat(e.target.value) || 0)}
                                                  placeholder="0.00"
                                                  className="w-full bg-white border border-[#E8E4DC] rounded-lg px-2 py-1.5 text-xs text-[#1C1E23] font-mono"
                                                  title="Additional unit price in ₹ for this selection"
                                                />
                                              </div>
                                            </div>

                                            {/* Default Toggle & Delete Buttons */}
                                            <div className="flex items-center gap-1.5 justify-end">
                                              <button
                                                type="button"
                                                onClick={() => handleSetDefaultChoice(optIdx, choice.value)}
                                                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                                  isDefault
                                                    ? "bg-[#473BBA] text-white shadow-xs"
                                                    : "bg-white text-[#595F6E] border border-[#E8E4DC] hover:text-[#1C1E23] hover:border-[#1C1E23]"
                                                }`}
                                                title={isDefault ? "Current default selection" : "Set as default selection"}
                                              >
                                                <Check className={`w-3 h-3 ${isDefault ? "text-white" : "text-[#7A7E89]"}`} />
                                                <span>{isDefault ? "Default" : "Make Default"}</span>
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => handleRemoveChoice(optIdx, choiceIdx)}
                                                disabled={(opt.choices?.length || 0) <= 1}
                                                className="w-7 h-7 rounded-lg border border-[#E8E4DC] bg-white flex items-center justify-center text-rose-500 hover:text-rose-700 hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                                                title="Remove this choice"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>

                                    {/* Add Choice Button */}
                                    <div className="pt-1">
                                      <button
                                        type="button"
                                        onClick={() => handleAddChoice(optIdx)}
                                        className="px-3 py-1.5 rounded-xl border border-dashed border-[#B8B4AC] bg-[#FAF8F5] text-xs font-mono font-bold text-[#473BBA] hover:bg-white hover:border-[#473BBA] transition-all cursor-pointer flex items-center gap-1.5"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Add Choice to &quot;{opt.name || "Specification"}&quot;</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 3: MEDIA ASSETS */}
                      {prodFormTab === "assets" && (
                        <div className="space-y-5">
                          {/* Database Media Upload Card */}
                          <div className="clay-card p-4 space-y-3 bg-[#FAF8F5]">
                            <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-2.5">
                              <div>
                                <h5 className="text-xs font-extrabold text-[#1C1E23] tracking-tight font-mono uppercase">
                                  Database Image Storage (PostgreSQL)
                                </h5>
                                <p className="text-[11px] text-[#595F6E] font-sans">
                                  Upload images directly to Neon Postgres. Bytes are kept in the database instead of local disk.
                                </p>
                              </div>
                              <span className="clay-badge-mint text-[9px] font-bold font-mono px-2 py-0.5">
                                Database BYTEA
                              </span>
                            </div>

                            <div className="flex flex-col sm:flex-row items-center gap-3">
                              <input
                                type="file"
                                accept="image/webp,image/png,image/jpeg,image/svg+xml"
                                disabled={imageUploading}
                                className="hidden"
                                id="dbProductImageInput"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    handleUploadProductImageToDatabase(e.target.files[0]);
                                    e.target.value = "";
                                  }
                                }}
                              />
                              <label
                                htmlFor="dbProductImageInput"
                                className={`clay-btn-primary px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto ${
                                  imageUploading ? "opacity-60 cursor-not-allowed" : ""
                                }`}
                              >
                                <Upload className="w-4 h-4" />
                                <span>{imageUploading ? "Saving to Database..." : "Upload Image to Database"}</span>
                              </label>

                              <span className="text-[10px] text-[#7A7E89] font-mono">
                                Max 15MB • WebP, PNG, JPG, SVG
                              </span>
                            </div>
                          </div>

                          {/* Image URL / Database Key Append bar */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Or Link Custom / Database Image URL
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={newImageUrlInput}
                                onChange={(e) => setNewImageUrlInput(e.target.value)}
                                placeholder="Paste link, e.g. /api/products/images/card-1 or https://..."
                                className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!newImageUrlInput.trim()) return;
                                  const currentList = (prodForm.images || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
                                  currentList.push(newImageUrlInput.trim());
                                  setProdForm({ ...prodForm, images: currentList.join(", ") });
                                  setNewImageUrlInput("");
                                  toast.success("Image URL added to gallery!");
                                }}
                                className="clay-btn-primary px-4 py-2 text-xs font-mono font-bold shrink-0 flex items-center gap-1.5"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </button>
                            </div>
                          </div>

                          {/* Visual Gallery Grid */}
                          <div className="clay-card p-4 space-y-3">
                            <h5 className="text-xs font-extrabold text-[#1C1E23] tracking-tight">
                              Current Gallery Assets ({(prodForm.images || "").split(/[\n,]+/).filter(Boolean).length})
                            </h5>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {(prodForm.images || "")
                                .split(/[\n,]+/)
                                .map((s) => s.trim())
                                .filter(Boolean)
                                .map((imgUrl, imgIdx) => {
                                  const isPrimary = imgIdx === 0;
                                  const isDatabaseImage = imgUrl.includes("/images/") || imgUrl.startsWith("data:");
                                  const resolvedDisplayUrl = resolveProductImageUrl(imgUrl);
                                  return (
                                    <div
                                      key={imgIdx}
                                      className={`relative bg-white rounded-2xl border p-2 flex flex-col items-center group ${
                                        isPrimary ? "border-[#6355EE] ring-2 ring-[#6355EE]/20 shadow-sm" : "border-[#E8E4DC]"
                                      }`}
                                    >
                                      <div className="w-full h-24 rounded-xl overflow-hidden bg-[#FAF8F5] relative flex items-center justify-center mb-2">
                                        <img
                                          src={resolvedDisplayUrl || PRODUCT_PLACEHOLDER_ICON}
                                          alt={`Product photo ${imgIdx + 1}`}
                                          className="w-full h-full object-contain p-1"
                                          crossOrigin="anonymous"
                                          onError={handleProductImgError}
                                        />
                                        <div className="absolute top-1 left-1 flex flex-col gap-1">
                                          {isPrimary && (
                                            <span className="clay-badge-lavender text-[9px] font-bold font-mono px-1.5 py-0.2">
                                              PRIMARY
                                            </span>
                                          )}
                                          {isDatabaseImage && (
                                            <span className="clay-badge-mint text-[8px] font-bold font-mono px-1 py-0.2">
                                              DB
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      <p className="text-[9px] text-[#7A7E89] font-mono truncate w-full mb-1" title={imgUrl}>
                                        {imgUrl}
                                      </p>

                                      <div className="flex items-center justify-between w-full pt-1 border-t border-[#E8E4DC]">
                                        {!isPrimary && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const list = (prodForm.images || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
                                              const target = list.splice(imgIdx, 1)[0];
                                              list.unshift(target);
                                              setProdForm({ ...prodForm, images: list.join(", ") });
                                              setPreviewActiveImage(0);
                                            }}
                                            className="text-[9px] font-bold text-[#473BBA] hover:underline font-mono"
                                          >
                                            Make Primary
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const list = (prodForm.images || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
                                            list.splice(imgIdx, 1);
                                            setProdForm({ ...prodForm, images: list.join(", ") });
                                            if (previewActiveImage >= list.length) setPreviewActiveImage(0);
                                          }}
                                          className="text-[#7A7E89] hover:text-rose-500 p-1 ml-auto cursor-pointer"
                                          title="Remove photo"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>

                          {/* Raw Textarea Fallback */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Raw Comma or Line-Separated URLs
                            </label>
                            <textarea
                              value={prodForm.images}
                              onChange={(e) => setProdForm({ ...prodForm, images: e.target.value })}
                              rows={3}
                              className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono resize-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* TAB 4: SPECS & COPY */}
                      {prodFormTab === "specs" && (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Detailed Description
                            </label>
                            <textarea
                              value={prodForm.description}
                              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                              placeholder="Product features, materials, and selling points..."
                              rows={4}
                              className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-sans resize-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Specifications (Bullet Points or Attributes)
                            </label>
                            <textarea
                              value={prodForm.specifications}
                              onChange={(e) => setProdForm({ ...prodForm, specifications: e.target.value })}
                              placeholder="• Material: 350 GSM Matte Cardstock&#10;• Size: 3.5 x 2 inches&#10;• Finish: Velvet Soft-Touch"
                              rows={3}
                              className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-mono resize-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase text-[#595F6E] tracking-wider mb-1.5 font-mono">
                              Customer Artwork Upload Instructions
                            </label>
                            <textarea
                              value={prodForm.uploadRequirements}
                              onChange={(e) => setProdForm({ ...prodForm, uploadRequirements: e.target.value })}
                              placeholder="Minimum 300 DPI, Vector PDF / AI / High-res PNG with transparent background."
                              rows={2}
                              className="w-full clay-input px-4 py-2.5 text-xs text-[#1C1E23] font-sans resize-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* Save Action Footer */}
                      <div className="flex items-center justify-between pt-4 border-t border-[#E8E4DC]">
                        <button
                          type="button"
                          onClick={() => setProductModalOpen(false)}
                          className="clay-btn-secondary px-4 py-2 rounded-xl text-xs font-bold font-mono text-[#595F6E]"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={prodSaving}
                          className="clay-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {prodSaving ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              <span>Save &amp; Sync to Website</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* RIGHT PANE: REAL WEBSITE PAGE LIVE STOREFRONT SIMULATOR */}
                {(previewModalMode === "split" || previewModalMode === "preview") && (() => {
                  const imageList = (prodForm.images || "").split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
                  const activeImg = resolveProductImageUrl(imageList[previewActiveImage] || imageList[0]);

                  // Calculate active wholesale tier for current simulator quantity
                  let activeTier = prodForm.priceTiers.find((t) => previewQty >= t.min && previewQty <= t.max);
                  if (!activeTier && prodForm.priceTiers.length > 0) {
                    if (previewQty < prodForm.priceTiers[0].min) {
                      activeTier = prodForm.priceTiers[0];
                    } else {
                      activeTier = prodForm.priceTiers[prodForm.priceTiers.length - 1];
                    }
                  }
                  const baseRate = Number(prodForm.price) || 0;
                  const currentRate = activeTier ? activeTier.price : baseRate;
                  const originalPriceNum = Number(prodForm.originalPrice) || (baseRate * 1.35);
                  const discountPct = baseRate > 0 && currentRate < baseRate 
                    ? Math.round(((baseRate - currentRate) / baseRate) * 100) 
                    : 0;
                  const orderTotal = currentRate * previewQty;

                  return (
                    <div
                      className={`${
                        previewModalMode === "preview" ? "lg:col-span-12" : "lg:col-span-5"
                      } h-full overflow-y-auto p-6 bg-white space-y-6 select-none`}
                    >
                      {/* Storefront Mirror Banner */}
                      <div className="bg-[#FAF8F5] border border-[#E8E4DC] p-3 rounded-2xl flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span className="font-extrabold text-[#1C1E23]">Storefront Simulator</span>
                          <span className="text-[10px] text-[#7A7E89] hidden sm:inline">• Live website mirror</span>
                        </div>
                        <span className="text-[10px] font-bold text-[#473BBA] uppercase">Interactive Mode</span>
                      </div>

                      {/* Storefront Breadcrumbs */}
                      <div className="text-[11px] text-[#7A7E89] font-mono flex items-center gap-1.5 flex-wrap">
                        <span>Home</span>
                        <span>/</span>
                        <span>Shop</span>
                        <span>/</span>
                        <span className="text-[#473BBA] font-bold">{prodForm.category}</span>
                        <span>/</span>
                        <span className="text-[#1C1E23] font-semibold truncate max-w-[150px]">{prodForm.name || "Untitled Product"}</span>
                      </div>

                      {/* Storefront Main Image Gallery Showcase */}
                      <div className="space-y-3">
                        <div className="w-full h-64 sm:h-72 rounded-2xl bg-[#FAF8F5] border border-[#E8E4DC] overflow-hidden relative flex items-center justify-center p-4">
                          <img
                            src={activeImg || PRODUCT_PLACEHOLDER_ICON}
                            alt="Storefront photo preview"
                            className="w-full h-full object-contain"
                            crossOrigin="anonymous"
                            onError={handleProductImgError}
                          />
                          {prodForm.badge && (
                            <span className="absolute top-3 left-3 bg-[#1C1E23] text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider font-mono shadow-md">
                              {prodForm.badge}
                            </span>
                          )}
                        </div>

                        {/* Interactive Thumbnails */}
                        {imageList.length > 1 && (
                          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                            {imageList.map((img, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setPreviewActiveImage(i)}
                                className={`w-14 h-14 rounded-xl border shrink-0 bg-[#FAF8F5] overflow-hidden p-1 transition-all ${
                                  previewActiveImage === i
                                    ? "border-[#473BBA] ring-2 ring-[#473BBA]/20 shadow-sm"
                                    : "border-[#E8E4DC] opacity-70 hover:opacity-100"
                                }`}
                              >
                                <img
                                  src={resolveProductImageUrl(img) || PRODUCT_PLACEHOLDER_ICON}
                                  alt={`Thumbnail ${i + 1}`}
                                  className="w-full h-full object-contain"
                                  crossOrigin="anonymous"
                                  onError={handleProductImgError}
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Storefront Title & Ratings */}
                      <div>
                        <h4 className="text-xl font-black text-[#1C1E23] tracking-tight mb-1 font-sans">
                          {prodForm.name || "Product Name Preview"}
                        </h4>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="flex text-amber-400">
                            {"★".repeat(5)}
                          </div>
                          <span className="font-bold text-[#1C1E23]">4.9</span>
                          <span className="text-[#7A7E89] text-[11px]">(128+ verified corporate reviews)</span>
                        </div>
                      </div>

                      {/* Storefront Dynamic Price Breakdown */}
                      <div className="p-4 rounded-2xl bg-[#F9F7F2] border border-[#E8E4DC] space-y-1">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-2xl font-black text-[#1C1E23] font-mono">
                            {formatINR(currentRate)}
                          </span>
                          <span className="text-xs text-[#7A7E89] font-mono">/ unit</span>
                          {originalPriceNum > currentRate && (
                            <span className="text-xs text-[#7A7E89] line-through font-mono">
                              {formatINR(originalPriceNum)}
                            </span>
                          )}
                          {discountPct > 0 && (
                            <span className="clay-badge-mint text-[10px] font-extrabold font-mono px-2 py-0.5">
                              SAVE {discountPct}% BULK
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#595F6E] font-medium">
                          Inclusive of all GST. Volume discount dynamically applied based on selected units.
                        </p>
                      </div>

                      {/* Live Wholesale Volume Tiers Matrix */}
                      {prodForm.priceTiers.length > 0 && (
                        <div className="space-y-2">
                          <label className="block text-[11px] font-extrabold uppercase text-[#1C1E23] tracking-wide font-mono">
                            Wholesale Volume Pricing Tiers
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {prodForm.priceTiers.map((t, idx) => {
                              const isTierActive = previewQty >= t.min && (previewQty <= t.max || idx === prodForm.priceTiers.length - 1);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setPreviewQty(t.min)}
                                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer font-mono ${
                                    isTierActive
                                      ? "bg-[#FAF8F5] border-[#473BBA] ring-2 ring-[#473BBA]/20 shadow-sm"
                                      : "bg-white border-[#E8E4DC] hover:border-[#1C1E23]"
                                  }`}
                                >
                                  <div className="text-[10px] text-[#7A7E89]">
                                    {t.min} - {t.max === 999999 ? "Unlimited" : t.max} units
                                  </div>
                                  <div className="text-xs font-extrabold text-[#1C1E23] mt-0.5">
                                    {formatINR(t.price)}
                                    <span className="text-[9px] font-normal text-[#7A7E89]"> /ea</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Live Dynamic Specification Selections Preview */}
                      {prodForm.options && prodForm.options.length > 0 && (
                        <div className="space-y-3 pt-2 border-t border-[#E8E4DC]">
                          {prodForm.options.map((opt, optIdx) => (
                            <div key={optIdx} className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <label className="text-[11px] font-extrabold uppercase text-[#1C1E23] tracking-wide font-mono">
                                  {opt.name || `Specification ${optIdx + 1}`}
                                </label>
                                <span className="text-[10px] font-mono text-[#7A7E89]">
                                  Default: {opt.defaultValue || opt.choices?.[0]?.value || "None"}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {opt.choices?.map((c, cIdx) => {
                                  const isSelected = opt.defaultValue === c.value || (!opt.defaultValue && cIdx === 0);
                                  return (
                                    <div
                                      key={cIdx}
                                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border ${
                                        isSelected
                                          ? "bg-[#1C1E23] text-white border-[#1C1E23] shadow-xs"
                                          : "bg-white text-[#595F6E] border-[#E8E4DC]"
                                      }`}
                                    >
                                      <span>{c.label}</span>
                                      {c.priceAdj && Number(c.priceAdj) > 0 ? (
                                        <span className={`ml-1 text-[10px] ${isSelected ? "text-amber-300" : "text-[#473BBA]"}`}>
                                          (+₹{Number(c.priceAdj).toFixed(2)})
                                        </span>
                                      ) : null}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Storefront Quantity Simulator & Order Value */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-extrabold uppercase text-[#1C1E23] font-mono">
                            Simulated Order Quantity
                          </label>
                          <span className="text-[10px] font-mono text-[#7A7E89]">
                            MOQ: {prodForm.moq || 1} units {Number(prodForm.increment) > 1 ? `· Step: ${prodForm.increment}` : ""}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-[#E8E4DC] rounded-xl overflow-hidden bg-[#FAF8F5]">
                            <button
                              type="button"
                              onClick={() => setPreviewQty((prev) => Math.max(Number(prodForm.moq) || 1, prev - (Number(prodForm.increment) || 1)))}
                              className="w-10 h-10 flex items-center justify-center font-bold text-lg hover:bg-white text-[#1C1E23]"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={Number(prodForm.moq) || 1}
                              step={Number(prodForm.increment) || 1}
                              value={previewQty}
                              onChange={(e) => setPreviewQty(Math.max(1, Number(e.target.value)))}
                              className="w-16 h-10 text-center font-mono font-extrabold text-sm border-x border-[#E8E4DC] bg-white text-[#1C1E23]"
                            />
                            <button
                              type="button"
                              onClick={() => setPreviewQty((prev) => prev + (Number(prodForm.increment) || 1))}
                              className="w-10 h-10 flex items-center justify-center font-bold text-lg hover:bg-white text-[#1C1E23]"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex-1 text-right">
                            <span className="text-[10px] text-[#7A7E89] block font-mono">Total Estimated Spend</span>
                            <span className="text-lg font-black text-[#1C1E23] font-mono">
                              {formatINR(orderTotal)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Storefront CTA Buttons Preview */}
                      <div className="space-y-2 pt-2">
                        <button
                          type="button"
                          className="w-full h-11 bg-[#1C1E23] text-white rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#33353D] transition-colors"
                        >
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Customise &amp; Upload Artwork</span>
                        </button>
                        <button
                          type="button"
                          className="w-full h-10 border border-[#E8E4DC] rounded-xl text-xs font-bold text-[#595F6E] hover:text-[#1C1E23] hover:bg-[#FAF8F5] transition-colors"
                        >
                          Request Corporate Sample Pack
                        </button>
                      </div>

                      {/* Storefront Trust Badges */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E8E4DC] text-[10px] text-[#595F6E] font-medium text-center">
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <Truck className="w-4 h-4 mx-auto mb-1 text-[#473BBA]" />
                          <span>Free Express Delivery</span>
                        </div>
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                          <span>Pantone Color Match</span>
                        </div>
                        <div className="p-2 bg-[#FAF8F5] rounded-xl">
                          <Tag className="w-4 h-4 mx-auto mb-1 text-amber-600" />
                          <span>Instant GST Invoice</span>
                        </div>
                      </div>

                      {/* Storefront Description Preview */}
                      {prodForm.description && (
                        <div className="space-y-1.5 pt-2 border-t border-[#E8E4DC]">
                          <span className="text-[10px] font-extrabold uppercase font-mono text-[#7A7E89]">Overview</span>
                          <p className="text-xs text-[#595F6E] leading-relaxed whitespace-pre-line font-sans">
                            {prodForm.description}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
        {/* Change Password Modal */}
        {showChangePassword && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-[#0b0f19] border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
              
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Change Password</h3>
                <button
                  onClick={() => {
                    setShowChangePassword(false);
                    setChangePasswordError("");
                    setChangePasswordSuccess("");
                    setCurrentPassword("");
                    setNewPasswordState("");
                    setConfirmNewPassword("");
                  }}
                  className="p-1 rounded-full text-gray-500 hover:text-white hover:bg-white/5 transition-all"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                {changePasswordError && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl p-3 flex items-center gap-2">
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{changePasswordError}</span>
                  </div>
                )}

                {changePasswordSuccess && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl p-3 flex items-center gap-2">
                    <Check size={14} className="shrink-0" />
                    <span>{changePasswordSuccess}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-650 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPasswordState}
                    onChange={(e) => setNewPasswordState(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-650 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-gray-400">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-650 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setChangePasswordError("");
                      setChangePasswordSuccess("");
                      setCurrentPassword("");
                      setNewPasswordState("");
                      setConfirmNewPassword("");
                    }}
                    className="px-4 py-2 bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={changePasswordLoading}
                    className="glow-button px-5 py-2 rounded-xl text-xs font-bold cursor-pointer font-mono disabled:opacity-55"
                  >
                    {changePasswordLoading ? "Saving..." : "Change Password"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Storefront Testimonial Edit / Create Modal */}
        {testimonialModalOpen && (
          <div className="fixed inset-0 bg-[#1C1E23]/50 backdrop-blur-sm z-[120] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="clay-card w-full max-w-xl p-6 sm:p-7 space-y-5 max-h-[92vh] overflow-y-auto relative my-auto shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1C1E23]">
                      {editingTestimonial ? "Edit Customer Testimonial & Logo" : "Add Storefront Testimonial"}
                    </h3>
                    <p className="text-[11px] text-[#595F6E] font-medium font-sans">
                      Updates appear dynamically on the live homepage marquee.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTestimonialModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8E4DC]/50 hover:bg-[#E8E4DC] flex items-center justify-center text-[#595F6E] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!testimonialForm.name.trim() || !testimonialForm.review.trim()) {
                    toast.error("Please provide at least a customer name and quote text.");
                    return;
                  }
                  let updatedList: TestimonialItem[];
                  if (editingTestimonial) {
                    updatedList = testimonialsList.map((item) =>
                      item.id === editingTestimonial.id ? { ...testimonialForm, id: item.id } : item
                    );
                  } else {
                    const newItem: TestimonialItem = {
                      ...testimonialForm,
                      id: testimonialForm.id || `test-${Date.now()}`,
                    };
                    updatedList = [newItem, ...testimonialsList];
                  }
                  setTestimonialModalOpen(false);
                  await handleSaveTestimonialsToStorefront(updatedList);
                }}
                className="space-y-4"
              >
                {/* Customer Name & Role in 2 columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                      Customer / Client Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={testimonialForm.name}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                      placeholder="e.g. Dr. Sandeep Kumar"
                      className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                      Role / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      value={testimonialForm.role}
                      onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                      placeholder="e.g. Faculty Coordinator / IIT Bombay"
                      className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                    />
                  </div>
                </div>

                {/* Rating & Active Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                      Star Rating ({testimonialForm.rating} Stars)
                    </label>
                    <div className="flex items-center gap-1.5 bg-[#F2EFE8] px-3 py-2 rounded-xl border border-[#E8E4DC]">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setTestimonialForm({ ...testimonialForm, rating: starVal })}
                          className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star
                            size={18}
                            className={
                              starVal <= (testimonialForm.rating || 5)
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300 fill-transparent"
                            }
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                      Storefront Visibility
                    </label>
                    <label className="flex items-center gap-3 bg-[#F2EFE8] px-3.5 py-2 rounded-xl border border-[#E8E4DC] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={testimonialForm.active !== false}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, active: e.target.checked })}
                        className="w-4 h-4 accent-[#473BBA] rounded cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-[#1C1E23]">
                        {testimonialForm.active !== false ? "Visible on Live Website" : "Hidden (Draft)"}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Review Text */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                    Testimonial Quote / Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={testimonialForm.review}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, review: e.target.value })}
                    placeholder="Enter what the customer said about Custom Works products, printing, and service..."
                    className="w-full clay-input p-3 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans resize-none leading-relaxed"
                  />
                </div>

                {/* Avatar / Brand Logo Section */}
                <div className="space-y-3 pt-2 border-t border-[#E8E4DC]">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                      Client Logo or Avatar
                    </label>
                    <span className="text-[10px] text-[#7A7E89] font-mono">
                      Upload Logo File or Paste Image URL
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-[#E8E4DC] shadow-sm flex items-center justify-center shrink-0 overflow-hidden relative">
                      {testimonialForm.avatarUrl ? (
                        <img
                          src={testimonialForm.avatarUrl}
                          alt="Logo Preview"
                          className="w-full h-full object-contain p-1.5"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/customer list/1.webp";
                          }}
                        />
                      ) : (
                        <span className="text-[10px] font-mono text-[#7A7E89] text-center px-1">No Logo</span>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <label className="clay-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold font-mono text-[#473BBA] hover:text-[#382E9B] cursor-pointer inline-flex items-center gap-1.5 border border-[#473BBA]/20">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{testimonialLogoUploading ? "Uploading..." : "Upload Logo File"}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={handleUploadTestimonialLogo}
                            disabled={testimonialLogoUploading}
                          />
                        </label>
                        {testimonialForm.avatarUrl && (
                          <button
                            type="button"
                            onClick={() => setTestimonialForm({ ...testimonialForm, avatarUrl: "" })}
                            className="px-2.5 py-2 text-xs text-red-500 hover:text-red-700 font-mono font-bold cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={testimonialForm.avatarUrl || ""}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, avatarUrl: e.target.value })}
                        placeholder="Paste image URL (https://...) or upload file above"
                        className="w-full clay-input px-3.5 py-2 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                      />
                    </div>
                  </div>
                </div>

                {/* Modal Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E4DC]">
                  <button
                    type="button"
                    onClick={() => setTestimonialModalOpen(false)}
                    className="clay-btn-secondary px-4 py-2 rounded-xl text-xs font-bold font-mono text-[#595F6E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={cmsSaving}
                    className="clay-btn-primary px-5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{cmsSaving ? "Saving..." : editingTestimonial ? "Update & Publish" : "Add & Publish"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Social Media Channel Modal */}
        {socialModalOpen && (
          <div className="fixed inset-0 bg-[#1C1E23]/50 backdrop-blur-sm z-[120] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="clay-card w-full max-w-lg p-6 sm:p-7 space-y-5 my-auto shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-500">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#1C1E23]">
                      {editingSocial ? "Edit Social Media Channel" : "Add New Social Media"}
                    </h3>
                    <p className="text-[11px] text-[#595F6E] font-medium font-sans">
                      Connect your brand channels directly to the storefront footer and contact hub.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSocialModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#E8E4DC]/50 hover:bg-[#E8E4DC] flex items-center justify-center text-[#595F6E] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!socialForm.platform.trim() || !socialForm.url.trim()) {
                    toast.error("Please provide both a platform name and destination link.");
                    return;
                  }
                  let updatedSocials: SocialMediaItem[];
                  if (editingSocial) {
                    updatedSocials = linksForm.socials.map((s) =>
                      s.id === editingSocial.id ? { ...socialForm, id: s.id } : s
                    );
                  } else {
                    const newSocial: SocialMediaItem = {
                      ...socialForm,
                      id: socialForm.id || `soc-${Date.now()}`,
                    };
                    updatedSocials = [...linksForm.socials, newSocial];
                  }
                  setLinksForm({ ...linksForm, socials: updatedSocials });
                  setSocialModalOpen(false);
                  toast.success(`${socialForm.platform} channel updated. Click "Save & Publish" to push live.`);
                }}
                className="space-y-4"
              >
                {/* Platform Presets Quick Picker */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                    Choose Platform Preset
                  </label>
                  <div className="flex flex-wrap gap-1.5 bg-[#F2EFE8] p-2 rounded-xl border border-[#E8E4DC]">
                    {[
                      { name: "Instagram", defaultUrl: "https://instagram.com/customworks.in", handle: "@customworks.in" },
                      { name: "WhatsApp", defaultUrl: "https://wa.me/919632022529", handle: "+91 96320 22529" },
                      { name: "Twitter / X", defaultUrl: "https://x.com/", handle: "@customworks" },
                      { name: "LinkedIn", defaultUrl: "https://linkedin.com/company/", handle: "CustomWorks" },
                      { name: "YouTube", defaultUrl: "https://youtube.com/@", handle: "@customworks" },
                      { name: "Facebook", defaultUrl: "https://facebook.com/", handle: "customworks" },
                      { name: "GitHub", defaultUrl: "https://github.com/", handle: "customworks" },
                      { name: "Pinterest", defaultUrl: "https://pinterest.com/", handle: "@customworks" },
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setSocialForm({
                            ...socialForm,
                            platform: preset.name,
                            url: socialForm.url || preset.defaultUrl,
                            handle: socialForm.handle || preset.handle,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                          socialForm.platform.toLowerCase() === preset.name.toLowerCase()
                            ? "clay-btn-inset-active text-[#473BBA]"
                            : "bg-white border border-[#E8E4DC] text-[#595F6E] hover:text-[#1C1E23]"
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Platform Name (Editable) */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                    Platform Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={socialForm.platform}
                    onChange={(e) => setSocialForm({ ...socialForm, platform: e.target.value })}
                    placeholder="e.g. Instagram, Twitter / X, LinkedIn, Discord..."
                    className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                  />
                </div>

                {/* Channel / Profile URL */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                    Destination Link URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={socialForm.url}
                    onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })}
                    placeholder="https://www.instagram.com/customworks.in"
                    className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                  />
                </div>

                {/* Handle / Label */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                    Handle / Display Label
                  </label>
                  <input
                    type="text"
                    value={socialForm.handle || ""}
                    onChange={(e) => setSocialForm({ ...socialForm, handle: e.target.value })}
                    placeholder="e.g. @customworks.in or +91 96320 22529"
                    className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                  />
                </div>

                {/* Active Live Visibility Switch */}
                <div className="space-y-1.5 pt-1">
                  <label className="flex items-center gap-3 bg-[#F2EFE8] px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={socialForm.active !== false}
                      onChange={(e) => setSocialForm({ ...socialForm, active: e.target.checked })}
                      className="w-4 h-4 accent-[#473BBA] rounded cursor-pointer"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[#1C1E23]">
                        {socialForm.active !== false ? "Visible on Live Website" : "Hidden (Draft)"}
                      </p>
                      <p className="text-[10px] text-[#595F6E]">
                        When active, this channel link appears in the storefront footer row.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Modal Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E4DC]">
                  <button
                    type="button"
                    onClick={() => setSocialModalOpen(false)}
                    className="clay-btn-secondary px-4 py-2 rounded-xl text-xs font-bold font-mono text-[#595F6E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="clay-btn-primary px-5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{editingSocial ? "Save Changes" : "Add Channel"}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Newsletter Broadcast Campaign Composer Modal */}
        {showBroadcastModal && (
          <div className="fixed inset-0 bg-[#1C1E23]/60 backdrop-blur-sm z-[130] flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className="clay-card w-full max-w-4xl max-h-[92vh] flex flex-col p-5 sm:p-7 shadow-2xl relative overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#6355EE]/10 border border-[#6355EE]/20 flex items-center justify-center text-[#6355EE]">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-[#1C1E23]">
                        Compose Newsletter Broadcast
                      </h3>
                      <span className="clay-badge-mint text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                        {newsletterStats.active} Active Subscribers
                      </span>
                    </div>
                    <p className="text-xs text-[#595F6E] mt-0.5">
                      Sends in real-time via Resend SMTP with individual 1-click unsubscribe links attached.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="w-8 h-8 rounded-full bg-[#E8E4DC]/50 hover:bg-[#E8E4DC] flex items-center justify-center text-[#595F6E] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Scrollable Body: Editor + Live Preview */}
              <div className="flex-1 overflow-y-auto py-5 space-y-6 custom-scrollbar pr-1">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column: Form Fields */}
                  <div className="space-y-4">
                    {/* Subject Line */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                        Email Subject Line *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. ✦ Fresh 400 GSM Card Drops & 15% Weekend Merch Sale"
                        value={broadcastForm.subject}
                        onChange={(e) => setBroadcastForm({ ...broadcastForm, subject: e.target.value })}
                        className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                      />
                    </div>

                    {/* Headline / Title */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                        Headline Inside Email (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Introducing Premium Matte & Gold Foil Finishes"
                        value={broadcastForm.headline}
                        onChange={(e) => setBroadcastForm({ ...broadcastForm, headline: e.target.value })}
                        className="w-full clay-input px-3.5 py-2.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans"
                      />
                    </div>

                    {/* Content Body */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                          Email Body Content *
                        </label>
                        <span className="text-[10px] text-[#767C8C]">Supports bullet points (- or *)</span>
                      </div>
                      <textarea
                        rows={7}
                        required
                        placeholder="Write your email announcement here...&#10;&#10;Use bullets like:&#10;- Heavyweight 400 GSM Matte Cards&#10;- Same-Day Bengaluru Studio Dispatch&#10;- Free Delivery across India"
                        value={broadcastForm.bodyText}
                        onChange={(e) => setBroadcastForm({ ...broadcastForm, bodyText: e.target.value })}
                        className="w-full clay-input p-3.5 text-xs text-[#1C1E23] placeholder-[#7A7E89] font-sans resize-none leading-relaxed"
                      />
                    </div>

                    {/* CTA Button Settings */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                          CTA Button Text
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Explore Collection ↗"
                          value={broadcastForm.ctaText}
                          onChange={(e) => setBroadcastForm({ ...broadcastForm, ctaText: e.target.value })}
                          className="w-full clay-input px-3 py-2 text-xs text-[#1C1E23] placeholder-[#7A7E89]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E]">
                          CTA Button Link
                        </label>
                        <input
                          type="text"
                          placeholder="https://customworks.in/products"
                          value={broadcastForm.ctaUrl}
                          onChange={(e) => setBroadcastForm({ ...broadcastForm, ctaUrl: e.target.value })}
                          className="w-full clay-input px-3 py-2 text-xs text-[#1C1E23] placeholder-[#7A7E89]"
                        />
                      </div>
                    </div>

                    {/* Test Email Send Panel */}
                    <div className="p-3.5 rounded-2xl bg-[#F2EFE8] border border-[#E8E4DC] space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#6355EE]" />
                        <span className="text-[11px] font-bold text-[#1C1E23] uppercase tracking-wider font-mono">
                          Send Test Preview First
                        </span>
                      </div>
                      <p className="text-[11px] text-[#595F6E]">
                        Verify how the email renders in your real inbox before blasting to all subscribers.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          placeholder="Enter your personal email (e.g. arnav@...)"
                          value={testEmailInput}
                          onChange={(e) => setTestEmailInput(e.target.value)}
                          className="flex-1 clay-input px-3 py-2 text-xs text-[#1C1E23] placeholder-[#7A7E89]"
                        />
                        <button
                          type="button"
                          onClick={handleSendTestBroadcast}
                          disabled={testEmailSending || !testEmailInput.trim()}
                          className="clay-btn-secondary px-3.5 py-2 rounded-xl text-xs font-bold text-[#1C1E23] cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-1.5"
                        >
                          {testEmailSending ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              <span>Sending...</span>
                            </>
                          ) : (
                            <>
                              <Mail className="w-3 h-3" />
                              <span>Send Test</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Live Email Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold font-mono uppercase tracking-wider text-[#595F6E] flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-[#6355EE]" />
                        <span>Live Email Preview</span>
                      </span>
                      <span className="text-[10px] text-[#767C8C] font-mono">Resend Template</span>
                    </div>

                    <div className="rounded-2xl border border-[#DED8CC] bg-[#F5F0E6] p-4 text-[#171715] shadow-inner max-h-[520px] overflow-y-auto custom-scrollbar">
                      <div className="max-w-[460px] mx-auto bg-white rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-md">
                        {/* Preview Header */}
                        <div className="bg-[#171715] p-5 text-center">
                          <h4 className="text-white font-mono font-extrabold tracking-[3px] text-sm m-0">CUSTOMWORKS</h4>
                          <p className="text-[#C9FF00] text-[9px] tracking-wider uppercase font-bold m-1">PRINT CLUB &bull; DISPATCHES &amp; INSPIRATION ✦</p>
                        </div>

                        {/* Preview Body */}
                        <div className="p-6">
                          <h5 className="text-base font-extrabold text-[#171715] leading-snug mb-3">
                            {broadcastForm.headline || broadcastForm.subject || "Your Newsletter Headline Appears Here"}
                          </h5>
                          <div className="text-xs text-[#4A4843] leading-relaxed whitespace-pre-wrap">
                            {broadcastForm.bodyText || "Your email body message will preview here in real-time. You can write announcements, product launch details, discount codes, and client print showcases."}
                          </div>
                          {broadcastForm.ctaText && (
                            <div className="text-center my-6">
                              <span className="inline-block bg-[#C9FF00] text-[#171715] font-bold text-xs px-5 py-2.5 rounded-full shadow-sm">
                                {broadcastForm.ctaText} &rarr;
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Preview Footer */}
                        <div className="bg-[#F9F7F2] p-4 text-center text-[10px] text-[#8C8A84] border-t border-[#EBE6DC] leading-relaxed">
                          <p className="m-0 font-bold text-[#5A606E]">CustomWorks &bull; Custom Merch, Apparel &amp; Corporate Identity</p>
                          <p className="m-1">Bengaluru, Karnataka, India &bull; customworks.in</p>
                          <p className="m-1 text-[#6355EE] underline">Unsubscribe (auto-attached per subscriber)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E8E4DC] shrink-0">
                <div className="text-xs text-[#595F6E] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Target: <strong>{newsletterStats.active}</strong> active recipients</span>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setShowBroadcastModal(false)}
                    className="clay-btn-secondary px-4 py-2.5 rounded-xl text-xs font-bold font-mono text-[#595F6E] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSendLiveBroadcast}
                    disabled={broadcastSubmitting || !broadcastForm.subject.trim() || !broadcastForm.bodyText.trim() || newsletterStats.active === 0}
                    className="clay-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold font-mono flex items-center gap-2 text-white cursor-pointer disabled:opacity-50 shadow-md"
                  >
                    {broadcastSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Dispatching Broadcast...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send to All {newsletterStats.active} Subscribers 🚀</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Communications CRM: Review & Edit Email Draft Modal */}
        {showEmailReviewModal && selectedEmailDraft && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="clay-panel w-full max-w-2xl bg-[#FAF8F5] rounded-3xl shadow-2xl border border-white flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4.5 border-b border-black/5 flex items-center justify-between bg-black/[0.01]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-xs">
                    <Edit2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-gray-900">Review &amp; Edit Email Draft</h4>
                      {(selectedEmailDraft.orderId || selectedEmailDraft.order_id) && (
                        <span className="text-[10px] font-extrabold font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                          #{selectedEmailDraft.orderId || selectedEmailDraft.order_id}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                      Event: {selectedEmailDraft.event}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEmailReviewModal(false)}
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Recipient Email Address
                  </label>
                  <input
                    type="email"
                    value={editDraftForm.recipientEmail}
                    onChange={(e) => setEditDraftForm({ ...editDraftForm, recipientEmail: e.target.value })}
                    placeholder="customer@example.com"
                    className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Email Subject
                  </label>
                  <input
                    type="text"
                    value={editDraftForm.subject}
                    onChange={(e) => setEditDraftForm({ ...editDraftForm, subject: e.target.value })}
                    placeholder="Email subject..."
                    className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Email Message Content
                  </label>
                  <textarea
                    rows={7}
                    value={editDraftForm.message}
                    onChange={(e) => setEditDraftForm({ ...editDraftForm, message: e.target.value })}
                    placeholder="Enter message body..."
                    className="clay-input w-full p-3.5 rounded-xl text-xs font-mono leading-relaxed"
                  />
                </div>

                {/* Branded Envelope Preview */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-mono">
                    Client Inbox Preview (CustomWorks Branded Template)
                  </label>
                  <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-4 space-y-2">
                    <div className="bg-[#0A0A0A] rounded-xl py-2 px-3 text-center border-b-2 border-indigo-500">
                      <span className="text-white text-[10px] tracking-widest font-mono font-bold">CUSTOMWORKS</span>
                    </div>
                    <div className="bg-white rounded-xl p-3 border border-gray-200 space-y-1.5">
                      <div className="text-[11px] font-bold text-gray-900">
                        {editDraftForm.subject || "Subject"}
                      </div>
                      <div className="text-[11px] text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">
                        {editDraftForm.message || "Message content..."}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="px-6 py-4 border-t border-black/5 bg-black/[0.01] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleDiscardPendingEmail(selectedEmailDraft.id)}
                  disabled={crmDiscardingId === String(selectedEmailDraft.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 border border-red-200 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Discard (Do Not Send)</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveDraftEmail(selectedEmailDraft.id, editDraftForm)}
                    className="clay-btn-secondary px-4 py-2 rounded-xl text-xs font-bold font-mono text-gray-700 cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendPendingEmail(selectedEmailDraft.id, editDraftForm)}
                    disabled={crmSendingId === String(selectedEmailDraft.id)}
                    className="clay-btn-primary px-5 py-2 rounded-xl text-xs font-bold font-mono flex items-center gap-2 text-white shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {crmSendingId === String(selectedEmailDraft.id) ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending Email...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Email Now ✦</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Communications CRM: Compose Direct Email Modal */}
        {showComposeEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="clay-panel w-full max-w-xl bg-[#FAF8F5] rounded-3xl shadow-2xl border border-white flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 py-4.5 border-b border-black/5 flex items-center justify-between bg-black/[0.01]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-xs">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">Compose Direct Email</h4>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">Send a branded notification directly to a client</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowComposeEmailModal(false)}
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-gray-500 hover:text-gray-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form Body */}
              <div className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Recipient Email *
                  </label>
                  <input
                    type="email"
                    value={composeEmailForm.to}
                    onChange={(e) => setComposeEmailForm({ ...composeEmailForm, to: e.target.value })}
                    placeholder="client@example.com"
                    className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                      Order Reference (Optional)
                    </label>
                    <input
                      type="text"
                      value={composeEmailForm.orderId}
                      onChange={(e) => setComposeEmailForm({ ...composeEmailForm, orderId: e.target.value })}
                      placeholder="e.g. CW-000080"
                      className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                      Client Phone (Optional)
                    </label>
                    <input
                      type="text"
                      value={composeEmailForm.phone}
                      onChange={(e) => setComposeEmailForm({ ...composeEmailForm, phone: e.target.value })}
                      placeholder="+91 96320..."
                      className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={composeEmailForm.subject}
                    onChange={(e) => setComposeEmailForm({ ...composeEmailForm, subject: e.target.value })}
                    placeholder="e.g. Design update for your recent order"
                    className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1.5 font-mono">
                    Message Body *
                  </label>
                  <textarea
                    rows={6}
                    value={composeEmailForm.message}
                    onChange={(e) => setComposeEmailForm({ ...composeEmailForm, message: e.target.value })}
                    placeholder="Write your email message..."
                    className="clay-input w-full p-3.5 rounded-xl text-xs font-mono leading-relaxed"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 border-t border-black/5 bg-black/[0.01] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowComposeEmailModal(false)}
                  className="clay-btn-secondary px-4 py-2 rounded-xl text-xs font-bold font-mono text-gray-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleComposeDirectEmail(composeEmailForm)}
                  className="clay-btn-primary px-5 py-2 rounded-xl text-xs font-bold font-mono text-white flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Email ✦</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
