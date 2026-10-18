"use client";

import { motion } from "framer-motion";
import { MousePointerClick, Palette, Package } from "lucide-react";

const steps = [
  {
    icon: MousePointerClick,
    step: "01",
    title: "Choose Your Product",
    description:
      "Browse our curated catalogue of premium apparel, high-grade ceramic mugs, and custom accessories.",
  },
  {
    icon: Palette,
    step: "02",
    title: "Customize & Design",
    description:
      "Upload your artwork or compose custom text layouts using our live browser mockup customization interface.",
  },
  {
    icon: Package,
    step: "03",
    title: "We Deliver",
    description:
      "Our master printing technicians craft your custom products and ship them direct to your doorstep.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-24 bg-white" aria-labelledby="how-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 id="how-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black tracking-tight">
            How It <span className="italic font-normal">Works</span>
          </h2>
          <p className="text-sm text-brand-muted mt-3 max-w-md mx-auto leading-relaxed">
            From design to delivery, we&apos;ve streamlined custom ordering in three straightforward steps.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="relative flex flex-col items-center text-center bg-white rounded-2xl border border-brand-border/60 p-8 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 group"
            >
              {/* Icon Container */}
              <div className="h-13 w-13 flex items-center justify-center rounded-xl bg-brand-surface border border-brand-border/60 text-brand-black mb-5 shadow-3xs group-hover:border-brand-orange/40 group-hover:text-brand-orange transition-colors">
                <step.icon size={24} className="stroke-[2.2]" />
              </div>

              <span className="text-xs font-mono font-semibold text-brand-orange mb-2">
                0{i + 1}
              </span>

              <h3 className="text-base font-bold text-brand-black mb-2.5">
                {step.title}
              </h3>
              <p className="text-brand-muted text-xs sm:text-sm leading-relaxed font-normal">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
