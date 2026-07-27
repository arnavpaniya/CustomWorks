import type { Metadata } from "next";
import { Target, Heart, Zap, Award, Sparkles, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | CustomWorks",
  description: "Learn about CustomWorks — our story, mission, and our obsession with premium custom print quality.",
};

const values = [
  {
    icon: Target,
    title: "Uncompromising Precision",
    desc: "Every vector, curve, and stitch is verified. We don't cut corners on alignment, bleeding, or color calibration.",
    gradient: "from-[#FF5E36]/10 to-amber-500/10",
    iconColor: "text-brand-orange",
  },
  {
    icon: Heart,
    title: "Client-First Obsession",
    desc: "We focus on corporate relationships. From single startups to large scale businesses, we build trust with quality products.",
    gradient: "from-[#EC4899]/10 to-indigo-500/10",
    iconColor: "text-pink-500",
  },
  {
    icon: Zap,
    title: "Lightning-Fast Execution",
    desc: "Speed without compromise. We leverage digital workflows to ensure rapid turnaround times for all custom orders.",
    gradient: "from-emerald-400/10 to-teal-500/10",
    iconColor: "text-emerald-500",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-24 relative overflow-hidden">
      {/* Background Decorative Glows */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-brand-orange/5 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-brand-orange/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* Hero Section */}
      <div className="text-center space-y-6 relative z-10 max-w-3xl mx-auto">
        <div className="inline-block">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
            About CustomWorks
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black tracking-tight leading-none">
          Where Creative Vision Meets <span className="italic font-normal">Precision Printing</span>
        </h1>
        <p className="text-brand-muted text-base sm:text-lg leading-relaxed font-medium">
          CustomWorks was founded to bridge the gap between digital designs and tangible, premium-grade consumer products. We have built an ecosystem where corporations and creators get absolute color fidelity, premium materials, and structured quality runs.
        </p>
      </div>

      {/* Interactive Story & Mission Split Section */}
      <div className="grid md:grid-cols-2 gap-8 relative z-10">
        <div className="bg-white border border-brand-border/60 rounded-3xl p-8 sm:p-10 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-orange-50 text-brand-orange">
              <Sparkles size={20} className="stroke-[2]" />
            </div>
            <h2 className="text-2xl font-black text-brand-black">Our Genesis</h2>
            <p className="text-sm text-brand-muted leading-relaxed font-medium">
              We started in Bangalore with a basic mission: eliminate the uncertainty of custom print jobs. Traditional printers suffered from color mismatches and fragile materials, while self-serve tools lacked real-world verification. CustomWorks resolved this by introducing our WhatsApp layout approval loop, ensuring no product goes to print without customer validation.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-zinc-950 to-zinc-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg border border-zinc-800 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-brand-orange/20 text-brand-orange border border-brand-orange/30">
              <Award size={20} className="stroke-[2]" />
            </div>
            <h2 className="text-2xl font-black text-white">Our Mission</h2>
            <p className="text-sm text-zinc-300 leading-relaxed font-medium">
              To democratize contract-grade custom merchandise. We empower brands, small businesses, and individual creators by offering wholesale pricing tiers, robust material specifications (like 400 GSM apparel and waterproof vinyl stickers), and a digital preview engine that ensures zero wastage.
            </p>
          </div>
        </div>
      </div>

      {/* Values Grid */}
      <div className="relative z-10 space-y-12">
        <div className="text-center max-w-lg mx-auto">
          <h2 className="text-3xl font-serif font-light text-brand-black tracking-tight">
            Our Core <span className="italic font-normal">Foundations</span>
          </h2>
          <p className="text-xs text-brand-muted mt-2 font-medium">
            We follow strict operational values to maintain our status as India's trusted print partner.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {values.map((v, i) => (
            <div
              key={v.title}
              className="bg-white rounded-2xl border border-brand-border/60 p-8 hover:-translate-y-1 hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className={`h-11 w-11 flex items-center justify-center rounded-xl bg-gradient-to-br ${v.gradient} ${v.iconColor} group-hover:scale-105 transition-transform duration-200`}>
                  <v.icon size={22} className="stroke-[2]" />
                </div>
                <h3 className="font-bold text-base text-brand-black group-hover:text-brand-orange transition-colors">
                  {v.title}
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed font-medium">
                  {v.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Operational Scale / Badges */}
      <div className="bg-zinc-50 border border-brand-border/60 rounded-3xl p-8 sm:p-12 relative z-10">
        <div className="grid md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-zinc-200">
          <div className="flex flex-col items-center p-2">
            <span className="text-3xl mb-2">🛡️</span>
            <h4 className="text-sm font-black text-brand-black">100% Quality Checked</h4>
            <p className="text-xs text-brand-muted mt-1 leading-normal font-medium max-w-[200px] mx-auto">
              Any item with manufacturing defects replaced immediately without any questions.
            </p>
          </div>
          <div className="flex flex-col items-center p-2 pt-6 md:pt-2">
            <span className="text-3xl mb-2">🏢</span>
            <h4 className="text-sm font-black text-brand-black">Trusted Nationwide</h4>
            <p className="text-xs text-brand-muted mt-1 leading-normal font-medium max-w-[200px] mx-auto">
              Servicing over 250+ enterprise brands and startups across every major metro in India.
            </p>
          </div>
          <div className="flex flex-col items-center p-2 pt-6 md:pt-2">
            <span className="text-3xl mb-2">🇮🇳</span>
            <h4 className="text-sm font-black text-brand-black">Made in India</h4>
            <p className="text-xs text-brand-muted mt-1 leading-normal font-medium max-w-[200px] mx-auto">
              Fabricated and customized locally using premium raw materials and high care.
            </p>
          </div>
        </div>
      </div>

      {/* Legal & Corporate Info */}
      <div className="text-center pt-8 border-t border-brand-border/50 space-y-4 relative z-10 max-w-md mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 border border-green-200 rounded-full text-[10px] font-bold shadow-3xs select-none">
          <CheckCircle2 size={12} className="stroke-[2.5]" />
          GST Registered Business
        </div>
        <div className="space-y-1 text-xs text-brand-muted font-semibold">
          <p>
            <span className="font-bold text-brand-black">Legal Name:</span> MOHITH K ARALIKATTE
          </p>
          <p>
            <span className="font-bold text-brand-black">Trade Name:</span> CustomWorks
          </p>
          <p>
            <span className="font-bold text-brand-black">Headquarters:</span> Bangalore, Karnataka, India
          </p>
        </div>
      </div>
    </div>
  );
}
