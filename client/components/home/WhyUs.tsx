"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Zap, Paintbrush, CreditCard } from "lucide-react";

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
    title: "Secure Payments (Cashfree)",
    description: "Encrypted checkouts secured by Cashfree. UPI, Cards, NetBanking protected by industry-standard 256-bit encryption.",
    gradient: "from-emerald-400 to-teal-600",
  },
];

export default function WhyUs() {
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
        <div className="mb-16 bg-zinc-50 border border-brand-border/50 rounded-3xl p-6 sm:p-8 shadow-2xs">
          <h3 className="text-center text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-6">
            Trusted by Businesses Across India
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-zinc-200">
            {[
              { value: "18,000+", label: "Products Sold", icon: "📦" },
              { value: "4,000+", label: "Orders Live", icon: "🔥" },
              { value: "250+", label: "Trusted Brands", icon: "🏢" },
              { value: "Express", label: "Delivery", icon: "⚡" },
              { value: "40+", label: "Premium Products", icon: "✨" },
              { value: "100%", label: "Quality Checks", icon: "🛡️" },
              { value: "4+ Years", label: "Experience", icon: "🎓" }
            ].map((stat, idx) => (
              <div 
                key={idx} 
                className={`flex flex-col items-center justify-center p-2 ${
                  idx > 0 ? "pt-6 md:pt-2" : "pt-2"
                } lg:pt-2`}
              >
                <span className="text-lg mb-1">{stat.icon}</span>
                <span className="text-lg font-black text-brand-orange leading-none">{stat.value}</span>
                <span className="text-[9px] font-bold text-brand-black uppercase tracking-wider mt-2 max-w-[100px] leading-tight">
                  {stat.label}
                </span>
              </div>
            ))}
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
