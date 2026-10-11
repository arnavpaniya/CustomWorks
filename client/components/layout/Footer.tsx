"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, CheckCircle2 } from "lucide-react";
import Logo from "@/components/common/Logo";

const InstagramIcon = ({ size = 18, ...props }: { size?: number } & React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const footerLinks = {
  Products: [
    { label: "Business Cards", href: "/products?category=Business%20Cards" },
    { label: "Corporate Identity", href: "/products?category=Corporate%20Identity" },
    { label: "Marketing & Promotions", href: "/products?category=Marketing%20%26%20Promotions" },
    { label: "Corporate Gifting", href: "/products?category=Corporate%20Gifting" },
    { label: "Apparel & Uniforms", href: "/products?category=Apparel%20%26%20Uniforms" },
    { label: "Stickers & Tags", href: "/products?category=Stickers%20%26%20Tags" },
    { label: "Office Printing", href: "/products?category=Office%20%26%20Speciality%20Printing" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Corporate Orders", href: "/corporate" },
    { label: "Contact Us", href: "/contact" },
    { label: "FAQs & Help", href: "/faq" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Refund Policy", href: "/refund-policy" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

const socialLinks = [
  { icon: InstagramIcon, label: "Instagram", href: "https://www.instagram.com/customworks.in?igsh=YXFoNDR2cXNnNDlz", hoverClass: "hover:bg-gradient-to-tr hover:from-amber-500 hover:via-red-500 hover:to-purple-600 hover:text-white" },
];

export default function Footer() {
  const pathname = usePathname();
  const [emailInput, setEmailInput] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (pathname?.startsWith("/admin") || pathname === "/login" || pathname === "/register") return null;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setSubscribed(true);
    setEmailInput("");
  };

  return (
    <footer className="relative mt-24 mb-8 mx-4 sm:mx-6 md:mx-8 rounded-[2.5rem] bg-zinc-950 text-zinc-300 border border-zinc-900 shadow-2xl overflow-hidden animate-in fade-in duration-500" aria-label="Footer">
      {/* Decorative Warm Backlighting Mesh */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-orange/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-brand-orange/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 md:px-10 relative z-10">
        
        {/* Main Footer Content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 lg:gap-12">
          
          {/* Brand Presentation Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="inline-block h-12 w-32 md:w-36 transition-transform hover:scale-[1.01]" aria-label="CustomWorks Home">
              <Logo className="h-full w-full" light />
            </Link>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-sm font-semibold">
              Design customized premium print, signage, apparel, and corporate accessories. Crafted with rich premium elements, manufactured with care, and delivered to your doorstep.
            </p>
            <div className="pt-2">
              <a
                href="mailto:orders.customworks@gmail.com"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all shadow-sm group"
              >
                <Mail size={15} className="text-brand-orange group-hover:scale-110 transition-transform" />
                <span>orders.customworks@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Dynamic Category Columns */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading} className="lg:col-span-1 space-y-4 text-left">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 font-serif">
                {heading}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs text-zinc-400 hover:text-white font-semibold transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter Input Box Column */}
          <div className="lg:col-span-1 space-y-4 text-left">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 font-serif">
              Newsletter
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-semibold">
              Receive updates on discount pricing tiers and printing tips.
            </p>
            
            {subscribed ? (
              <div className="h-10 px-3 bg-zinc-900 border border-emerald-950 text-emerald-500 rounded-xl text-[10px] font-bold flex items-center gap-1.5 animate-in fade-in duration-300">
                <CheckCircle2 size={13} />
                <span>Subscribed successfully!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter email..."
                  className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 focus:border-brand-orange focus:outline-none rounded-xl text-xs font-semibold transition-colors text-white placeholder-zinc-500"
                />
                <button 
                  type="submit" 
                  className="h-10 w-full bg-brand-orange hover:bg-brand-orange/95 text-white font-bold rounded-xl text-xs flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Secured Payments Layer */}
        <div className="border-t border-zinc-900 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[9px] uppercase font-bold text-zinc-600 tracking-wider">Secured Payments by Cashfree:</span>
            <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold text-[8px] tracking-wider select-none">UPI</span>
            <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold text-[8px] tracking-wider select-none">VISA</span>
            <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold text-[8px] tracking-wider select-none">MASTERCARD</span>
            <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold text-[8px] tracking-wider select-none">RUPAY</span>
          </div>
          <div className="flex items-center gap-1 bg-zinc-900/60 border border-zinc-800 px-3 py-1 rounded-full text-[9px] text-zinc-400 font-semibold">
            <span>🔒 Secured 256-bit SSL Encryption</span>
          </div>
        </div>

        {/* Bottom Credits and Social Row */}
        <div className="border-t border-zinc-900 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-col md:flex-row items-center gap-3 text-center md:text-left font-semibold">
            <p>&copy; {new Date().getFullYear()} CustomWorks. All rights reserved.</p>
            <span className="hidden md:inline text-zinc-800">|</span>
            <p>Made with premium care in India 🇮🇳</p>
            <span className="hidden md:inline text-zinc-800">|</span>
            <p>
              Designed by{" "}
              <a
                href="https://arnavpaniya.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-brand-orange transition-colors font-medium underline underline-offset-4 decoration-zinc-800 hover:decoration-brand-orange"
              >
                Arnav Paniya
              </a>
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {socialLinks.map(({ icon: Icon, label, href, hoverClass }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className={`h-9 w-9 flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800/80 text-zinc-400 transition-all duration-300 shadow-sm ${hoverClass}`}
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
