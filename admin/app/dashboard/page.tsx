"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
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
  Tag,
  Zap,
} from "lucide-react";
import { Chart, registerables } from "chart.js";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast, Toaster } from "sonner";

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

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  variants: string;
  status: "Active" | "Draft" | "Archived";
  images?: string;
  moq?: number;
  description?: string;
  specifications?: string;
  pricing_rules?: string;
  upload_requirements?: string;
}

interface PendingDesign {
  orderId: string;
  itemId: string;
  productName: string;
  customerName: string;
  customerPhone?: string;
  customerProfilePic?: string;
  quantity: number;
  customization?: Customization;
  designStatus: string;
  customSummary?: string;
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

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
const monthsShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function AdminDashboard() {
  const router = useRouter();
  
  // Navigation & Auth States
  const [adminSession, setAdminSession] = useState(false);
  const [operatorName, setOperatorName] = useState("Admin");
  const [operatorRole, setOperatorRole] = useState("admin");
  const [operatorProfilePic, setOperatorProfilePic] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  
  // Core Data States
  const [orders, setOrders] = useState<Order[]>([]);
  const [designs, setDesigns] = useState<PendingDesign[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [whatsappLogs, setWhatsappLogs] = useState<any[]>([]);
  const [selectedCrmContact, setSelectedCrmContact] = useState<string | null>(null);
  
  // Interactive UI States
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  
  // Inspected Order Drawer State
  const [inspectedOrderId, setInspectedOrderId] = useState<string | null>(null);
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

  // Revision Request Modal State
  const [revisionTarget, setRevisionTarget] = useState<{ orderId: string; itemId: string } | null>(null);
  const [revisionReason, setRevisionReason] = useState("");

  // Designer Review Workflow States
  const [revisedFiles, setRevisedFiles] = useState<Record<string, File>>({});
  const [revisionNotes, setRevisionNotes] = useState<Record<string, string>>({});
  const [waScreenshotFiles, setWaScreenshotFiles] = useState<Record<string, File>>({});
  
  // Product CRUD Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodFormTab, setProdFormTab] = useState<"general" | "assets" | "specs">("general");
  const [prodForm, setProdForm] = useState({
    name: "",
    price: "",
    stock: "",
    variants: "",
    status: "Active" as "Active" | "Draft" | "Archived",
    images: "",
    moq: "1",
    description: "",
    specifications: "",
    pricingRules: "",
    uploadRequirements: "",
  });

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
  const [emailSettings, setEmailSettings] = useState<Record<string, string>>({});
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Website Studio & Dynamic CMS State
  const defaultWebsiteState = {
    announcement: {
      enabled: true,
      badge: "OPENING SALE",
      text: "Get custom printed merchandise for your brand. Direct studio support & fast turnaround!",
      link: "/products"
    },
    contact: {
      phone: "+91 96320 22529",
      whatsapp: "919632022529",
      email: "orders@customworks.in",
      address: "Bangalore, Karnataka, India",
      supportNote: "(we reply fast 💬)",
      mapUrl: "https://maps.google.com"
    },
    links: {
      instagram: "https://www.instagram.com/customworks.in",
      whatsapp: "https://wa.me/919632022529",
      shop: "/products",
      corporate: "/corporate",
      about: "/about",
      contact: "/contact",
      designerName: "Arnav Paniya",
      designerUrl: "https://arnavpaniya.netlify.app/"
    },
    hero: {
      line1: "We turn",
      line2: "“CAN YOU MAKE THIS?”",
      line3: "“WHERE DID YOU GET THAT?”",
      subtitle: "Custom printed products for your ideas, your people and your moments.",
      primaryCtaText: "Shop Products",
      primaryCtaLink: "/products",
      secondaryCtaText: "Bulk & Corporate Orders",
      secondaryCtaLink: "/corporate",
      taglinePaperNote: "YOUR IDEA. OUR PRINT. :)",
      categoryNote: "APPAREL, DRINKWARE, STATIONERY & CORPORATE MERCH"
    },
    footer: {
      tagline: "We turn “CAN YOU MAKE THIS?” into “WHERE DID YOU GET THAT?”",
      copyrightText: "CustomWorks. All rights reserved."
    },
    testimonials: [
      {
        id: "test-1",
        name: "Dr. Sandeep Kumar",
        role: "Faculty Coordinator",
        review: "Ordered custom collar tees for our tech symposium. The logo print was sharp and the fabric was really comfortable. Saved us a lot of back-and-forth!",
        rating: 5,
        gender: "man" as const,
        avatarUrl: "",
        active: true
      },
      {
        id: "test-2",
        name: "Kunal Shah",
        role: "Operations Manager",
        review: "Got our staff t-shirts and promotional mugs printed. The colors matched our branding perfectly and the print doesn't fade after washing. Highly recommend for bulk orders.",
        rating: 5,
        gender: "man" as const,
        avatarUrl: "",
        active: true
      },
      {
        id: "test-3",
        name: "Ramesh Hegde",
        role: "NGO Trustee",
        review: "Needed customized notebook bundles and pens for a distribution drive. The quality was great and they accommodated our tight budget and timeline.",
        rating: 5,
        gender: "man" as const,
        avatarUrl: "",
        active: true
      },
      {
        id: "test-4",
        name: "Anjali Sharma",
        role: "Cultural Coordinator",
        review: "Designed custom oversized tees for our club members. The oversized fit is exactly what we wanted and the print quality is solid. Will definitely order again.",
        rating: 5,
        gender: "woman" as const,
        avatarUrl: "",
        active: true
      },
      {
        id: "test-5",
        name: "Gaurav Gowda",
        role: "Student Union President",
        review: "Our fest hoodies came out amazing! The print is thick, high-quality, and the fleece fabric is super soft. The group discount was a huge help too.",
        rating: 5,
        gender: "man" as const,
        avatarUrl: "",
        active: true
      }
    ],
    clients: Array.from({ length: 18 }, (_, i) => ({
      id: `client-${i + 1}`,
      name: `Partner Brand ${i + 1}`,
      logoUrl: `/customer list/${i + 1}.webp`,
      websiteUrl: "",
      active: true
    })),
    variables: {
      min_order_free_shipping: "999",
      support_hours: "Mon - Sat: 9:30 AM - 7:30 PM",
      turnaround_days: "3 to 5 business days",
      gst_percent: "18%"
    } as Record<string, string>,
    spotlight: {
      tag: "Limited Batch · Direct Custom Printing",
      badge: "Save 30% Today",
      title: "Round Neck T-Shirt",
      subtitle: "100% Super-Combed Cotton, 180 GSM Bio-Washed Fabric. Single piece or bulk runs.",
      originalPrice: "₹499",
      salePrice: "₹349",
      unit: "per t-shirt",
      imageUrl: "/products/custom-tshirts/tshirt.webp",
      ctaText: "Customize This T-Shirt",
      ctaLink: "/products/round-neck-t-shirt",
      specs: ["180 GSM Cotton", "Bio-Washed Pre-Shrunk", "Direct-to-Film Print", "Fade Resistant 50+ Washes"]
    },
    stats: {
      productsSold: "18,000+",
      ordersLive: "4,000+",
      trustedBrands: "250+",
      deliverySpeed: "Express",
      premiumProducts: "40+",
      qualityCheck: "100%",
      experience: "4+ Years",
    }
  };

  const [websiteContent, setWebsiteContent] = useState(defaultWebsiteState);
  const [cmsSubTab, setCmsSubTab] = useState<"pricing_rules" | "contact_links" | "testimonials" | "clients" | "spotlight" | "stats" | "hero_announcement" | "variables">("pricing_rules");
  const [cmsSaving, setCmsSaving] = useState(false);

  // Modals for CMS
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any>(null);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);

  const [newVarKey, setNewVarKey] = useState("");
  const [newVarValue, setNewVarValue] = useState("");

  // Globally wrap window.fetch to include credentials and authorization token
  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = function (input: RequestInfo | URL, init?: RequestInit) {
      const headers = new Headers(init?.headers);
      const token = localStorage.getItem("adminToken");
      if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      const csrfCookie = document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="));
      if (csrfCookie) headers.set("X-CSRF-Token", decodeURIComponent(csrfCookie.split("=").slice(1).join("=")));
      const updatedInit = {
        ...init,
        headers,
        credentials: "include" as const,
      };
      return originalFetch(input, updatedInit);
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Authenticate Admin and Poll Data
  useEffect(() => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem("adminUser");
      const checkSession = async () => {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
          const token = localStorage.getItem("adminToken");
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (token) headers["Authorization"] = `Bearer ${token}`;

          const response = await fetch(`${apiUrl}/auth/admin-me`, {
            method: "GET",
            headers,
            credentials: "include"
          });
          if (response.ok) {
            const data = await response.json();
            setAdminSession(true);
            setOperatorName(data.username || user || "Admin");
            setOperatorRole(data.role || "admin");
            setOperatorProfilePic(data.profilePic || "");
          } else {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData.error || "Admin session missing or expired";
            console.error("Admin verification failed:", response.status, errMsg);
            toast.error(`Access Denied: ${errMsg}`);
            localStorage.removeItem("adminToken");
            router.push("/");
          }
        } catch (err) {
          console.error("Session verification failed:", err);
          toast.error("Failed to verify session with security service.");
          router.push("/");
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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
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
      const [ordersRes, designsRes, analyticsRes, productsRes, leadsRes, waLogsRes] = await Promise.all([
        fetch(`${API_URL}/orders`, { headers }),
        fetch(`${API_URL}/designs/pending`, { headers }),
        fetch(`${API_URL}/analytics/summary`, { headers }),
        fetch(`${API_URL}/products`, { headers }),
        fetch(`${API_URL}/leads`, { headers }),
        fetch(`${API_URL}/orders/notifications`, { headers }),
      ]);

      const [ordersPayload, designsPayload, analyticsPayload, productsPayload, leadsPayload, waLogsPayload] =
        await Promise.all([
          ordersRes.json(),
          designsRes.json(),
          analyticsRes.json(),
          productsRes.json(),
          leadsRes.json(),
          waLogsRes.json(),
        ]);

      setOrders(ordersPayload.orders || []);
      setDesigns(designsPayload.pending || []);
      setAnalytics(analyticsPayload || {});
      setProducts(productsPayload.products || []);
      setLeads(leadsPayload.leads || []);
      setWhatsappLogs(waLogsPayload.logs || []);

      // Fetch email notification and website settings
      try {
        const settingsRes = await fetch(`${API_URL}/settings`, {
          headers: {},
        });
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          const s = settingsData.settings || {};
          setEmailSettings(s);

          const safeParse = (val: any, fallback: any) => {
            if (!val) return fallback;
            if (typeof val === 'object') return val;
            try { return JSON.parse(val); } catch { return fallback; }
          };

          setWebsiteContent({
            announcement: safeParse(s.site_announcement, defaultWebsiteState.announcement),
            contact: safeParse(s.site_contact, defaultWebsiteState.contact),
            links: safeParse(s.site_links, defaultWebsiteState.links),
            hero: safeParse(s.site_hero, defaultWebsiteState.hero),
            footer: safeParse(s.site_footer, defaultWebsiteState.footer),
            testimonials: safeParse(s.site_testimonials, defaultWebsiteState.testimonials),
            clients: safeParse(s.site_clients, defaultWebsiteState.clients),
            variables: safeParse(s.site_variables, defaultWebsiteState.variables),
            spotlight: safeParse(s.site_spotlight, defaultWebsiteState.spotlight),
            stats: safeParse(s.site_stats, defaultWebsiteState.stats),
          });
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
      fetchData();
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
      const fetchOrderDetails = async () => {
        try {
          setDrawerLoading(true);
          const response = await fetch(`${API_URL}/orders/${inspectedOrderId}`, {
            headers: {},
          });
          if (!response.ok) throw new Error("Order details fetch failed");
          const orderData = await response.json();
          setInspectedOrder(orderData);
        } catch (err) {
          console.error(err);
          toast.error("Failed to inspect order detail registry.");
        } finally {
          setDrawerLoading(false);
        }
      };
      fetchOrderDetails();
    } else {
      setInspectedOrder(null);
      setIsEditingOrder(false);
      setEditFormOrder(null);
    }
  }, [inspectedOrderId, adminSession]);

  // Weekly Revenue Growth Chart Mount
  useEffect(() => {
    if (activeTab === "overview" && analytics.revenueHistory && overviewChartRef.current) {
      if (overviewChartInstance.current) {
        overviewChartInstance.current.destroy();
      }

      const hist = analytics.revenueHistory || [];
      const labels = hist.map((h) => h.date);
      const values = hist.map((h) => h.amount);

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
                backgroundColor: "rgba(99, 102, 241, 0.04)",
                borderWidth: 3,
                pointBackgroundColor: "#6366f1",
                pointBorderColor: "#030712",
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
                grid: { color: "rgba(255, 255, 255, 0.05)" },
                ticks: { color: "#9ca3af", font: { size: 10, family: "JetBrains Mono" } },
              },
              x: {
                grid: { display: false },
                ticks: { color: "#9ca3af", font: { size: 10, family: "JetBrains Mono" } },
              },
            },
          },
        });
      }
    }

    return () => {
      if (overviewChartInstance.current) {
        overviewChartInstance.current.destroy();
        overviewChartInstance.current = null;
      }
    };
  }, [activeTab, analytics]);



  // Analytics Trends Charts Mount
  useEffect(() => {
    if (activeTab === "analytics" && analytics.dailySalesTrend && analytics.monthlySalesTrend) {
      // 1. Daily Sales Trend
      if (dailyTrendChartInstance.current) dailyTrendChartInstance.current.destroy();
      if (dailyTrendChartRef.current) {
        const ctx = dailyTrendChartRef.current.getContext("2d");
        if (ctx) {
          dailyTrendChartInstance.current = new Chart(ctx, {
            type: "line",
            data: {
              labels: analytics.dailySalesTrend.map((d: any) => d.label),
              datasets: [{
                label: "Daily Revenue (INR)",
                data: analytics.dailySalesTrend.map((d: any) => d.revenue),
                borderColor: "#3b82f6",
                backgroundColor: "rgba(59, 130, 246, 0.04)",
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
                y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } },
                x: { grid: { display: false }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } }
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
              labels: analytics.monthlySalesTrend.map((d: any) => d.label),
              datasets: [{
                label: "Monthly Revenue (INR)",
                data: analytics.monthlySalesTrend.map((d: any) => d.revenue),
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
                y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } },
                x: { grid: { display: false }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } }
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
          const cumData = analytics.monthlySalesTrend.map((d: any) => {
            cumSum += d.revenue;
            return cumSum;
          });
          revenueGrowthChartInstance.current = new Chart(ctx, {
            type: "line",
            data: {
              labels: analytics.monthlySalesTrend.map((d: any) => d.label),
              datasets: [{
                label: "Cumulative Revenue (INR)",
                data: cumData,
                borderColor: "#10b981",
                backgroundColor: "rgba(16, 185, 129, 0.04)",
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
                y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } },
                x: { grid: { display: false }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } }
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
              labels: analytics.dailySalesTrend.map((d: any) => d.label),
              datasets: [{
                label: "Daily Orders",
                data: analytics.dailySalesTrend.map((d: any) => d.orders),
                borderColor: "#f59e0b",
                backgroundColor: "rgba(245, 158, 11, 0.04)",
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
                y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } },
                x: { grid: { display: false }, ticks: { color: "#9ca3af", font: { size: 9, family: "JetBrains Mono" } } }
              }
            }
          });
        }
      }
    }

    return () => {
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
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
        const token = localStorage.getItem("adminToken");
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        await fetch(`${apiUrl}/auth/admin-logout`, {
          method: "POST",
          headers,
          credentials: "include"
        });
      } catch (err) {
        console.error("Logout request failed:", err);
      }
      localStorage.removeItem("adminUser");
      localStorage.removeItem("adminToken");
      setAdminSession(false);
      toast.success("Administrator session securely terminated");
      router.push("/");
    }
  };

  // Status progression workflow trigger
  const handleAdvanceStatus = async (orderId: string, nextStatus: string) => {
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
        body: JSON.stringify({ 
          status: nextStatus,
          trackingNumber,
          trackingUrl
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
      const response = await fetch(`${API_URL}/invoices/${orderId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error("Bill generation failed");
      toast.success("Bill generated and saved!");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Invoice compilation failure.");
    }
  };

  // Upload Custom PDF/HTML Invoice
  const handleUploadInvoice = async (orderId: string, file: File) => {
    if (!adminSession) return;
    const formData = new FormData();
    formData.append("invoice", file);

    try {
      const response = await fetch(`${API_URL}/invoices/upload/${orderId}`, {
        method: "POST",
        headers: {
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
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

  // CRM Note Submission handler
  const handleAddNote = async (orderId: string) => {
    if (!newNote.trim() || !adminSession) return;
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ note: newNote }),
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
        body: JSON.stringify({ reason: revisionReason }),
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
        headers: {
        },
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
        headers: {
        },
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

  // Products Registry CRUD handlers
  const handleOpenProductModal = (product?: Product) => {
    setProdFormTab("general");
    if (product) {
      setEditingProduct(product);
      setProdForm({
        name: product.name,
        price: product.price.toString(),
        stock: product.stock.toString(),
        variants: product.variants,
        status: product.status,
        images: product.images || "",
        moq: (product.moq || 1).toString(),
        description: product.description || "",
        specifications: product.specifications || "",
        pricingRules: product.pricing_rules || "",
        uploadRequirements: product.upload_requirements || "",
      });
    } else {
      setEditingProduct(null);
      setProdForm({
        name: "",
        price: "",
        stock: "",
        variants: "",
        status: "Active",
        images: "",
        moq: "1",
        description: "",
        specifications: "",
        pricingRules: "",
        uploadRequirements: "",
      });
    }
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession) return;

    const payload = {
      name: prodForm.name.trim(),
      price: Number(prodForm.price),
      stock: Number(prodForm.stock),
      variants: prodForm.variants.trim(),
      status: prodForm.status,
      images: prodForm.images.trim(),
      moq: Number(prodForm.moq) || 1,
      description: prodForm.description.trim(),
      specifications: prodForm.specifications.trim(),
      pricing_rules: prodForm.pricingRules.trim(),
      upload_requirements: prodForm.uploadRequirements.trim(),
    };

    const method = editingProduct ? "PUT" : "POST";
    const url = editingProduct ? `${API_URL}/products/${editingProduct.id}` : `${API_URL}/products`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Product registry operation failed");
      toast.success(editingProduct ? "Product profile updated!" : "New product cataloged!");
      setProductModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Product catalog saving transaction failed.");
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!adminSession) return;
    if (!confirm(`Are you absolutely sure you want to remove product ${prodId} from the customizer catalogue?`)) return;

    try {
      const response = await fetch(`${API_URL}/products/${prodId}`, {
        method: "DELETE",
        headers: {},
      });

      if (!response.ok) throw new Error("Product deletion failed");
      toast.success("Product deleted from system catalogue!");
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error("Product deletion transaction failed.");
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
    let designDescription = "No special requirements logged.";
    let designFileUploaded = "No file chosen";
    let designFileUrl = "";
    let type = "Standard";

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

    if (item.customSummary && typeof item.customSummary === "string") {
      const parts = item.customSummary.split("|").map((p: string) => p.trim());
      
      if (parts[0] && parts[0] !== "Standard") {
        type = parts[0];
      }

      parts.forEach((part: string) => {
        if (part.toLowerCase().startsWith("artworkurl:")) {
          const url = part.replace(/artworkurl:/i, "").trim();
          designFileUrl = url;
          // If the uploaded file name is just a path, extract filename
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
        } else if (part.toLowerCase().includes("needs design help")) {
          type += " [Needs Design Help]";
        }
      });
    }

    return {
      quantity,
      designDescription,
      designFileUploaded,
      designFileUrl,
      type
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
    const current = emailSettings[key];
    const newValue = current === 'true' ? 'false' : 'true';
    try {
      await fetch(`${API_URL}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: newValue }),
      });
      setEmailSettings(prev => ({ ...prev, [key]: newValue }));
      toast.success(`${key.replace(/_/g, ' ')} ${newValue === 'true' ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error('Failed to update setting');
    }
  };

  // --- Website Studio & CMS Sync Helper ---
  const saveWebsiteChanges = async (partialContent?: Partial<typeof defaultWebsiteState>, successMsg?: string) => {
    if (!adminSession) {
      toast.error("Operator session expired. Please re-authenticate.");
      return;
    }
    setCmsSaving(true);
    const target = partialContent ? { ...websiteContent, ...partialContent } : websiteContent;

    const payload = {
      settings: {
        site_announcement: JSON.stringify(target.announcement),
        site_contact: JSON.stringify(target.contact),
        site_links: JSON.stringify(target.links),
        site_hero: JSON.stringify(target.hero),
        site_footer: JSON.stringify(target.footer),
        site_testimonials: JSON.stringify(target.testimonials),
        site_clients: JSON.stringify(target.clients),
        site_variables: JSON.stringify(target.variables),
        site_spotlight: JSON.stringify(target.spotlight),
        site_stats: JSON.stringify(target.stats),
      }
    };

    try {
      const res = await fetch(`${API_URL}/settings/bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (partialContent) setWebsiteContent(target);
      toast.success(successMsg || "Storefront website changes saved and live!");
    } catch (err: any) {
      console.error("Failed to save website changes:", err);
      toast.error(`Save failed: ${err.message || "Network error"}`);
    } finally {
      setCmsSaving(false);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#030712] text-gray-100 font-sans relative overflow-hidden select-none">
      <Toaster position="top-right" theme="dark" />
      
      {/* Background ambient radial glows */}
      <div className="absolute top-[-250px] left-[-250px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_0%,rgba(0,0,0,0)_75%)] rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-250px] right-[-250px] w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.06)_0%,rgba(0,0,0,0)_75%)] rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Screen Initializing Loader */}
      <AnimatePresence>
        {loading && orders.length === 0 && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-[#030712] z-[100] flex flex-col items-center justify-center gap-5"
          >
            <h1 className="text-3xl font-black tracking-tighter uppercase inline-flex items-center gap-2">
              Custom<span className="text-[#6366f1]">Works</span>
            </h1>
            <div className="h-1.5 w-40 bg-gray-800 rounded-full overflow-hidden relative">
              <div className="absolute h-full w-2/3 bg-[#6366f1] rounded-full animate-[pulse_1.5s_infinite] left-1/3"></div>
            </div>
            <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] font-bold font-mono">
              Synchronizing Command Ledger...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation Panel */}
      <aside className="w-72 bg-[#070b13]/60 backdrop-blur-xl border-r border-white/5 flex flex-col justify-between shrink-0 select-none relative z-20 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-40 bg-[#6366f1]/5 blur-[45px] pointer-events-none"></div>

        <div className="flex flex-col pt-6 flex-1 overflow-hidden">
          {/* Brand Logo */}
          <div className="px-6 mb-6 flex items-center justify-between gap-3">
            <div className="relative w-36 h-10 select-none">
              <Image
                src="/images/logo-v2.png"
                alt="CustomWorks Logo"
                fill
                priority
                className="object-contain object-left"
              />
            </div>
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded font-mono">
              COMMAND
            </span>
          </div>

          {/* Active Operator Details */}
          <div className="px-4 mb-6">
            <div className="bg-[#111827]/40 border border-white/5 rounded-2xl p-3 flex items-center gap-3">
              <div className="relative">
                <div className="h-9 w-9 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-bold flex items-center justify-center text-sm overflow-hidden shrink-0">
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
                <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-[#030712]"></div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-200 leading-tight">{operatorName}</p>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-0.5 font-mono">
                  {operatorRole ? operatorRole.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") : "Operator"}
                </p>
              </div>
            </div>
          </div>

          {/* Scrollable Navigation Items */}
          <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
            {[
              { id: "overview", label: "Overview Console", icon: Activity, badge: 0 },
              { id: "website_cms", label: "Website Studio & CMS", icon: Globe, badge: 0 },
              { id: "invoices", label: "Invoicing Queue", icon: FileText, badge: orders.filter((o) => o.status === "order_received").length, highlight: true },
              { id: "designs", label: "Design Review", icon: Clock, badge: designs.length, highlight: true },
              { id: "printing", label: "Printing Queue", icon: Sliders, badge: orders.filter((o) => ["approved_for_printing", "printing_in_progress"].includes(o.status)).length, highlight: true },
              { id: "orders", label: "Orders Ledger", icon: ShoppingBag, badge: orders.filter((o) => ["ready_to_ship", "dispatched", "delivered"].includes(o.status)).length },
              { id: "leads", label: "Leads Desk", icon: MessageSquare, badge: leads.filter((l) => l.status === "New Lead").length, highlight: true },
              { id: "whatsapp_logs", label: "Communications CRM", icon: MessageCircle, badge: 0 },
              { id: "payments", label: "Payments Hub", icon: CreditCard, badge: 0 },
              { id: "analytics", label: "Sales Analytics", icon: TrendingUp, badge: 0 },
              { id: "customers", label: "Customer CRM", icon: Users, badge: 0 },
              { id: "products", label: "Products Registry", icon: Package, badge: 0 },
              { id: "reports", label: "Reports & Exports", icon: Download, badge: 0 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-left transition-all duration-200 group relative border border-transparent ${
                    isActive
                      ? "text-white bg-white/[0.04] border-white/5 shadow-md font-bold"
                      : "text-gray-400 hover:text-white hover:bg-white/[0.01]"
                  }`}
                >
                  <div className="flex items-center gap-3 z-10">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? "text-[#6366f1]" : "text-gray-500 group-hover:text-gray-300"
                      }`}
                    />
                    <span className="text-xs font-semibold tracking-wide">{tab.label}</span>
                  </div>
                  {tab.badge > 0 && (
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full z-10 font-mono ${
                        tab.highlight
                          ? "bg-indigo-500 text-white animate-pulse"
                          : "bg-white/10 text-gray-300"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-indicator"
                      className="absolute left-0 top-2 bottom-2 w-0.5 bg-[#6366f1] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Terminate Session Panel */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => setShowChangePassword(true)}
            className="w-full bg-[#111827]/40 hover:bg-indigo-500/10 hover:text-indigo-400 border border-white/5 hover:border-indigo-500/20 text-[10px] font-bold uppercase tracking-widest py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer font-mono"
          >
            <Lock className="w-3.5 h-3.5 text-gray-500 group-hover:text-gray-300" />
            <span>Change Password</span>
          </button>
          <button
            onClick={handleSignOut}
            className="w-full bg-[#111827]/40 hover:bg-rose-500/10 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 text-[10px] font-bold uppercase tracking-widest py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer font-mono"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10 bg-[#030712]">
        {/* Header Console Topbar */}
        <header className="h-20 border-b border-white/5 px-8 flex items-center justify-between bg-[#030712]/80 backdrop-blur-md shrink-0 z-30">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold tracking-tight text-white capitalize">
              {activeTab === "overview" ? "System Overview" : activeTab.replace(/_/g, " ")}
            </h2>
            <div className="h-4 w-px bg-white/10"></div>
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
              <Calendar className="w-3.5 h-3.5 text-gray-500" />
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

          <div className="flex items-center gap-4">
            <button
              onClick={() => fetchData()}
              disabled={loading}
              className="h-9 w-9 bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 rounded-xl flex items-center justify-center transition-all group disabled:opacity-50 cursor-pointer shadow-sm"
              title="Sync Ledger"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#6366f1] transition-transform duration-500 ${
                  loading ? "animate-spin" : "group-hover:rotate-180"
                }`}
              />
            </button>
            <div className="h-6 w-px bg-white/10"></div>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 font-mono">
              ONLINE
            </span>
          </div>
        </header>

        {/* Tab panels switch board */}
        <div className="flex-1 overflow-y-auto p-8 relative custom-scrollbar">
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

              {/* Tab: Website Dynamic Studio & CMS */}
              {activeTab === "website_cms" && (
                <div className="space-y-6">
                  {/* Top Bar with title, actions, and quick save */}
                  <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="glow-badge-emerald text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full font-bold">
                          Live Storefront CMS
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          Synchronized with PostgreSQL
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                        <Globe className="w-4 h-4 text-indigo-400" />
                        <span>Website Variables &amp; Dynamic Content Studio</span>
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Update storefront testimonials, partners, links, announcement banner, contact info, and custom variables in real-time.
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <a
                        href={process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/10 hover:border-white/20 text-xs font-bold py-2.5 px-4 rounded-xl inline-flex items-center gap-1.5 transition-all duration-200 font-mono"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Storefront</span>
                      </a>
                      <button
                        onClick={() => saveWebsiteChanges(undefined, "All website settings saved and live!")}
                        disabled={cmsSaving}
                        className="glow-button font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-xl flex items-center gap-2 cursor-pointer font-mono disabled:opacity-60"
                      >
                        <Save className="w-4 h-4" />
                        <span>{cmsSaving ? "Saving..." : "Save All Changes"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Sub-navigation tabs */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/5 scrollbar-none">
                    {[
                      { id: "pricing_rules", label: "Pricing & Shipping Rules", count: null },
                      { id: "contact_links", label: "Contact Info & Links", count: null },
                      { id: "variables", label: "Custom Variables", count: Object.keys(websiteContent.variables || {}).length },
                      { id: "testimonials", label: "Testimonials Desk", count: websiteContent.testimonials?.length || 0 },
                      { id: "clients", label: "Partner Brands", count: websiteContent.clients?.length || 0 },
                      { id: "spotlight", label: "Spotlight Product & Sale", count: null },
                      { id: "stats", label: "Trust Statistics", count: null },
                      { id: "hero_announcement", label: "Hero & Announcement", count: null },
                    ].map((tab) => {
                      const isCurrent = cmsSubTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setCmsSubTab(tab.id as any)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 shrink-0 font-mono flex items-center gap-2 cursor-pointer ${
                            isCurrent
                              ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm"
                              : "text-gray-400 hover:text-white hover:bg-white/[0.02] border border-transparent"
                          }`}
                        >
                          <span>{tab.label}</span>
                          {tab.count !== null && (
                            <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                              isCurrent ? "bg-indigo-500/30 text-indigo-200" : "bg-white/10 text-gray-400"
                            }`}>
                              {tab.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* SUBTAB 1: TESTIMONIALS */}
                  {cmsSubTab === "testimonials" && (
                    <div className="space-y-6">
                      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white">Storefront Testimonials</h4>
                          <p className="text-[11px] text-gray-400 font-medium">
                            Quotes displayed in the customer review marquee on the home page.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setEditingTestimonial(null);
                            setTestimonialModalOpen(true);
                          }}
                          className="glow-button font-bold text-xs uppercase tracking-wider py-2 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer font-mono"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Testimonial</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(websiteContent.testimonials || []).map((t) => (
                          <div
                            key={t.id}
                            className={`glass-panel rounded-2xl p-5 flex flex-col justify-between border transition-all duration-200 ${
                              t.active ? "border-white/10 hover:border-white/20" : "opacity-60 border-dashed border-white/5"
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex gap-1">
                                  {Array.from({ length: t.rating || 5 }).map((_, s) => (
                                    <Star key={s} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                  ))}
                                </div>
                                <button
                                  onClick={() => {
                                    const updated = websiteContent.testimonials.map((item) =>
                                      item.id === t.id ? { ...item, active: !item.active } : item
                                    );
                                    saveWebsiteChanges({ testimonials: updated }, `Testimonial set to ${!t.active ? "Active" : "Hidden"}`);
                                  }}
                                  className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full cursor-pointer transition-colors ${
                                    t.active ? "glow-badge-emerald" : "glow-badge-zinc"
                                  }`}
                                >
                                  {t.active ? "Active" : "Hidden"}
                                </button>
                              </div>

                              <p className="text-xs text-gray-300 italic mb-4 leading-relaxed line-clamp-3">
                                &ldquo;{t.review}&rdquo;
                              </p>
                            </div>

                            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                              <div className="flex items-center gap-2.5 overflow-hidden">
                                {t.avatarUrl ? (
                                  <img src={t.avatarUrl} alt={t.name} className="w-7 h-7 rounded-full object-cover shrink-0 border border-white/10" />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-300 font-bold flex items-center justify-center text-xs shrink-0 font-mono">
                                    {t.name ? t.name.charAt(0) : "U"}
                                  </div>
                                )}
                                <div className="overflow-hidden">
                                  <p className="text-xs font-bold text-white truncate">{t.name}</p>
                                  <p className="text-[10px] text-gray-400 truncate">{t.role}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => {
                                    setEditingTestimonial(t);
                                    setTestimonialModalOpen(true);
                                  }}
                                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                                  title="Edit Testimonial"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Remove testimonial from ${t.name}?`)) {
                                      const updated = websiteContent.testimonials.filter((item) => item.id !== t.id);
                                      saveWebsiteChanges({ testimonials: updated }, "Testimonial removed");
                                    }
                                  }}
                                  className="p-1.5 rounded-lg bg-transparent hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 transition-colors cursor-pointer"
                                  title="Delete Testimonial"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SUBTAB 2: PARTNER CLIENTS */}
                  {cmsSubTab === "clients" && (
                    <div className="space-y-6">
                      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white">Partner Brands &amp; Client Logos</h4>
                          <p className="text-[11px] text-gray-400 font-medium">
                            Client logos rolling in the &ldquo;Trusted by Modern Teams&rdquo; showcase marquee.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setEditingClient(null);
                            setClientModalOpen(true);
                          }}
                          className="glow-button font-bold text-xs uppercase tracking-wider py-2 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer font-mono"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Brand Logo</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {(websiteContent.clients || []).map((c, idx) => (
                          <div
                            key={c.id || idx}
                            className={`glass-panel rounded-2xl p-4 flex flex-col items-center justify-between gap-3 text-center border transition-all ${
                              c.active ? "border-white/10 hover:border-white/20" : "opacity-50 border-dashed border-white/5"
                            }`}
                          >
                            <div className="w-20 h-20 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center p-2 overflow-hidden relative group">
                              <img
                                src={c.logoUrl}
                                alt={c.name}
                                className="max-h-full max-w-full object-contain filter brightness-95"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            </div>

                            <div className="w-full">
                              <p className="text-xs font-bold text-white truncate" title={c.name}>
                                {c.name || `Brand #${idx + 1}`}
                              </p>
                              <p className="text-[9px] text-gray-500 font-mono truncate" title={c.logoUrl}>
                                {c.logoUrl}
                              </p>
                            </div>

                            <div className="w-full flex items-center justify-between pt-2 border-t border-white/5">
                              <button
                                onClick={() => {
                                  const updated = websiteContent.clients.map((item) =>
                                    item.id === c.id ? { ...item, active: !item.active } : item
                                  );
                                  saveWebsiteChanges({ clients: updated }, `Brand set to ${!c.active ? "Active" : "Hidden"}`);
                                }}
                                className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded cursor-pointer ${
                                  c.active ? "glow-badge-emerald" : "glow-badge-zinc"
                                }`}
                              >
                                {c.active ? "On" : "Off"}
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingClient(c);
                                    setClientModalOpen(true);
                                  }}
                                  className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white cursor-pointer"
                                  title="Edit Partner"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Remove logo for ${c.name}?`)) {
                                      const updated = websiteContent.clients.filter((item) => item.id !== c.id);
                                      saveWebsiteChanges({ clients: updated }, "Partner brand removed");
                                    }
                                  }}
                                  className="p-1 rounded hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 cursor-pointer"
                                  title="Delete Partner"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SUBTAB: SPOTLIGHT PRODUCT & SALE */}
                  {cmsSubTab === "spotlight" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="glass-panel rounded-2xl p-6 space-y-4">
                        <div className="border-b border-white/5 pb-3">
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            <span>Opening Sale &amp; Spotlight Offer</span>
                          </h4>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Dynamic product highlight displayed in the Opening Sale section on the home page.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Top Pill Tag</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.tag || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, tag: e.target.value },
                                }))
                              }
                              placeholder="e.g. Limited Batch · Direct Custom Printing"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Discount Badge</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.badge || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, badge: e.target.value },
                                }))
                              }
                              placeholder="e.g. Save 30% Today"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Product Title</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.title || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, title: e.target.value },
                                }))
                              }
                              placeholder="e.g. Round Neck T-Shirt"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-bold"
                            />
                          </div>

                          <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Subtitle / Material Copy</label>
                            <textarea
                              rows={2}
                              value={websiteContent.spotlight?.subtitle || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, subtitle: e.target.value },
                                }))
                              }
                              placeholder="Short description of fabric, print tech, or offer..."
                              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 resize-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Original Price</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.originalPrice || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, originalPrice: e.target.value },
                                }))
                              }
                              placeholder="e.g. ₹499"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Sale / Offer Price</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.salePrice || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, salePrice: e.target.value },
                                }))
                              }
                              placeholder="e.g. ₹349"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-emerald-400 font-bold placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Unit Label</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.unit || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, unit: e.target.value },
                                }))
                              }
                              placeholder="e.g. per t-shirt"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Product Image URL / Path</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.imageUrl || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, imageUrl: e.target.value },
                                }))
                              }
                              placeholder="e.g. /products/custom-tshirts/tshirt.webp or https://..."
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Button Text</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.ctaText || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, ctaText: e.target.value },
                                }))
                              }
                              placeholder="e.g. Customize This T-Shirt"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Button Target Link</label>
                            <input
                              type="text"
                              value={websiteContent.spotlight?.ctaLink || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, ctaLink: e.target.value },
                                }))
                              }
                              placeholder="e.g. /products/round-neck-t-shirt"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>

                          <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                              Key Specifications (One per line or comma-separated)
                            </label>
                            <textarea
                              rows={3}
                              value={(websiteContent.spotlight?.specs || []).join("\n")}
                              onChange={(e) => {
                                const lines = e.target.value.split("\n").map(s => s.trim()).filter(Boolean);
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  spotlight: { ...prev.spotlight, specs: lines },
                                }));
                              }}
                              placeholder={"180 GSM Cotton\nBio-Washed Pre-Shrunk\nDirect-to-Film Print\nFade Resistant 50+ Washes"}
                              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 resize-none font-mono"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() =>
                              saveWebsiteChanges(
                                { spotlight: websiteContent.spotlight },
                                "Spotlight Product settings saved!"
                              )
                            }
                            disabled={cmsSaving}
                            className="glow-button font-bold text-xs uppercase tracking-wider py-2 px-5 rounded-xl flex items-center gap-2 cursor-pointer font-mono disabled:opacity-50"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Spotlight Offer</span>
                          </button>
                        </div>
                      </div>

                      {/* Live Preview Card */}
                      <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <h4 className="text-sm font-bold text-white flex items-center gap-2">
                              <Eye className="w-4 h-4 text-indigo-400" />
                              <span>Live Preview Mockup</span>
                            </h4>
                            <span className="text-[10px] text-gray-500 font-mono uppercase">Storefront Section</span>
                          </div>

                          <div className="bg-linear-to-br from-zinc-900 to-black border border-white/10 rounded-2xl p-5 space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2.5 py-1 rounded-full">
                                {websiteContent.spotlight?.tag || "Spotlight"}
                              </span>
                              <span className="text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full">
                                {websiteContent.spotlight?.badge || "Special"}
                              </span>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="relative w-24 h-24 bg-white/5 border border-white/10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                                {websiteContent.spotlight?.imageUrl ? (
                                  <img
                                    src={websiteContent.spotlight.imageUrl}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "/products/custom-tshirts/tshirt.webp";
                                    }}
                                  />
                                ) : (
                                  <ImageIcon className="w-8 h-8 text-gray-600" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-base font-bold text-white leading-tight">
                                  {websiteContent.spotlight?.title || "Product Title"}
                                </h3>
                                <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                                  {websiteContent.spotlight?.subtitle || "Product subtitle description."}
                                </p>
                                <div className="flex items-baseline gap-2 mt-2">
                                  <span className="text-lg font-black text-white font-mono">
                                    {websiteContent.spotlight?.salePrice || "₹349"}
                                  </span>
                                  {websiteContent.spotlight?.originalPrice && (
                                    <span className="text-xs text-gray-500 line-through font-mono">
                                      {websiteContent.spotlight.originalPrice}
                                    </span>
                                  )}
                                  <span className="text-[10px] text-gray-400">
                                    {websiteContent.spotlight?.unit || "per item"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {websiteContent.spotlight?.specs && websiteContent.spotlight.specs.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                                {websiteContent.spotlight.specs.map((spec, i) => (
                                  <span key={i} className="text-[10px] bg-white/5 text-gray-300 px-2 py-0.5 rounded-md border border-white/5">
                                    ✓ {spec}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="pt-2">
                              <div className="w-full py-2.5 rounded-xl bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-bold text-center">
                                {websiteContent.spotlight?.ctaText || "Customize Now"} →
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB: TRUST STATISTICS */}
                  {cmsSubTab === "stats" && (
                    <div className="glass-panel rounded-2xl p-6 space-y-6">
                      <div className="flex items-center justify-between border-b border-white/5 pb-4">
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-indigo-400" />
                            <span>Trust Statistics &amp; Metrics Banner</span>
                          </h4>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            Real-time metrics displayed in the &quot;Trusted by Businesses Across India&quot; grid on the home page.
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            saveWebsiteChanges(
                              { stats: websiteContent.stats },
                              "Trust Statistics saved and updated on storefront!"
                            )
                          }
                          disabled={cmsSaving}
                          className="glow-button font-bold text-xs uppercase tracking-wider py-2 px-5 rounded-xl flex items-center gap-2 cursor-pointer font-mono disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Statistics</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                        {[
                          { key: "productsSold", label: "Products Sold", placeholder: "18,000+" },
                          { key: "ordersLive", label: "Orders Live", placeholder: "4,000+" },
                          { key: "trustedBrands", label: "Trusted Brands", placeholder: "250+" },
                          { key: "deliverySpeed", label: "Delivery Speed", placeholder: "Express" },
                          { key: "premiumProducts", label: "Products Variety", placeholder: "40+" },
                          { key: "qualityCheck", label: "Quality Checks", placeholder: "100%" },
                          { key: "experience", label: "Experience", placeholder: "4+ Years" },
                        ].map((statItem) => (
                          <div key={statItem.key} className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-2">
                            <label className="text-[10px] font-bold uppercase text-gray-400 block truncate">
                              {statItem.label}
                            </label>
                            <input
                              type="text"
                              value={(websiteContent.stats as any)?.[statItem.key] || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  stats: { ...prev.stats, [statItem.key]: e.target.value },
                                }))
                              }
                              placeholder={statItem.placeholder}
                              className="w-full h-9 px-3 bg-black/40 border border-white/10 rounded-lg text-xs font-bold text-white focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Live Visual Preview of the strip */}
                      <div className="mt-4 pt-4 border-t border-white/5">
                        <span className="text-[10px] font-mono uppercase text-gray-500 block mb-3">Live Strip Preview</span>
                        <div className="bg-black/50 border border-white/10 rounded-2xl p-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
                            {[
                              { val: websiteContent.stats?.productsSold || "18,000+", label: "Products Sold" },
                              { val: websiteContent.stats?.ordersLive || "4,000+", label: "Orders Live" },
                              { val: websiteContent.stats?.trustedBrands || "250+", label: "Trusted Brands" },
                              { val: websiteContent.stats?.deliverySpeed || "Express", label: "Delivery" },
                              { val: websiteContent.stats?.premiumProducts || "40+", label: "Premium Products" },
                              { val: websiteContent.stats?.qualityCheck || "100%", label: "Quality Checks" },
                              { val: websiteContent.stats?.experience || "4+ Years", label: "Experience" },
                            ].map((s, idx) => (
                              <div key={idx} className="bg-white/5 rounded-xl p-3 border border-white/5">
                                <div className="text-sm font-black text-white font-mono">{s.val}</div>
                                <div className="text-[9px] text-gray-400 uppercase tracking-wider mt-1">{s.label}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB 3: HERO & ANNOUNCEMENT */}
                  {cmsSubTab === "hero_announcement" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Announcement Bar Settings */}
                      <div className="glass-panel rounded-2xl p-6 space-y-5">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                          <div>
                            <h4 className="text-sm font-bold text-white">Top Announcement Strip</h4>
                            <p className="text-[11px] text-gray-400">Notice bar placed directly at the top of the header.</p>
                          </div>
                          <button
                            onClick={() => {
                              const next = !websiteContent.announcement?.enabled;
                              setWebsiteContent((prev) => ({
                                ...prev,
                                announcement: { ...prev.announcement, enabled: next },
                              }));
                            }}
                            className={`px-3 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider cursor-pointer ${
                              websiteContent.announcement?.enabled ? "glow-badge-emerald" : "glow-badge-zinc"
                            }`}
                          >
                            {websiteContent.announcement?.enabled ? "Enabled" : "Disabled"}
                          </button>
                        </div>

                        {/* Live Preview Strip */}
                        {websiteContent.announcement?.enabled && (
                          <div className="rounded-xl bg-[#171715] border border-white/10 p-3 text-center text-xs text-white flex items-center justify-center gap-2">
                            {websiteContent.announcement.badge && (
                              <span className="bg-[#C9FF00] text-black font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase font-mono">
                                {websiteContent.announcement.badge}
                              </span>
                            )}
                            <span className="truncate">{websiteContent.announcement.text || "Announcement message..."}</span>
                          </div>
                        )}

                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Badge Text</label>
                            <input
                              type="text"
                              value={websiteContent.announcement?.badge || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  announcement: { ...prev.announcement, badge: e.target.value },
                                }))
                              }
                              placeholder="e.g. OPENING SALE, SPECIAL OFFER"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Announcement Message</label>
                            <textarea
                              rows={2}
                              value={websiteContent.announcement?.text || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  announcement: { ...prev.announcement, text: e.target.value },
                                }))
                              }
                              placeholder="Promotional banner message..."
                              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 resize-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Action Link URL</label>
                            <input
                              type="text"
                              value={websiteContent.announcement?.link || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  announcement: { ...prev.announcement, link: e.target.value },
                                }))
                              }
                              placeholder="e.g. /products or /corporate"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => saveWebsiteChanges(undefined, "Announcement settings saved!")}
                            className="glow-button px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer"
                          >
                            Save Announcement
                          </button>
                        </div>
                      </div>

                      {/* Hero Section Copy & Buttons */}
                      <div className="glass-panel rounded-2xl p-6 space-y-5">
                        <div className="border-b border-white/5 pb-4">
                          <h4 className="text-sm font-bold text-white">Hero Supporting Copy &amp; CTAs</h4>
                          <p className="text-[11px] text-gray-400">Buttons and supporting subtext on the homepage hero fold.</p>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Hero Subtitle / Supporting Copy</label>
                            <textarea
                              rows={2}
                              value={websiteContent.hero?.subtitle || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  hero: { ...prev.hero, subtitle: e.target.value },
                                }))
                              }
                              placeholder="Custom printed products for your ideas..."
                              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 resize-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Primary Button Text</label>
                              <input
                                type="text"
                                value={websiteContent.hero?.primaryCtaText || ""}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    hero: { ...prev.hero, primaryCtaText: e.target.value },
                                  }))
                                }
                                placeholder="Shop Products"
                                className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Primary Button Link</label>
                              <input
                                type="text"
                                value={websiteContent.hero?.primaryCtaLink || ""}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    hero: { ...prev.hero, primaryCtaLink: e.target.value },
                                  }))
                                }
                                placeholder="/products"
                                className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Secondary Button Text</label>
                              <input
                                type="text"
                                value={websiteContent.hero?.secondaryCtaText || ""}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    hero: { ...prev.hero, secondaryCtaText: e.target.value },
                                  }))
                                }
                                placeholder="Bulk & Corporate Orders"
                                className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Secondary Button Link</label>
                              <input
                                type="text"
                                value={websiteContent.hero?.secondaryCtaLink || ""}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    hero: { ...prev.hero, secondaryCtaLink: e.target.value },
                                  }))
                                }
                                placeholder="/corporate"
                                className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Handwritten Note</label>
                            <input
                              type="text"
                              value={websiteContent.hero?.taglinePaperNote || ""}
                              onChange={(e) =>
                                setWebsiteContent((prev) => ({
                                  ...prev,
                                  hero: { ...prev.hero, taglinePaperNote: e.target.value },
                                }))
                              }
                              placeholder="YOUR IDEA. OUR PRINT. :)"
                              className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => saveWebsiteChanges(undefined, "Hero section settings saved!")}
                            className="glow-button px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer"
                          >
                            Save Hero Details
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB 4: CONTACT & LINKS */}
                  {cmsSubTab === "contact_links" && (
                    <div className="glass-panel rounded-2xl p-6 space-y-6">
                      <div className="border-b border-white/5 pb-4 flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white">Direct Communication &amp; Social Links</h4>
                          <p className="text-[11px] text-gray-400">Storefront phone numbers, WhatsApp, addresses, and external profiles.</p>
                        </div>
                        <button
                          onClick={() => saveWebsiteChanges(undefined, "Contact & links saved!")}
                          className="glow-button px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer"
                        >
                          Save Contact Details
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Store Phone Number</label>
                          <input
                            type="text"
                            value={websiteContent.contact?.phone || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, phone: e.target.value },
                              }))
                            }
                            placeholder="+91 96320 22529"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">WhatsApp Number (Numeric)</label>
                          <input
                            type="text"
                            value={websiteContent.contact?.whatsapp || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, whatsapp: e.target.value },
                              }))
                            }
                            placeholder="919632022529"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Quick Support Note</label>
                          <input
                            type="text"
                            value={websiteContent.contact?.supportNote || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, supportNote: e.target.value },
                              }))
                            }
                            placeholder="(we reply fast 💬)"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Orders / Support Email</label>
                          <input
                            type="email"
                            value={websiteContent.contact?.email || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, email: e.target.value },
                              }))
                            }
                            placeholder="orders@customworks.in"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Physical Studio Address</label>
                          <input
                            type="text"
                            value={websiteContent.contact?.address || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                contact: { ...prev.contact, address: e.target.value },
                              }))
                            }
                            placeholder="Bangalore, Karnataka, India"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Instagram URL</label>
                          <input
                            type="text"
                            value={websiteContent.links?.instagram || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                links: { ...prev.links, instagram: e.target.value },
                              }))
                            }
                            placeholder="https://www.instagram.com/customworks.in"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono text-[11px]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Designer Name</label>
                          <input
                            type="text"
                            value={websiteContent.links?.designerName || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                links: { ...prev.links, designerName: e.target.value },
                              }))
                            }
                            placeholder="Arnav Paniya"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Designer Portfolio Link</label>
                          <input
                            type="text"
                            value={websiteContent.links?.designerUrl || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                links: { ...prev.links, designerUrl: e.target.value },
                              }))
                            }
                            placeholder="https://arnavpaniya.netlify.app/"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono text-[11px]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Footer Copyright Notice</label>
                          <input
                            type="text"
                            value={websiteContent.footer?.copyrightText || ""}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                footer: { ...prev.footer, copyrightText: e.target.value },
                              }))
                            }
                            placeholder="CustomWorks. All rights reserved."
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB 5: CUSTOM DYNAMIC VARIABLES */}
                  {cmsSubTab === "variables" && (
                    <div className="space-y-6">
                      <div className="glass-panel rounded-2xl p-6 space-y-4">
                        <div className="border-b border-white/5 pb-4">
                          <h4 className="text-sm font-bold text-white">Custom Website Variables Registry</h4>
                          <p className="text-[11px] text-gray-400">
                            Arbitrary key-value parameters accessible by storefront client hooks for discounts, business hours, and policies.
                          </p>
                        </div>

                        {/* Add New Variable Bar */}
                        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                          <input
                            type="text"
                            value={newVarKey}
                            onChange={(e) => setNewVarKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                            placeholder="Variable key (e.g. min_order_free_shipping)"
                            className="w-full sm:w-1/3 h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                          <input
                            type="text"
                            value={newVarValue}
                            onChange={(e) => setNewVarValue(e.target.value)}
                            placeholder="Variable value (e.g. 999 or 3 to 5 business days)"
                            className="w-full sm:flex-1 h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                          <button
                            onClick={() => {
                              if (!newVarKey.trim()) {
                                toast.error("Variable key is required.");
                                return;
                              }
                              const updatedVars = {
                                ...(websiteContent.variables || {}),
                                [newVarKey.trim()]: newVarValue.trim(),
                              };
                              setNewVarKey("");
                              setNewVarValue("");
                              saveWebsiteChanges({ variables: updatedVars }, `Variable '${newVarKey}' added!`);
                            }}
                            className="glow-button px-5 py-2.5 text-xs font-bold font-mono rounded-xl shrink-0 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 inline mr-1" />
                            <span>Add Variable</span>
                          </button>
                        </div>
                      </div>

                      {/* Variables Ledger Table */}
                      <div className="glass-panel rounded-2xl overflow-hidden">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                              <th className="py-4 px-6 w-1/3">Variable Key</th>
                              <th className="py-4 px-6">Current Value</th>
                              <th className="py-4 px-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-xs">
                            {Object.entries(websiteContent.variables || {}).map(([key, val]) => (
                              <tr key={key} className="hover:bg-white/[0.01] transition-colors">
                                <td className="py-3 px-6 font-mono font-bold text-indigo-400 text-xs">
                                  {key}
                                </td>
                                <td className="py-3 px-6">
                                  <input
                                    type="text"
                                    defaultValue={val}
                                    onBlur={(e) => {
                                      if (e.target.value !== val) {
                                        const updatedVars = {
                                          ...(websiteContent.variables || {}),
                                          [key]: e.target.value,
                                        };
                                        saveWebsiteChanges({ variables: updatedVars }, `Updated '${key}'`);
                                      }
                                    }}
                                    className="w-full h-8 px-3 bg-white/5 border border-white/5 focus:border-indigo-500/50 rounded-lg text-xs text-white"
                                  />
                                </td>
                                <td className="py-3 px-6 text-right">
                                  <button
                                    onClick={() => {
                                      if (confirm(`Delete variable '${key}'?`)) {
                                        const copy = { ...(websiteContent.variables || {}) };
                                        delete copy[key];
                                        saveWebsiteChanges({ variables: copy }, `Variable '${key}' removed`);
                                      }
                                    }}
                                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 cursor-pointer"
                                    title="Delete variable"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* SUBTAB: PRICING & SHIPPING RULES */}
                  {cmsSubTab === "pricing_rules" && (
                    <div className="glass-panel rounded-2xl p-6 space-y-6">
                      <div className="border-b border-white/5 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="glow-badge-emerald text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full font-bold">
                              Storewide Rates &amp; Thresholds
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white">Pricing Rules, Bulk Tiers &amp; Delivery Thresholds</h4>
                          <p className="text-[11px] text-gray-400">
                            Configure dynamic free shipping limits, tax rates, standard delivery charges, and volume discount percentages.
                          </p>
                        </div>
                        <button
                          onClick={() => saveWebsiteChanges(undefined, "Pricing & shipping rules saved!")}
                          className="glow-button px-4 py-2 text-xs font-bold font-mono rounded-xl cursor-pointer self-start sm:self-auto"
                        >
                          Save Pricing Rules
                        </button>
                      </div>

                      {/* Thresholds & Shipping Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                            Free Shipping Threshold (₹)
                          </label>
                          <input
                            type="text"
                            value={websiteContent.variables?.min_order_free_shipping || "1000"}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                variables: { ...(prev.variables || {}), min_order_free_shipping: e.target.value },
                              }))
                            }
                            placeholder="e.g. 1000"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                          <p className="text-[10px] text-gray-500">Orders above this cart value receive complimentary delivery.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                            Standard Flat Delivery Fee (₹)
                          </label>
                          <input
                            type="text"
                            value={websiteContent.variables?.standard_delivery_fee || "50"}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                variables: { ...(prev.variables || {}), standard_delivery_fee: e.target.value },
                              }))
                            }
                            placeholder="e.g. 50"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                          <p className="text-[10px] text-gray-500">Applied to standard domestic dispatches below threshold.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                            GST Tax Rate (%)
                          </label>
                          <input
                            type="text"
                            value={websiteContent.variables?.gst_percent || "18"}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                variables: { ...(prev.variables || {}), gst_percent: e.target.value },
                              }))
                            }
                            placeholder="e.g. 18"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                          />
                          <p className="text-[10px] text-gray-500">Standard GST percentage applied at checkout invoices.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                            Standard Turnaround Time
                          </label>
                          <input
                            type="text"
                            value={websiteContent.variables?.turnaround_days || "3 to 5 business days"}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                variables: { ...(prev.variables || {}), turnaround_days: e.target.value },
                              }))
                            }
                            placeholder="e.g. 3 to 5 business days"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                          <p className="text-[10px] text-gray-500">Displayed across product fulfilment &amp; shipping tabs.</p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">
                            Studio Support Operating Hours
                          </label>
                          <input
                            type="text"
                            value={websiteContent.variables?.support_hours || "Mon - Sat: 9:30 AM - 7:30 PM"}
                            onChange={(e) =>
                              setWebsiteContent((prev) => ({
                                ...prev,
                                variables: { ...(prev.variables || {}), support_hours: e.target.value },
                              }))
                            }
                            placeholder="e.g. Mon - Sat: 9:30 AM - 7:30 PM"
                            className="w-full h-10 px-4 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                          />
                          <p className="text-[10px] text-gray-500">Shown in customer support dialogs and contact desk.</p>
                        </div>
                      </div>

                      {/* Storewide Bulk Volume Discount Tiers */}
                      <div className="border-t border-white/5 pt-5 space-y-4">
                        <div>
                          <h5 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                            Storewide Volume Discount Scaling (Fallback Brackets)
                          </h5>
                          <p className="text-[10px] text-gray-400">
                            Automatic quantity-based unit discounts when a product has no custom price matrix.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                            <span className="text-[10px] font-bold text-indigo-400 font-mono block">Tier 1 Bracket (10 – 49 pcs)</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={websiteContent.variables?.volume_discount_tier_1_pct || "10"}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    variables: { ...(prev.variables || {}), volume_discount_tier_1_pct: e.target.value },
                                  }))
                                }
                                className="w-20 h-9 px-3 bg-white/5 border border-white/10 rounded-lg text-xs text-white font-mono"
                              />
                              <span className="text-xs text-gray-400 font-bold">% Discount</span>
                            </div>
                            <p className="text-[9.5px] text-gray-500">Applied automatically to 10–49 unit orders.</p>
                          </div>

                          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                            <span className="text-[10px] font-bold text-indigo-400 font-mono block">Tier 2 Bracket (50 – 99 pcs)</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={websiteContent.variables?.volume_discount_tier_2_pct || "18"}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    variables: { ...(prev.variables || {}), volume_discount_tier_2_pct: e.target.value },
                                  }))
                                }
                                className="w-20 h-9 px-3 bg-white/5 border border-white/10 rounded-lg text-xs text-white font-mono"
                              />
                              <span className="text-xs text-gray-400 font-bold">% Discount</span>
                            </div>
                            <p className="text-[9.5px] text-gray-500">Applied automatically to 50–99 unit orders.</p>
                          </div>

                          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                            <span className="text-[10px] font-bold text-indigo-400 font-mono block">Tier 3 Bracket (100+ pcs)</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={websiteContent.variables?.volume_discount_tier_3_pct || "25"}
                                onChange={(e) =>
                                  setWebsiteContent((prev) => ({
                                    ...prev,
                                    variables: { ...(prev.variables || {}), volume_discount_tier_3_pct: e.target.value },
                                  }))
                                }
                                className="w-20 h-9 px-3 bg-white/5 border border-white/10 rounded-lg text-xs text-white font-mono"
                              />
                              <span className="text-xs text-gray-400 font-bold">% Discount</span>
                            </div>
                            <p className="text-[9.5px] text-gray-500">Wholesale rate for 100+ units.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Orders Ledger */}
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
                      return o && ["designing", "artwork_review"].includes(o.status);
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
                          const mockImage = resolveImageUrl(firstUrl) || "/uploads/designs/design-tee-front.jpg";
                          const hasRevisedDesign = d.designStatus === "change_requested";
                          
                          // Look for revised design URL
                          const revisionEntry = d.artworkReview?.find((r: any) => r.itemId === d.itemId && r.type === "designer_revised");
                          const revisedUrl = revisionEntry?.revisedArtworkUrl || "";

                          return (
                            <div
                              key={index}
                              className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300"
                            >
                              <div className="absolute top-0 left-0 w-full h-[3px] bg-amber-500/50"></div>

                              <div className="flex flex-col md:flex-row gap-6 mb-6">
                                {/* Layout Canvas preview */}
                                <div className="w-full md:w-36 h-36 bg-[#030712] border border-white/5 rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative group shadow-inner">
                                  <img
                                    src={mockImage}
                                    alt="Custom design preview"
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        "/uploads/designs/design-tee-front.jpg";
                                    }}
                                  />
                                  {firstUrl && (
                                    <a
                                      href={resolveImageUrl(firstUrl)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                      <span className="text-[9px] font-bold uppercase text-white bg-black/60 px-2 py-1 rounded font-mono">
                                        View File
                                      </span>
                                    </a>
                                  )}
                                </div>

                                {/* Product Specifications */}
                                <div className="flex-1 space-y-3">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">
                                        {d.orderId}
                                      </span>
                                      <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${hasRevisedDesign ? 'bg-indigo-500' : 'bg-amber-500'}`}></div>
                                      <span className={`text-[9px] font-bold uppercase tracking-wider font-mono ${hasRevisedDesign ? 'text-indigo-400' : 'text-amber-400'}`}>
                                        {hasRevisedDesign ? 'Revision Prepared' : 'Awaiting Review'}
                                      </span>
                                    </div>
                                    <h4 className="text-sm font-bold text-white">{d.productName}</h4>
                                    <div className="flex items-center gap-2 mt-1.5 bg-[#111827]/40 border border-white/5 p-2 rounded-xl">
                                      <div className="h-7 w-7 rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 font-bold flex items-center justify-center text-[10px] overflow-hidden shrink-0">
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
                                      <p className="text-[10px] text-gray-300 font-bold">
                                        Client: {d.customerName}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 gap-2 text-[10px] bg-black/40 p-2.5 rounded-xl border border-white/5 font-mono">
                                    <div className="flex justify-between items-center border-b border-white/5 pb-1">
                                      <span className="text-gray-500">QUANTITY:</span>
                                      <span className="text-gray-200 font-bold">{parsed.quantity} pcs</span>
                                    </div>
                                    <div className="flex justify-between items-start border-b border-white/5 pb-1">
                                      <span className="text-gray-500 shrink-0">TYPE:</span>
                                      <span className="text-gray-200 font-semibold text-right max-w-[70%] break-words">{parsed.type}</span>
                                    </div>
                                    <div className="flex flex-col items-start gap-2">
                                      <span className="text-gray-500 shrink-0">ORIGINAL FILES:</span>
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
                                                  className="flex items-center gap-2 text-indigo-400 font-bold hover:text-indigo-300 hover:bg-indigo-500/10 px-2 py-1.5 rounded-lg transition-colors break-all text-left w-full"
                                                >
                                                  <FileDown size={12} className="shrink-0" />
                                                  <span className="break-all">{filename}</span>
                                                </button>
                                              );
                                            });
                                          })()}
                                        </div>
                                      ) : (
                                        <span className="text-gray-400 font-semibold break-all">{parsed.designFileUploaded}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Revision Decision triggers */}
                              <div className="space-y-4 pt-4 border-t border-white/5">
                                <div>
                                  <span className="text-[9px] font-bold uppercase text-gray-500 block mb-1 font-mono">
                                    Design Description:
                                  </span>
                                  <p className="text-xs text-gray-400 bg-black/20 p-3 rounded-xl border border-white/5 italic">
                                    "{parsed.designDescription}"
                                  </p>
                                </div>

                                {revisedUrl && (
                                  <div className="bg-[#111827]/40 border border-white/5 p-3 rounded-xl space-y-2">
                                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">
                                      Uploaded Approval/Final Design:
                                    </p>
                                    <div className="flex items-center justify-between">
                                      <a
                                        href={resolveImageUrl(revisedUrl)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-indigo-300 font-bold hover:underline flex items-center gap-1.5 break-all"
                                      >
                                        <FileDown size={12} className="shrink-0 text-indigo-400" />
                                        <span className="break-all">{revisedUrl.split('/').pop()}</span>
                                      </a>
                                    </div>
                                    {revisionEntry?.notes && (
                                      <p className="text-[10px] text-gray-400 italic font-medium">
                                        Notes: "{revisionEntry.notes}"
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
                                     className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-white"
                                   >
                                     <Check className="w-3.5 h-3.5" />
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
                                         className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-center"
                                       >
                                         <MessageCircle className="w-3.5 h-3.5" />
                                         <span>Send Design Approval (WhatsApp)</span>
                                       </a>
                                     );
                                   })()}

                                   {/* Option B: Requires Changes Workflow */}
                                   <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 space-y-3">
                                     <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">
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
                                           className="w-full py-2 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-xs font-bold text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer text-center"
                                         >
                                           <MessageCircle className="w-3.5 h-3.5" />
                                           <span>Send Design Approval (WhatsApp)</span>
                                         </a>
                                       );
                                     })()}

                                    <div className="space-y-1.5 pt-1">
                                      <label className="text-[9px] font-mono font-bold text-gray-500 block">
                                        UPLOAD APPROVAL/FINAL DESIGN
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
                                        className="w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20"
                                      />
                                    </div>
                                    <div className="space-y-1.5">
                                      <textarea
                                        value={revisionNotes[d.itemId] || ""}
                                        onChange={(e) => setRevisionNotes(prev => ({ ...prev, [d.itemId]: e.target.value }))}
                                        rows={1}
                                        placeholder="Approval details / revision notes..."
                                        className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500 font-medium"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleUploadRevisedArtwork(d.orderId, d.itemId)}
                                      disabled={!revisedFiles[d.itemId]}
                                      className="w-full py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-[10px] text-white font-bold transition-all cursor-pointer inline-flex items-center justify-center gap-1"
                                    >
                                      <Upload className="w-3.5 h-3.5" /> Upload Approval/Final Design
                                    </button>

                                    {hasRevisedDesign && (
                                      <button
                                        type="button"
                                        onClick={() => handleMarkPrintReady(d.orderId, d.itemId)}
                                        className="w-full py-2.5 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-750 text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-500/30 shadow-lg shadow-indigo-500/10"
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
                              className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300"
                            >
                              <div className="absolute top-0 left-0 w-full h-[3px] bg-purple-500/50"></div>

                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">
                                      {o.id}
                                    </span>
                                    <span className="text-[10px] text-gray-500 font-mono">{dStr}</span>
                                  </div>
                                  <span
                                    className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full tracking-wider font-mono ${
                                      o.status === "printing_in_progress"
                                        ? "bg-purple-500/10 text-purple-400 border border-purple-500/25 animate-pulse"
                                        : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25"
                                    }`}
                                  >
                                    {o.status === "printing_in_progress" ? "Printing" : "Awaiting Print"}
                                  </span>
                                </div>

                                  <div className="bg-[#111827]/25 border border-white/5 p-4 rounded-xl flex items-center gap-3">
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
                                   <div className="space-y-0.5">
                                     <p className="text-xs font-bold text-white">Client: {o.customerSnapshot.name}</p>
                                     <p className="text-[10px] text-gray-400 font-mono">{o.customerSnapshot.phone}</p>
                                   </div>
                                  </div>

                                <div className="space-y-3">
                                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">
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
                                        className="bg-black/25 border border-white/5 rounded-xl p-3.5 space-y-2.5"
                                      >
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <h5 className="text-xs font-bold text-white">{item.productName}</h5>
                                            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                                              Qty: {item.quantity} | Type: {parsed.type}
                                            </p>
                                          </div>
                                        </div>

                                        {finalArtworkUrl ? (
                                          <button
                                            type="button"
                                            onClick={() => downloadFile(finalArtworkUrl, designFilename)}
                                            className="w-full py-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-500/25 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                                          >
                                            <FileDown size={14} />
                                            <span>Download Final Approved Design</span>
                                          </button>
                                        ) : (
                                          <p className="text-[10px] text-gray-500 italic">No artwork files attached.</p>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="pt-4 border-t border-white/5 mt-4 flex gap-2">
                                {o.status === "approved_for_printing" && (
                                  <button
                                    onClick={() => handleAdvanceStatus(o.id, "printing_in_progress")}
                                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-500/20"
                                  >
                                    <Sliders className="w-3.5 h-3.5" />
                                    <span>Start Printing</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => handleAdvanceStatus(o.id, "ready_to_ship")}
                                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-xs font-bold text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer border border-emerald-500/20"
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
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Today's Sales</p>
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
                  <div className="glass-panel rounded-2xl p-5 flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-bold text-white">Registered Products Catalog</h4>
                      <p className="text-[10px] text-gray-400 font-medium">
                        Inventory listing for the storefront customizer
                      </p>
                    </div>

                    <button
                      onClick={() => handleOpenProductModal()}
                      className="glow-button font-bold text-xs uppercase tracking-widest py-2.5 px-4 rounded-xl flex items-center gap-1.5 cursor-pointer font-mono"
                    >
                      <Plus className="w-4 h-4 animate-pulse" />
                      <span>Register Product</span>
                    </button>
                  </div>

                  {/* Registered products grid */}
                  <div className="glass-panel rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/5 text-[9px] text-gray-400 font-bold uppercase tracking-wider bg-white/[0.01] font-mono">
                            <th className="py-4 px-6">ID</th>
                            <th className="py-4 px-6">Product name</th>
                            <th className="py-4 px-6">Base Unit Price</th>
                            <th className="py-4 px-6">Raw Stock Balance</th>
                            <th className="py-4 px-6">MOQ</th>
                            <th className="py-4 px-6">Custom variants</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6 text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs font-semibold">
                          {products.map((p) => {
                            let statusClass = "glow-badge-zinc";
                            if (p.status === "Active")
                              statusClass = "glow-badge-emerald";
                            else if (p.status === "Draft")
                              statusClass = "glow-badge-amber";
                            else if (p.status === "Archived")
                              statusClass = "glow-badge-zinc";

                            return (
                              <tr
                                key={p.id}
                                className="hover:bg-white/[0.01] border-b border-white/5 transition-colors"
                              >
                                <td className="py-4 px-6 font-bold font-mono text-gray-200 text-xs">
                                  {p.id}
                                </td>
                                <td className="py-4 px-6 font-bold text-white flex items-center gap-2">
                                  <Package className="w-3.5 h-3.5 text-indigo-400" />
                                  <span>{p.name}</span>
                                </td>
                                <td className="py-4 px-6 font-bold text-gray-200 font-mono">
                                  {formatINR(p.price)}
                                </td>
                                <td
                                  className={`py-4 px-6 font-mono font-bold ${
                                    p.stock < 15 ? "text-rose-400 font-black animate-pulse" : "text-gray-300"
                                  }`}
                                >
                                  {p.stock} units raw
                                </td>
                                <td className="py-4 px-6 font-bold text-indigo-400 font-mono">
                                  {p.moq || 1} units
                                </td>
                                <td className="py-4 px-6 font-semibold text-gray-400">{p.variants}</td>
                                <td className="py-4 px-6">
                                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full tracking-wider font-mono ${statusClass}`}>
                                    {p.status}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <button
                                    onClick={() => handleOpenProductModal(p)}
                                    className="glow-button-secondary text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg inline-flex items-center gap-1 text-gray-300 mr-2 cursor-pointer font-mono"
                                  >
                                    <Sliders className="w-3 h-3 text-[#6366f1]" />
                                    <span>Adjust</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="bg-transparent hover:bg-rose-500/10 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg transition-all duration-300 inline-flex items-center gap-1 cursor-pointer font-mono"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Remove</span>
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
                // Build contact list grouped by phone
                const contactMap = new Map<string, { phone: string; orderIds: Set<string>; count: number; lastTimestamp: string; lastMessage: string }>();
                whatsappLogs.forEach((log) => {
                  const phone = log.phone || "Unknown";
                  const ts = log.sent_at || log.sentAt || "";
                  if (!contactMap.has(phone)) {
                    contactMap.set(phone, { phone, orderIds: new Set(), count: 0, lastTimestamp: ts, lastMessage: log.message || "" });
                  }
                  const entry = contactMap.get(phone)!;
                  entry.count++;
                  const oid = log.order_id || log.orderId;
                  if (oid) entry.orderIds.add(String(oid));
                  if (ts && (!entry.lastTimestamp || new Date(ts) > new Date(entry.lastTimestamp))) {
                    entry.lastTimestamp = ts;
                    entry.lastMessage = log.message || "";
                  }
                });
                const contacts = Array.from(contactMap.values()).sort((a, b) => {
                  if (!a.lastTimestamp) return 1;
                  if (!b.lastTimestamp) return -1;
                  return new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime();
                });
                const filteredLogs = selectedCrmContact
                  ? whatsappLogs.filter((l) => (l.phone || "Unknown") === selectedCrmContact).sort((a, b) => {
                      const ta = new Date(a.sent_at || a.sentAt || 0).getTime();
                      const tb = new Date(b.sent_at || b.sentAt || 0).getTime();
                      return ta - tb;
                    })
                  : [];

                return (
                <div className="space-y-4">
                  {/* Header */}
                  <div className="glass-panel rounded-2xl p-5 flex justify-between items-center">
                    <div>
                      <h4 className="text-sm font-bold text-white">Communications CRM · Chat Hub</h4>
                      <p className="text-[10px] text-gray-400 font-medium">
                        Unified view of all WhatsApp &amp; Email dispatches per client
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                        <MessageCircle className="w-3 h-3" /> WhatsApp
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
                        <Mail className="w-3 h-3" /> Email
                      </span>
                    </div>
                  </div>

                  {/* Split Pane */}
                  <div className="flex gap-4 h-[calc(100vh-280px)]">
                    {/* Left Pane – Contact List */}
                    <div className="w-[35%] glass-panel rounded-2xl flex flex-col overflow-hidden">
                      <div className="px-4 py-3 border-b border-white/5">
                        <h5 className="text-xs font-bold text-gray-300 uppercase tracking-wider">Client Channels</h5>
                        <p className="text-[9px] text-gray-500 mt-0.5">{contacts.length} contacts</p>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {contacts.length === 0 ? (
                          <div className="p-10 text-center flex flex-col items-center justify-center gap-3">
                            <MessageCircle className="w-9 h-9 text-indigo-400 bg-indigo-500/10 p-2 rounded-full border border-indigo-500/20" />
                            <h4 className="text-xs font-bold text-white">No Contacts Yet</h4>
                            <p className="text-[10px] text-gray-500">Communication logs will appear here.</p>
                          </div>
                        ) : (
                          contacts.map((c) => {
                            const isActive = selectedCrmContact === c.phone;
                            const lastTs = c.lastTimestamp ? new Date(c.lastTimestamp).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
                            return (
                              <button
                                key={c.phone}
                                onClick={() => setSelectedCrmContact(c.phone)}
                                className={`w-full text-left px-4 py-3.5 border-b border-white/5 transition-all duration-150 hover:bg-white/[0.03] ${
                                  isActive ? "bg-indigo-500/10 border-l-2 border-l-indigo-500" : ""
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className={`text-xs font-bold font-mono ${isActive ? "text-indigo-300" : "text-gray-200"}`}>{c.phone}</span>
                                  <span className="text-[9px] text-gray-500 font-mono">{lastTs}</span>
                                </div>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <span className="text-[9px] text-gray-500 font-medium">Orders: {Array.from(c.orderIds).map((id) => `#${id}`).join(", ") || "—"}</span>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                  <p className="text-[10px] text-gray-500 truncate max-w-[70%]">{c.lastMessage}</p>
                                  <span className="glow-badge-purple text-[8px] font-bold px-1.5 py-0.5 rounded-full">{c.count}</span>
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
                            <MessageCircle className="w-7 h-7 text-indigo-400" />
                          </div>
                          <h4 className="text-sm font-bold text-white">Select a Contact</h4>
                          <p className="text-[10px] text-gray-500 text-center max-w-xs">
                            Choose a client from the left panel to view the full communication thread.
                          </p>
                        </div>
                      ) : (
                        <>
                          {/* Thread Header */}
                          <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-white font-mono">{selectedCrmContact}</h5>
                              <p className="text-[9px] text-gray-500 mt-0.5">{filteredLogs.length} messages</p>
                            </div>
                            <button
                              onClick={() => setSelectedCrmContact(null)}
                              className="text-gray-500 hover:text-gray-300 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {/* Messages */}
                          <div
                            className="flex-1 overflow-y-auto custom-scrollbar px-5 py-4 space-y-3"
                            ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }}
                          >
                            {filteredLogs.map((log) => {
                              const isEmail = (log.event || "").startsWith("Email:");
                              const ts = log.sent_at || log.sentAt ? new Date(log.sent_at || log.sentAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
                              return (
                                <div key={log.id} className="flex flex-col gap-1">
                                  {/* Bubble */}
                                  <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 border ${
                                      isEmail
                                        ? "bg-indigo-500/10 border-indigo-500/20"
                                        : "bg-emerald-500/10 border-emerald-500/20"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 mb-1.5">
                                      {isEmail ? (
                                        <Mail className="w-3 h-3 text-indigo-400 flex-shrink-0" />
                                      ) : (
                                        <MessageCircle className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                                      )}
                                      <span
                                        className={`text-[9px] font-bold font-mono uppercase tracking-wider ${
                                          isEmail ? "text-indigo-400" : "text-emerald-400"
                                        }`}
                                      >
                                        {log.event}
                                      </span>
                                      {(log.order_id || log.orderId) && (
                                        <span className="text-[9px] font-bold text-indigo-400 font-mono ml-auto">
                                          #{log.order_id || log.orderId}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-gray-300 font-mono whitespace-pre-wrap leading-relaxed">
                                      {log.message}
                                    </p>
                                  </div>
                                  {/* Timestamp + Admin */}
                                  <div className="flex items-center gap-2 ml-2">
                                    <span className="text-[9px] text-gray-600 font-mono">{ts}</span>
                                    {(log.adminUser || log.admin_user) && (log.adminUser || log.admin_user) !== 'System' && (
                                      <span className="text-[8px] text-amber-500/70 font-mono">· by {log.adminUser || log.admin_user}</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                );
              })()}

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
              className="fixed top-0 right-0 bottom-0 w-full max-w-[550px] bg-[#070b13]/90 backdrop-blur-xl border-l border-white/5 shadow-2xl z-50 flex flex-col justify-between overflow-hidden"
            >
              {/* Drawer Top Header */}
              <div className="h-20 px-6 border-b border-white/5 flex items-center justify-between bg-black/20 relative">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>
                <h3 className="text-xs font-bold uppercase text-white tracking-widest inline-flex items-center gap-2 font-mono">
                  <Sliders className="w-4 h-4 text-indigo-400" />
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
                      className="h-8 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-[10px] font-bold uppercase text-indigo-400 cursor-pointer transition-all font-mono"
                    >
                      Edit Order
                    </button>
                  )}
                  <button
                    onClick={() => setInspectedOrderId(null)}
                    className="h-8 w-8 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 flex items-center justify-center transition-colors cursor-pointer text-gray-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-black/10">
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
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">CITY</label>
                            <input
                              type="text"
                              value={editFormOrder.shippingAddress.city}
                              onChange={(e) => setEditFormOrder({
                                ...editFormOrder,
                                shippingAddress: { ...editFormOrder.shippingAddress, city: e.target.value }
                              })}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">STATE</label>
                            <input
                              type="text"
                              value={editFormOrder.shippingAddress.state}
                              onChange={(e) => setEditFormOrder({
                                ...editFormOrder,
                                shippingAddress: { ...editFormOrder.shippingAddress, state: e.target.value }
                              })}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-gray-500 font-mono block mb-1">PINCODE</label>
                            <input
                              type="text"
                              value={editFormOrder.shippingAddress.pincode}
                              onChange={(e) => setEditFormOrder({
                                ...editFormOrder,
                                shippingAddress: { ...editFormOrder.shippingAddress, pincode: e.target.value }
                              })}
                              className="w-full bg-[#030712] border border-white/5 rounded-lg p-2 text-xs text-white placeholder:text-gray-650 focus:outline-none focus:border-indigo-500 font-medium"
                            />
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
                    <div className="flex gap-3 bg-[#111827]/40 p-4 border border-white/5 rounded-2xl">
                      {(() => {
                        const workflow = [
                          "order_received",
                          "processing",
                          "artwork_review",
                          "approved_for_printing",
                          "printing_in_progress",
                          "packed",
                          "dispatched",
                          "delivered"
                        ];
                        const curIdx = workflow.indexOf(inspectedOrder.status);
                        const canAdvance = curIdx !== -1 && curIdx < workflow.length - 1;

                        return canAdvance ? (
                          <button
                            onClick={() => handleAdvanceStatus(inspectedOrder.id, workflow[curIdx + 1])}
                            className="flex-1 glow-button text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                          >
                            <Truck className="w-4 h-4" />
                            <span>Advance: {workflow[curIdx + 1].toUpperCase().replace(/_/g, " ")}</span>
                          </button>
                        ) : (
                          <div className="flex-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs uppercase tracking-wider py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 select-none font-mono">
                            <Check className="w-4 h-4" />
                            <span>Fulfillment Completed</span>
                          </div>
                        );
                      })()}

                      {inspectedOrder.payment.status !== "paid" && (
                        <button
                          onClick={() => handleRecordSettlement(inspectedOrder.id)}
                          className="flex-1 glow-button-secondary text-gray-300 hover:text-white font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                        >
                          <CreditCard className="w-4 h-4 text-indigo-400" />
                          <span>Reconcile balance</span>
                        </button>
                      )}
                    </div>

                    {/* Profile and Destination details */}
                    <div className="grid grid-cols-2 gap-6 bg-[#111827]/20 border border-white/5 p-5 rounded-2xl">
                      <div>
                        <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block mb-2 font-mono">
                          Customer Profile
                        </span>
                        <p className="text-sm font-bold text-white">{inspectedOrder.customerSnapshot.name}</p>
                        <p className="text-xs text-gray-300 mt-1 font-mono">
                          {inspectedOrder.customerSnapshot.email}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 font-mono">
                          {inspectedOrder.customerSnapshot.phone}
                        </p>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block mb-2 font-mono">
                          Shipping Destination
                        </span>
                        <p className="text-xs font-bold text-white">{inspectedOrder.shippingAddress.name}</p>
                        <p className="text-xs text-gray-400 leading-relaxed mt-1">
                          {inspectedOrder.shippingAddress.line1}
                          <br />
                          {inspectedOrder.shippingAddress.line2 && (
                            <>
                              {inspectedOrder.shippingAddress.line2}
                              <br />
                            </>
                          )}
                          {inspectedOrder.shippingAddress.city}, {inspectedOrder.shippingAddress.state} —{" "}
                          <span className="font-mono text-gray-300">{inspectedOrder.shippingAddress.pincode}</span>
                        </p>
                      </div>
                    </div>

                    {/* Customized product list */}
                    <div className="space-y-3">
                      <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block font-mono">
                        Customized Items
                      </span>
                      {inspectedOrder.items.map((item, index) => {
                        const parsedItem = parseCustomOptions(item);
                        const firstUrl = parsedItem.designFileUrl ? parsedItem.designFileUrl.split(",")[0].trim() : "";
                        const mockImage = resolveImageUrl(firstUrl) || "/uploads/designs/design-tee-front.jpg";
                        return (
                          <div
                            key={index}
                            className="bg-[#111827]/40 border border-white/5 rounded-2xl p-4 flex gap-4"
                          >
                            <div className="w-20 h-20 bg-black/60 border border-white/5 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                              <img
                                src={mockImage}
                                alt="thumbnail"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=200";
                                }}
                              />
                            </div>
                            <div className="flex-1 space-y-1.5 font-mono">
                              <h4 className="text-xs font-bold text-white font-sans">{item.productName}</h4>
                              <p className="text-[9px] text-gray-400 font-semibold uppercase tracking-wider">
                                Qty: {item.quantity} × {formatINR(item.unitPrice)}
                              </p>
                              
                              <div className="text-[10px] bg-black/45 p-2.5 rounded-xl border border-white/5 text-gray-300 mt-2 space-y-1.5">
                                <div className="flex justify-between items-center border-b border-white/5 pb-1">
                                  <span className="text-gray-500 font-bold">QUANTITY:</span>
                                  <span className="text-white font-bold">{parsedItem.quantity} pcs</span>
                                </div>
                                <div className="flex justify-between items-start border-b border-white/5 pb-1">
                                  <span className="text-gray-500 font-bold shrink-0">TYPE:</span>
                                  <span className="text-gray-200 font-semibold text-right max-w-[70%] break-words">{parsedItem.type}</span>
                                </div>
                                <div className="flex flex-col items-start gap-2 border-b border-white/5 pb-1">
                                  <span className="text-gray-500 font-bold shrink-0">DESIGN FILES:</span>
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
                                              className="flex items-center gap-2 text-indigo-400 font-bold hover:text-indigo-300 hover:bg-indigo-500/10 px-2 py-1.5 rounded-lg transition-colors break-all text-left"
                                            >
                                              <FileDown size={12} className="shrink-0" />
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
                                          className="flex items-center gap-1.5 mt-1 text-[9px] font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-500/20 w-fit"
                                        >
                                          <FileDown size={10} />
                                          Download All ({parsedItem.designFileUrl.split(",").length} files)
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-gray-400 font-semibold break-all">{parsedItem.designFileUploaded}</span>
                                  )}
                                </div>
                                <div className="border-b border-white/5 pb-1.5">
                                  <span className="text-gray-500 font-bold block mb-1">DESIGN DESCRIPTION:</span>
                                  <p className="text-xs text-gray-400 bg-black/20 p-2 rounded-lg border border-white/5 italic">
                                    "{parsedItem.designDescription}"
                                  </p>
                                </div>
                                <div className="flex justify-between items-center pt-0.5">
                                  <span className="text-gray-500 font-bold">DESIGN STATUS:</span>
                                  <span className="text-[#6366f1] uppercase font-bold">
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
                    <div className="bg-[#111827]/40 border border-white/5 p-5 rounded-2xl space-y-3.5 font-mono">
                      <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block">
                        Ledger Pricing Statement
                      </span>
                      <div className="space-y-2 text-xs font-semibold text-gray-400">
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="text-white">{formatINR(inspectedOrder.pricing.subtotal)}</span>
                        </div>
                        {inspectedOrder.pricing.discountAmount > 0 && (
                          <div className="flex justify-between text-[#6366f1]">
                            <span>Discount (applied {inspectedOrder.pricing.discountCode})</span>
                            <span>-{formatINR(inspectedOrder.pricing.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>GST (18% applied tax)</span>
                          <span className="text-white">{formatINR(inspectedOrder.pricing.gst)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping charges</span>
                          <span className="text-white">
                            {formatINR(inspectedOrder.pricing.shippingCharge)}
                          </span>
                        </div>
                        <div className="h-px bg-white/5 my-2"></div>
                        <div className="flex justify-between text-white font-bold text-sm">
                          <span>Invoice Grand Total</span>
                          <span className="text-[#6366f1] font-black">
                            {formatINR(inspectedOrder.pricing.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status history log timeline */}
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block font-mono">
                        Ledger Tracking Timeline Logs
                      </span>
                      <div className="bg-[#111827]/20 border border-white/5 rounded-2xl p-5 space-y-4">
                        {inspectedOrder.statusHistory.map((h, i) => {
                          const d = new Date(h.changedAt);
                          const dStr = `${d.getDate()} ${monthsShort[d.getMonth()]} ${d
                            .getHours()
                            .toString()
                            .padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
                          return (
                            <div
                              key={i}
                              className="relative pl-6 pb-4 last:pb-0 border-l border-white/5"
                            >
                              <div className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-[#6366f1]/20 border border-[#6366f1]"></div>
                              <p className="text-xs font-bold text-white capitalize leading-none">
                                {h.status.replace(/_/g, " ")}
                              </p>
                              <p className="text-[10px] text-gray-500 font-semibold mt-1 font-mono">
                                {dStr} — Logged by: {h.changedBy}
                              </p>
                              <p className="text-xs text-gray-400 mt-1.5 italic font-medium">
                                "{h.note || "Status updated."}"
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Notes addition internally */}
                    <div className="space-y-4">
                      <span className="text-[9px] font-bold uppercase text-gray-500 tracking-wider block font-mono">
                        CRM Internal Operator Notes
                      </span>
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Log internal operator details..."
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className="flex-1 glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650"
                          />
                          <button
                            onClick={() => handleAddNote(inspectedOrder.id)}
                            className="glow-button font-bold text-xs uppercase tracking-widest px-4 rounded-xl cursor-pointer font-mono"
                          >
                            Log
                          </button>
                        </div>
                        <div className="space-y-2.5 max-h-48 overflow-y-auto">
                          {inspectedOrder.adminNotes.length === 0 ? (
                            <p className="text-xs text-gray-500 italic p-3 text-center">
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
                                  className="bg-[#111827]/40 border border-white/5 rounded-xl p-3 space-y-1.5"
                                >
                                  <div className="flex justify-between font-mono text-[9px]">
                                    <span className="font-bold text-indigo-400 uppercase">
                                      {n.addedBy}
                                    </span>
                                    <span className="text-gray-500 font-semibold">{dStr}</span>
                                  </div>
                                  <p className="text-xs text-gray-300 font-medium italic">"{n.note}"</p>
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
                  will be dispatched directly to the customer's portal dashboard.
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

      {/* Modal: Base Product Registry CRUD Form */}
      <AnimatePresence>
        {productModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProductModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />

            {/* Form modal container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="glass-panel rounded-2xl w-full max-w-[600px] p-6 shadow-2xl relative overflow-hidden z-10"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-[#6366f1]"></div>

              <div className="flex justify-between items-center mb-6">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white inline-flex items-center gap-2 font-mono">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  <span>{editingProduct ? "Adjust Registered Product" : "Register Product"}</span>
                </h4>
                <button
                  onClick={() => setProductModalOpen(false)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Tab Selector inside modal */}
              <div className="flex border-b border-white/5 mb-6 text-[10px] font-bold uppercase tracking-wider font-mono">
                {[
                  { id: "general", label: "General Info" },
                  { id: "assets", label: "Assets & Artwork" },
                  { id: "specs", label: "Specs & Rules" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setProdFormTab(tab.id as any)}
                    className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${
                      prodFormTab === tab.id
                        ? "border-[#6366f1] text-[#6366f1] font-black"
                        : "border-transparent text-gray-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs font-semibold text-gray-400">
                {prodFormTab === "general" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Product name
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.name}
                        onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                        placeholder="e.g. Classic Oversized Heavyweight Tee"
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Description
                      </label>
                      <textarea
                        value={prodForm.description}
                        onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                        placeholder="Detailed product descriptions..."
                        rows={3}
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-sans resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                          Base Price (INR)
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={prodForm.price}
                          onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                          placeholder="e.g. 1499"
                          className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                          Raw Stock
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={prodForm.stock}
                          onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                          placeholder="e.g. 120"
                          className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                          MOQ
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={prodForm.moq}
                          onChange={(e) => setProdForm({ ...prodForm, moq: e.target.value })}
                          placeholder="e.g. 50"
                          className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Status classification
                      </label>
                      <select
                        value={prodForm.status}
                        onChange={(e) =>
                          setProdForm({ ...prodForm, status: e.target.value as "Active" | "Draft" | "Archived" })
                        }
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white font-mono cursor-pointer uppercase font-bold"
                      >
                        <option value="Active">ACTIVE IN CATALOG</option>
                        <option value="Draft">DRAFT / DORMANT</option>
                        <option value="Archived">ARCHIVED / DISCONTINUED</option>
                      </select>
                    </div>
                  </div>
                )}

                {prodFormTab === "assets" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Product image URLs (comma-separated)
                      </label>
                      <textarea
                        value={prodForm.images}
                        onChange={(e) => setProdForm({ ...prodForm, images: e.target.value })}
                        placeholder="e.g. https://images.unsplash.com/photo-1, https://images.unsplash.com/photo-2"
                        rows={4}
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-mono resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Upload Requirements
                      </label>
                      <textarea
                        value={prodForm.uploadRequirements}
                        onChange={(e) => setProdForm({ ...prodForm, uploadRequirements: e.target.value })}
                        placeholder="e.g. Artwork must be high-resolution PDF or transparent PNG, minimum 300 DPI."
                        rows={4}
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-655 font-sans resize-none"
                      />
                    </div>
                  </div>
                )}

                {prodFormTab === "specs" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Available variants (options)
                      </label>
                      <input
                        type="text"
                        required
                        value={prodForm.variants}
                        onChange={(e) => setProdForm({ ...prodForm, variants: e.target.value })}
                        placeholder="e.g. S, M, L, XL / Black, White, Charcoal, Beige"
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Specifications (materials, dimensions, etc.)
                      </label>
                      <textarea
                        value={prodForm.specifications}
                        onChange={(e) => setProdForm({ ...prodForm, specifications: e.target.value })}
                        placeholder="e.g. Material: 100% Cotton, Weight: 240 GSM"
                        rows={3}
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-sans resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold uppercase text-gray-500 tracking-wider mb-2 font-mono">
                        Custom Pricing Rules
                      </label>
                      <textarea
                        value={prodForm.pricingRules}
                        onChange={(e) => setProdForm({ ...prodForm, pricingRules: e.target.value })}
                        placeholder="e.g. MOQ: 50+, Bulk discount: 10% off for 100+"
                        rows={3}
                        className="w-full glass-input rounded-xl px-4 py-3 text-xs text-white placeholder-gray-650 font-sans resize-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setProductModalOpen(false)}
                    className="px-4 py-2 bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/5 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="glow-button px-5 py-2 rounded-xl text-xs font-bold cursor-pointer font-mono"
                  >
                    Save product profile
                  </button>
                </div>
              </form>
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
        {/* Testimonial Add/Edit Modal */}
        {testimonialModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTestimonialModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="glass-panel rounded-2xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden z-10 border border-white/10"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-indigo-500"></div>
              <div className="flex justify-between items-center mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span>{editingTestimonial ? "Edit Storefront Testimonial" : "Add Storefront Testimonial"}</span>
                </h4>
                <button
                  onClick={() => setTestimonialModalOpen(false)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const name = (form.elements.namedItem("t_name") as HTMLInputElement).value;
                  const role = (form.elements.namedItem("t_role") as HTMLInputElement).value;
                  const review = (form.elements.namedItem("t_review") as HTMLTextAreaElement).value;
                  const rating = Number((form.elements.namedItem("t_rating") as HTMLSelectElement).value) || 5;
                  const gender = (form.elements.namedItem("t_gender") as HTMLSelectElement).value as any;
                  const avatarUrl = (form.elements.namedItem("t_avatar") as HTMLInputElement).value;
                  const active = (form.elements.namedItem("t_active") as HTMLInputElement).checked;

                  let updated: any[];
                  if (editingTestimonial) {
                    updated = websiteContent.testimonials.map((item) =>
                      item.id === editingTestimonial.id
                        ? { ...item, name, role, review, rating, gender, avatarUrl, active }
                        : item
                    );
                  } else {
                    const newItem = {
                      id: `test-${Date.now()}`,
                      name,
                      role,
                      review,
                      rating,
                      gender,
                      avatarUrl,
                      active,
                    };
                    updated = [newItem, ...(websiteContent.testimonials || [])];
                  }

                  saveWebsiteChanges({ testimonials: updated }, editingTestimonial ? "Testimonial updated!" : "Testimonial added!");
                  setTestimonialModalOpen(false);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Customer Name</label>
                    <input
                      name="t_name"
                      required
                      defaultValue={editingTestimonial?.name || ""}
                      placeholder="e.g. Kunal Shah"
                      className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Role or Organization</label>
                    <input
                      name="t_role"
                      required
                      defaultValue={editingTestimonial?.role || ""}
                      placeholder="e.g. Operations Manager"
                      className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Rating (1 to 5 Stars)</label>
                    <select
                      name="t_rating"
                      defaultValue={editingTestimonial?.rating || 5}
                      className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                      <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                      <option value={3}>⭐⭐⭐ (3 Stars)</option>
                      <option value={2}>⭐⭐ (2 Stars)</option>
                      <option value={1}>⭐ (1 Star)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Avatar Silhouette</label>
                    <select
                      name="t_gender"
                      defaultValue={editingTestimonial?.gender || "man"}
                      className="w-full h-10 px-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    >
                      <option value="man">Man Avatar (Blue)</option>
                      <option value="woman">Woman Avatar (Pink)</option>
                      <option value="neutral">Neutral Avatar</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Custom Avatar Image URL (Optional)</label>
                  <input
                    name="t_avatar"
                    defaultValue={editingTestimonial?.avatarUrl || ""}
                    placeholder="https://... or /images/..."
                    className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Testimonial Quote</label>
                  <textarea
                    name="t_review"
                    required
                    rows={3}
                    defaultValue={editingTestimonial?.review || ""}
                    placeholder="What the customer said about CustomWorks quality and turnaround..."
                    className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 resize-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="t_active"
                    name="t_active"
                    defaultChecked={editingTestimonial ? editingTestimonial.active : true}
                    className="w-4 h-4 accent-indigo-500 cursor-pointer rounded"
                  />
                  <label htmlFor="t_active" className="text-xs text-gray-300 font-medium cursor-pointer">
                    Display actively on storefront review marquee
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setTestimonialModalOpen(false)}
                    className="px-4 py-2 bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/5 text-xs font-bold rounded-xl cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="glow-button px-5 py-2 rounded-xl text-xs font-bold cursor-pointer font-mono"
                  >
                    Save Testimonial
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Partner Client Add/Edit Modal */}
        {clientModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setClientModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="glass-panel rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden z-10 border border-white/10"
            >
              <div className="absolute top-0 left-0 w-full h-[3px] bg-indigo-500"></div>
              <div className="flex justify-between items-center mb-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2 font-mono">
                  <ImageIcon className="w-4 h-4 text-indigo-400" />
                  <span>{editingClient ? "Edit Brand Partner" : "Add Brand Partner Logo"}</span>
                </h4>
                <button
                  onClick={() => setClientModalOpen(false)}
                  className="text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const name = (form.elements.namedItem("c_name") as HTMLInputElement).value;
                  const logoUrl = (form.elements.namedItem("c_logo") as HTMLInputElement).value;
                  const websiteUrl = (form.elements.namedItem("c_web") as HTMLInputElement).value;
                  const active = (form.elements.namedItem("c_active") as HTMLInputElement).checked;

                  let updated: any[];
                  if (editingClient) {
                    updated = websiteContent.clients.map((item) =>
                      item.id === editingClient.id ? { ...item, name, logoUrl, websiteUrl, active } : item
                    );
                  } else {
                    const newItem = {
                      id: `client-${Date.now()}`,
                      name,
                      logoUrl,
                      websiteUrl,
                      active,
                    };
                    updated = [...(websiteContent.clients || []), newItem];
                  }

                  saveWebsiteChanges({ clients: updated }, editingClient ? "Brand partner updated!" : "Brand partner added!");
                  setClientModalOpen(false);
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Brand / Company Name</label>
                  <input
                    name="c_name"
                    required
                    defaultValue={editingClient?.name || ""}
                    placeholder="e.g. Acme Corp, Google, Red Bull"
                    className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Logo Image Path or URL</label>
                  <input
                    name="c_logo"
                    required
                    defaultValue={editingClient?.logoUrl || ""}
                    placeholder="e.g. /customer list/1.webp or https://..."
                    className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono text-[11px]"
                  />
                  <p className="text-[9px] text-gray-500 font-mono">
                    Presets: <code>/customer list/1.webp</code> up to <code>/customer list/18.webp</code>, or external URL.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-gray-400 font-mono">Website URL (Optional)</label>
                  <input
                    name="c_web"
                    defaultValue={editingClient?.websiteUrl || ""}
                    placeholder="https://example.com"
                    className="w-full h-10 px-3.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 font-mono text-[11px]"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="c_active"
                    name="c_active"
                    defaultChecked={editingClient ? editingClient.active : true}
                    className="w-4 h-4 accent-indigo-500 cursor-pointer rounded"
                  />
                  <label htmlFor="c_active" className="text-xs text-gray-300 font-medium cursor-pointer">
                    Display in marquee showcase
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setClientModalOpen(false)}
                    className="px-4 py-2 bg-transparent hover:bg-white/[0.04] text-gray-300 border border-white/5 text-xs font-bold rounded-xl cursor-pointer font-mono"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="glow-button px-5 py-2 rounded-xl text-xs font-bold cursor-pointer font-mono"
                  >
                    Save Partner Logo
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
