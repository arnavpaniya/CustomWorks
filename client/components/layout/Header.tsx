"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  UserRound,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  CreditCard,
  Shirt,
  BadgeCheck,
  Megaphone,
  Gift,
  Tag,
  BookOpen,
  Sparkles,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { useAuth } from "@/lib/useAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import CartDrawer from "./CartDrawer";

// Primary Navigation Links (Ordered: Home, Shop with dropdown, Corporate & Bulk, About, Contact)
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products", hasDropdown: true },
  { label: "Corporate & Bulk", href: "/corporate" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// Catalogue Categories for Shop Dropdown
const CATALOG_CATEGORIES = [
  {
    title: "Business Cards",
    desc: "Visiting cards, 300–400 GSM cardstock",
    href: "/products?category=Business+Cards",
    icon: CreditCard,
  },
  {
    title: "Apparel & Uniforms",
    desc: "T-Shirts, hoodies, team polo uniforms",
    href: "/products?category=Apparel+%26+Uniforms",
    icon: Shirt,
  },
  {
    title: "Corporate Identity",
    desc: "Lanyards, ID badges, corporate sets",
    href: "/products?category=Corporate+Identity",
    icon: BadgeCheck,
  },
  {
    title: "Marketing & Promotions",
    desc: "Flyers, standees, roll-up banners",
    href: "/products?category=Marketing+%26+Promotions",
    icon: Megaphone,
  },
  {
    title: "Corporate Gifting",
    desc: "Insulated bottles, ceramic mugs, pens",
    href: "/products?category=Corporate+Gifting",
    icon: Gift,
  },
  {
    title: "Stickers & Tags",
    desc: "Die-cut vinyl stickers, labels, badges",
    href: "/products?category=Stickers+%26+Tags",
    icon: Tag,
  },
  {
    title: "Office & Stationery",
    desc: "Spiral notebooks, letterheads, stamps",
    href: "/products?category=Office+%26+Stationery",
    icon: BookOpen,
  },
  {
    title: "Speciality Printing",
    desc: "Foil stamping, luxury embossed prints",
    href: "/products?category=Office+%26+Speciality+Printing",
    icon: Sparkles,
  },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const dropdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const rawItemCount = useCartStore((s) => s.itemCount());
  const wishlistProductIds = useWishlistStore((s) => s.productIds);
  const rawWishlistCount = wishlistProductIds.length;
  const { user } = useAuth();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const itemCount = mounted ? rawItemCount : 0;
  const wishlistCount = mounted ? rawWishlistCount : 0;

  useEffect(() => {
    let ticking = false;
    let lastScrolledPastHero = window.scrollY > 260;

    const updateScroll = () => {
      const y = window.scrollY;
      const nextScrolledPastHero = y > 260;

      if (nextScrolledPastHero !== lastScrolledPastHero) {
        lastScrolledPastHero = nextScrolledPastHero;
        setScrolledPastHero(nextScrolledPastHero);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navigateMobile = (href: string) => {
    setMobileOpen(false);
    if (pathname === href) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.replaceState(null, "", href);
      }
    } else {
      router.push(href);
    }
  };

  useEffect(() => {
    const closeMenus = window.setTimeout(() => {
      setMobileOpen(false);
      setShopDropdownOpen(false);
    }, 0);

    return () => window.clearTimeout(closeMenus);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (shopDropdownOpen) setShopDropdownOpen(false);
        if (mobileOpen) setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, shopDropdownOpen]);

  const handleMouseEnterShop = () => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setShopDropdownOpen(true);
  };

  const handleMouseLeaveShop = () => {
    dropdownTimerRef.current = setTimeout(() => {
      setShopDropdownOpen(false);
    }, 180);
  };

  if (pathname?.startsWith("/admin") || pathname === "/login" || pathname === "/register") {
    return null;
  }

  const handleAccountClick = () => {
    if (user) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
    router.push("/");
  };

  const isHeroPill = pathname === "/" && !scrolledPastHero;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:px-4 focus:py-2.5 focus:bg-[color:var(--cw-ink)] focus:text-white focus:font-dm-sans focus:font-medium focus:text-sm focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-lime)]"
      >
        Skip to content
      </a>

      {/* Floating Pill on Hero Section; Expands on Other Sections and Pages */}
      <header
        role="banner"
        className={cn(
          "sticky z-40 w-full pointer-events-none transition-all duration-300 ease-out",
          isHeroPill ? "top-2 sm:top-3 px-3 sm:px-6" : "top-0 px-0"
        )}
      >
        <div
          className={cn(
            "w-full bg-[color:var(--cw-paper2)] md:bg-[color:var(--cw-paper2)]/92 md:backdrop-blur-md text-[color:var(--cw-ink)] transition-all duration-300 ease-out pointer-events-auto",
            isHeroPill
              ? "max-w-5xl mx-auto border border-[#DED6C8] rounded-2xl sm:rounded-full shadow-[0_4px_20px_rgba(23,23,21,0.06)]"
              : "max-w-none border-b border-[#DED6C8] rounded-none shadow-[0_2px_12px_rgba(23,23,21,0.05)]"
          )}
        >
          {/* ─────────────────────────────────────────────────────────────
              1. LAPTOP & DESKTOP NAVBAR (≥ 768px: Balanced 3-Zone)
          ────────────────────────────────────────────────────────────── */}
          <div
            className={cn(
              "hidden md:grid h-16 lg:h-17 grid-cols-[auto_1fr_auto] items-center gap-6 transition-all duration-300",
              isHeroPill ? "w-full px-5 sm:px-7" : "max-w-7xl mx-auto px-6 sm:px-8 lg:px-12"
            )}
          >
            {/* ZONE 1 (LEFT): Official CustomWorks Logo */}
            <div className="flex items-center">
              <Link
                href="/#home-hero"
                className="inline-flex items-center select-none rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] transition-transform active:scale-95"
                aria-label="CustomWorks Homepage"
              >
                <Image
                  src="/images/logo-light-v2.png"
                  alt="CustomWorks"
                  width={1024}
                  height={584}
                  priority
                  className="w-22 lg:w-24 h-auto object-contain pointer-events-none"
                />
              </Link>
            </div>

            {/* ZONE 2 (CENTRE): Main Navigation */}
            <nav
              className="flex items-center justify-center gap-6 lg:gap-7"
              aria-label="Main navigation"
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.label === "Home"
                    ? pathname === "/"
                    : link.label === "Shop"
                    ? pathname === "/products" || pathname.startsWith("/products/")
                    : pathname === link.href;

                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.label}
                      className="relative py-2 flex items-center"
                      onMouseEnter={handleMouseEnterShop}
                      onMouseLeave={handleMouseLeaveShop}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "relative inline-flex items-center gap-1 font-dm-sans text-[14px] leading-normal transition-colors duration-150 select-none",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] rounded-xs",
                          isActive || shopDropdownOpen
                            ? "text-[color:var(--cw-ink)] font-semibold"
                            : "text-zinc-600 font-medium hover:text-[color:var(--cw-ink)]"
                        )}
                      >
                        <span>{link.label}</span>
                        <ChevronDown
                          className={cn(
                            "w-3.5 h-3.5 transition-transform duration-200 text-zinc-500",
                            shopDropdownOpen && "rotate-180 text-[color:var(--cw-ink)]"
                          )}
                          strokeWidth={2}
                        />

                        {/* Active Indicator: Subtle Lime Accent Bar */}
                        {isActive && (
                          <motion.span
                            layoutId="desktopActiveNavUnderline"
                            className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[color:var(--cw-lime)] rounded-full"
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { duration: 0.18, ease: "easeOut" }
                            }
                          />
                        )}
                      </Link>

                      {/* Shop Catalogue Dropdown */}
                      <AnimatePresence>
                        {shopDropdownOpen && (
                          <motion.div
                            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-135 bg-[color:var(--cw-paper2)] border border-[#DED6C8] rounded-2xl shadow-[0_16px_36px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.04)] p-3.5 z-50"
                          >
                            <div className="grid grid-cols-2 gap-1.5">
                              {CATALOG_CATEGORIES.map((cat) => {
                                const Icon = cat.icon;
                                return (
                                  <Link
                                    key={cat.title}
                                    href={cat.href}
                                    onClick={() => setShopDropdownOpen(false)}
                                    className="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#EDE5D5]/80 active:scale-[0.98] transition-all"
                                  >
                                    <div className="w-7 h-7 rounded-lg bg-[#F3ECE0] border border-[#DED6C8] flex items-center justify-center shrink-0 text-zinc-800 group-hover:bg-[color:var(--cw-lime)] group-hover:text-black group-hover:border-[color:var(--cw-lime)] transition-colors">
                                      <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="font-dm-sans font-semibold text-[13px] text-zinc-900 leading-tight">
                                        {cat.title}
                                      </span>
                                      <span className="font-dm-sans text-[11px] text-zinc-500 leading-snug mt-0.5">
                                        {cat.desc}
                                      </span>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>

                            <div className="mt-2.5 pt-2.5 border-t border-[#DED6C8]/70 flex items-center justify-between px-2">
                              <span className="text-xs font-dm-sans text-zinc-500">
                                Explore full custom print catalogue
                              </span>
                              <Link
                                href="/products"
                                onClick={() => setShopDropdownOpen(false)}
                                className="inline-flex items-center gap-1 text-xs font-dm-sans font-bold text-black px-3 py-1 rounded-full bg-[#EDE5D5] hover:bg-[color:var(--cw-lime)] transition-colors"
                              >
                                <span>All Products</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    scroll={true}
                    onClick={() => {
                      if (pathname === link.href) {
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        if (window.location.hash) {
                          window.history.replaceState(null, "", link.href);
                        }
                      }
                    }}
                    className={cn(
                      "relative py-1 font-dm-sans text-[14px] leading-normal transition-colors duration-150 select-none",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] rounded-xs",
                      isActive
                        ? "text-[color:var(--cw-ink)] font-semibold"
                        : "text-zinc-600 font-medium hover:text-[color:var(--cw-ink)]"
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="desktopActiveNavUnderline"
                        className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[color:var(--cw-lime)] rounded-full"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.18, ease: "easeOut" }
                        }
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ZONE 3 (RIGHT): Utility Icons (Account, Wishlist, Cart) */}
            <div className="flex items-center gap-1.5">
              {/* Account Link / Dashboard */}
              <button
                type="button"
                onClick={handleAccountClick}
                aria-label={user ? "My Account" : "Sign In"}
                className="w-9 h-9 flex items-center justify-center rounded-full text-zinc-700 hover:text-black hover:bg-[#EDE5D5] transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] active:scale-95"
              >
                {user?.photoURL ? (
                  <Image
                    src={user.photoURL}
                    alt="User Avatar"
                    width={20}
                    height={20}
                    className="w-5 h-5 rounded-full object-cover ring-1 ring-zinc-300"
                  />
                ) : (
                  <UserRound className="w-4.5 h-4.5" strokeWidth={1.8} />
                )}
              </button>

              {/* Wishlist Link */}
              <Link
                href="/wishlist"
                aria-label={`Wishlist with ${wishlistCount} items`}
                className="relative w-9 h-9 flex items-center justify-center rounded-full text-zinc-700 hover:text-black hover:bg-[#EDE5D5] transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] active:scale-95"
              >
                <Heart className="w-4.5 h-4.5" strokeWidth={1.8} />
                {wishlistCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 min-w-4 px-1 bg-[color:var(--cw-lime)] text-black font-dm-sans font-bold text-[10px] rounded-full flex items-center justify-center shadow-xs border border-black/10 pointer-events-none">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label={`Shopping Cart with ${itemCount} items`}
                className="relative w-9 h-9 flex items-center justify-center rounded-full text-zinc-700 hover:text-black hover:bg-[#EDE5D5] transition-colors select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] active:scale-95"
              >
                <ShoppingBag className="w-4.5 h-4.5" strokeWidth={1.8} />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 min-w-4 px-1 bg-[color:var(--cw-lime)] text-black font-dm-sans font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-xs border border-black/10 pointer-events-none">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              2. MOBILE COMPACT BAR (< 768px)
          ────────────────────────────────────────────────────────────── */}
          <div
            className={cn(
              "flex md:hidden h-15 w-full items-center justify-between transition-all duration-300",
              isHeroPill ? "px-4" : "px-5 sm:px-6"
            )}
          >
            <Link
              href="/#home-hero"
              onClick={() => setMobileOpen(false)}
              className="flex items-center select-none active:scale-95 transition-transform"
              aria-label="CustomWorks Homepage"
            >
              <Image
                src="/images/logo-light-v2.png"
                alt="CustomWorks"
                width={1024}
                height={584}
                priority
                className="w-21 h-auto object-contain pointer-events-none"
              />
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(true);
                  if (mobileOpen) setMobileOpen(false);
                }}
                aria-label={`Shopping Cart with ${itemCount} items`}
                className="relative w-11 h-11 flex items-center justify-center rounded-full text-zinc-700 hover:text-black hover:bg-[#EDE5D5] transition-colors select-none cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4.5 h-4.5" strokeWidth={1.8} />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 min-w-4 px-1 bg-[color:var(--cw-lime)] text-black font-dm-sans font-extrabold text-[10px] rounded-full flex items-center justify-center shadow-xs border border-black/10 pointer-events-none">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className={cn(
                  "w-11 h-11 flex items-center justify-center rounded-full transition-colors select-none cursor-pointer active:scale-95",
                  mobileOpen
                    ? "bg-[color:var(--cw-ink)] text-white"
                    : "text-zinc-700 hover:text-black hover:bg-[#EDE5D5]"
                )}
              >
                {mobileOpen ? (
                  <X className="w-4.5 h-4.5" strokeWidth={2} />
                ) : (
                  <Menu className="w-4.5 h-4.5" strokeWidth={2} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. MOBILE DROPDOWN DRAWER PANEL (< 768px)
        ────────────────────────────────────────────────────────────── */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              {/* Transparent click catcher to dismiss mobile menu on tap outside (no dark overlay) */}
              <div
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 md:hidden pointer-events-auto"
                aria-hidden="true"
              />

              <motion.nav
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="relative z-50 w-full max-w-5xl mx-auto mt-2 bg-[color:var(--cw-paper2)] border border-[#DED6C8] rounded-2xl shadow-xl md:hidden px-4 py-4 max-h-[calc(100dvh-5rem)] overflow-y-auto pointer-events-auto"
                aria-label="Mobile navigation"
              >
                <div className="flex flex-col space-y-1">
                  {NAV_LINKS.map((link) => {
                    const isActive =
                      link.label === "Home"
                        ? pathname === "/"
                        : link.label === "Shop"
                        ? pathname === "/products" || pathname.startsWith("/products/")
                        : pathname === link.href;

                    if (link.hasDropdown) {
                      return (
                        <div key={link.label} className="flex flex-col">
                          <div className="flex items-center justify-between">
                            <Link
                              href={link.href}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateMobile(link.href);
                              }}
                              className={cn(
                                "flex-1 px-3.5 py-2.5 rounded-xl font-dm-sans text-sm transition-colors select-none",
                                isActive
                                  ? "font-semibold text-black bg-[#EDE5D5]"
                                  : "font-medium text-zinc-700 hover:text-black hover:bg-[#EDE5D5]/60"
                              )}
                            >
                              <span>{link.label}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => setMobileShopOpen((prev) => !prev)}
                              aria-label="Toggle Shop subcategories"
                              aria-expanded={mobileShopOpen}
                              className="w-10 h-10 flex items-center justify-center rounded-xl text-zinc-500 hover:text-black hover:bg-[#EDE5D5] transition-colors"
                            >
                              <ChevronDown
                                className={cn(
                                  "w-4 h-4 transition-transform duration-200",
                                  mobileShopOpen && "rotate-180"
                                )}
                              />
                            </button>
                          </div>

                          {mobileShopOpen && (
                            <div className="pl-3 pr-1 py-1.5 space-y-1 bg-[#F3ECE0] rounded-xl my-1 border border-[#DED6C8]">
                              {CATALOG_CATEGORIES.map((cat) => {
                                const Icon = cat.icon;
                                return (
                                  <Link
                                    key={cat.title}
                                    href={cat.href}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigateMobile(cat.href);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg font-dm-sans text-xs text-zinc-700 hover:text-black hover:bg-[#EDE5D5] transition-colors"
                                  >
                                    <Icon className="w-3.5 h-3.5 text-zinc-500 shrink-0" strokeWidth={1.8} />
                                    <span>{cat.title}</span>
                                  </Link>
                                );
                              })}
                              <Link
                                href="/products"
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigateMobile("/products");
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-dm-sans font-bold text-xs text-black hover:bg-[color:var(--cw-lime)] transition-colors pt-2 border-t border-[#DED6C8]"
                              >
                                <span>View All Products</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateMobile(link.href);
                        }}
                        className={cn(
                          "flex items-center justify-between px-3.5 py-2.5 rounded-xl font-dm-sans text-sm transition-colors select-none",
                          isActive
                            ? "font-semibold text-black bg-[#EDE5D5]"
                            : "font-medium text-zinc-700 hover:text-black hover:bg-[#EDE5D5]/60"
                        )}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-lime)] border border-black/20" />
                        )}
                      </Link>
                    );
                  })}

                  <div className="my-1.5 border-t border-[#DED6C8]" />

                  {/* Account / Dashboard */}
                  <Link
                    href={user ? "/dashboard" : "/login"}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateMobile(user ? "/dashboard" : "/login");
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-dm-sans text-sm font-medium text-zinc-700 hover:text-black hover:bg-[#EDE5D5]/60 transition-colors select-none"
                  >
                    <span className="flex items-center gap-2.5">
                      <UserRound className="w-4 h-4 text-zinc-500" strokeWidth={1.8} />
                      {user ? "My Account" : "Sign In / Register"}
                    </span>
                  </Link>

                  {/* Wishlist */}
                  <Link
                    href="/wishlist"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateMobile("/wishlist");
                    }}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-dm-sans text-sm font-medium text-zinc-700 hover:text-black hover:bg-[#EDE5D5]/60 transition-colors select-none"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-zinc-500" strokeWidth={1.8} />
                      Wishlist
                    </span>
                    {wishlistCount > 0 && (
                      <span className="bg-[color:var(--cw-lime)] text-black text-[11px] font-bold h-4.5 min-w-4.5 px-1 rounded-full flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        handleSignOut();
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-2.5 w-full px-3.5 py-2.5 rounded-xl font-dm-sans text-sm font-medium text-[#FF5B40] hover:bg-red-50 transition-colors text-left cursor-pointer select-none"
                    >
                      <LogOut className="w-4 h-4 text-[#FF5B40]" strokeWidth={1.8} />
                      Sign Out
                    </button>
                  )}
                </div>
              </motion.nav>
            </>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </>
  );
}
