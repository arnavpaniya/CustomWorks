"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Zap, Paintbrush, CreditCard, Package, Flame, Building2, Sparkles, GraduationCap } from "lucide-react";

import { useSiteContent } from "@/lib/site-content";

const features = [
  {
    icon: ShieldCheck,
    title: "Quality & Satisfaction Guarantee",
    description: "Premium materials & professional printing. Any manufacturing errors will be replaced without any questions asked. 100% Satisfaction Guarantee.",
    gradient: "from-[#FF5E36] to-[#EC4899]",
  },
  {
    icon: Zap,
    title: "Express Delivery Nationwide",
    description: "Lightning-fast shipping options. Under 24 hours in Bangalore, 1 day for metro cities, and 3 days for other destinations.",
    gradient: "from-amber-500 to-[#FF5E36]",
  },
  {
    icon: Paintbrush,
    title: "100% Customizable",
    description: "Full creative control. Choose your own design, colors, placement and style details with live interactive pricing.",
    gradient: "from-[#EC4899] to-indigo-500",
  },
  {
    icon: CreditCard,
    title: "Secure Payments (Razorpay)",
    description: "Encrypted checkouts secured by Razorpay. UPI, Cards, NetBanking protected by industry-standard 256-bit encryption.",
    gradient: "from-emerald-400 to-teal-600",
  },
];

export default function WhyUs() {
  const { content } = useSiteContent();
  const statsData = content.stats;

  const statsList = [
    { value: statsData?.productsSold || "18,000+", label: "Products Sold", icon: Package, color: "text-brand-orange bg-brand-orange-light/50" },
    { value: statsData?.ordersLive || "4,000+", label: "Orders Live", icon: Flame, color: "text-amber-600 bg-amber-50" },
    { value: statsData?.trustedBrands || "250+", label: "Trusted Brands", icon: Building2, color: "text-indigo-600 bg-indigo-50" },
    { value: statsData?.deliverySpeed || "Express", label: "Delivery", icon: Zap, color: "text-rose-600 bg-rose-50" },
    { value: statsData?.premiumProducts || "40+", label: "Premium Products", icon: Sparkles, color: "text-violet-600 bg-violet-50" },
    { value: statsData?.qualityCheck || "100%", label: "Quality Checks", icon: ShieldCheck, color: "text-emerald-600 bg-emerald-50" },
    { value: statsData?.experience || "4+ Years", label: "Experience", icon: GraduationCap, color: "text-sky-600 bg-sky-50" }
  ];
  return (
    <section className="py-24 bg-linear-to-b from-white via-zinc-50/40 to-white border-y border-brand-border/30" aria-labelledby="why-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
            Why Choose Us
          </span>
          <h2 id="why-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black mt-4 tracking-tight">
            Why <span className="italic font-normal">CustomWorks?</span>
          </h2>
          <p className="text-sm text-brand-muted mt-3 max-w-md mx-auto leading-relaxed">
            We merge cutting-edge print quality with effortless design tools to deliver bespoke custom items.
          </p>
        </div>

        {/* Home Page Trust Stats Banner */}
        <div className="mb-16 bg-brand-surface border border-brand-border/50 rounded-3xl p-6 sm:p-8 shadow-3xs">
          <h3 className="text-center text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-6 select-none">
            Trusted by Businesses Across India
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {statsList.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={idx} 
                  className="flex flex-col items-center justify-center p-4 bg-white border border-brand-border/30 rounded-2xl shadow-3xs transition-all hover:shadow-2xs duration-200 hover:-translate-y-0.5 group"
                >
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.color} mb-2.5 transition-transform duration-300 group-hover:scale-110`}>
                    <Icon size={16} className="stroke-[2.5]" />
                  </div>
                  <span className="text-base font-extrabold text-brand-black leading-none">{stat.value}</span>
                  <span className="text-[9px] font-bold text-brand-muted uppercase tracking-wider mt-2 max-w-[100px] leading-tight text-center">
                    {stat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-brand-border/60 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Feature Icon with unique gradient backing */}
              <div className={`h-12 w-12 flex items-center justify-center rounded-xl bg-linear-to-br ${f.gradient} text-white mb-5 transition-transform duration-300 group-hover:scale-110 shadow-sm`}>
                <f.icon size={22} className="stroke-[2.5]" />
              </div>
              <h3 className="text-sm font-bold text-brand-black mb-2 group-hover:text-brand-orange transition-colors">
                {f.title}
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed font-medium">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
