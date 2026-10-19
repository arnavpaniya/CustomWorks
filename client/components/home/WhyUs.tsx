"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Zap, Paintbrush, CreditCard, Package, Flame, Building2, Sparkles, GraduationCap } from "lucide-react";

import { TRUST_CLAIMS } from "@/config/trust-claims";

const features = [
  {
    icon: ShieldCheck,
    title: "Quality & Satisfaction Guarantee",
    description: "Premium materials & professional printing. Any manufacturing errors will be replaced without any questions asked. 100% Satisfaction Guarantee.",
  },
  {
    icon: Zap,
    title: "Express Delivery Nationwide",
    description: "Lightning-fast shipping options. Under 24 hours in Bangalore, 1 day for metro cities, and 3 days for other destinations.",
  },
  {
    icon: Paintbrush,
    title: "100% Customizable",
    description: "Full creative control. Choose your own design, colors, placement and style details with live interactive pricing.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments (Razorpay)",
    description: "Payments are processed by Razorpay. UPI, cards, and net banking are available at checkout.",
  },
];

export default function WhyUs() {
  const statsList = [
    { value: TRUST_CLAIMS.displayValues.productsSold, label: "Products Sold", icon: Package },
    { value: TRUST_CLAIMS.displayValues.ordersLive, label: "Orders Live", icon: Flame },
    { value: TRUST_CLAIMS.displayValues.trustedBrands, label: "Trusted Brands", icon: Building2 },
    { value: TRUST_CLAIMS.displayValues.deliverySpeed, label: "Delivery", icon: Zap },
    { value: TRUST_CLAIMS.displayValues.premiumProducts, label: "Premium Products", icon: Sparkles },
    { value: TRUST_CLAIMS.displayValues.qualityCheck, label: "Quality Checks", icon: ShieldCheck },
    { value: TRUST_CLAIMS.displayValues.experience, label: "Experience", icon: GraduationCap }
  ];
  return (
    <section className="py-24 bg-linear-to-b from-white via-zinc-50/30 to-white" aria-labelledby="why-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 id="why-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black tracking-tight">
            Why <span className="italic font-normal">CustomWorks?</span>
          </h2>
          <p className="text-sm text-brand-muted mt-3 max-w-md mx-auto leading-relaxed">
            We merge cutting-edge print quality with effortless design tools to deliver bespoke custom items.
          </p>
        </div>

        {/* Home Page Trust Stats Banner */}
        {TRUST_CLAIMS.ownerConfirmed && <div className="mb-16 bg-brand-surface/60 border border-brand-border/40 rounded-2xl p-6 sm:p-8 shadow-3xs">
          <p className="text-center text-xs font-medium text-brand-muted mb-6">
            Trusted by businesses across India
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {statsList.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={idx} 
                  className="flex flex-col items-center justify-center p-4 bg-white border border-brand-border/30 rounded-xl shadow-3xs transition-all hover:shadow-2xs duration-200 hover:-translate-y-0.5 group"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-surface text-brand-orange mb-2.5 transition-transform duration-300 group-hover:scale-110">
                    <Icon size={16} className="stroke-[2.2]" />
                  </div>
                  <span className="text-base font-extrabold text-brand-black leading-none">{stat.value}</span>
                  <span className="text-[10px] font-medium text-brand-muted uppercase tracking-wider mt-2 max-w-[100px] leading-tight text-center">
                    {stat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-brand-border/60 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Feature Icon */}
              <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-brand-surface border border-brand-border/60 text-brand-black mb-5 transition-colors group-hover:border-brand-orange/40 group-hover:text-brand-orange shadow-3xs">
                <f.icon size={22} className="stroke-[2.2]" />
              </div>
              <h3 className="text-sm font-bold text-brand-black mb-2">
                {f.title}
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed font-normal">
                {f.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
