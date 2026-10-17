"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { 
  Building2, 
  Package, 
  Star, 
  Zap, 
  ArrowRight, 
  Upload, 
  CheckCircle, 
  Send,
  Loader2,
  FileText,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const benefits = [
  {
    icon: Star,
    title: "Premium Quality",
    desc: "We use top-tier materials and state-of-the-art printing techniques to ensure your brand looks its absolute best."
  },
  {
    icon: Package,
    title: "Volume Discounts",
    desc: "The more you order, the more you save. We offer structured pricing tiers for bulk quantities starting from 50 units."
  },
  {
    icon: Zap,
    title: "Dedicated Support",
    desc: "Get a dedicated account manager to assist with design setup, sampling, production tracking, and delivery logistics."
  },
  {
    icon: Building2,
    title: "End-to-End Fulfillment",
    desc: "From designing to individual packaging and multi-location shipping, we handle the entire supply chain."
  }
];

const processSteps = [
  {
    title: "Request a Quote",
    desc: "Submit your estimated quantity, product choices, and brand guidelines."
  },
  {
    title: "Digital Mockups",
    desc: "Our design team creates flat design mockups for your approval within 24 hours."
  },
  {
    title: "Physical Sample",
    desc: "We build and ship a pre-production sample to verify fabric, sizes, and print style."
  },
  {
    title: "Bulk Production",
    desc: "State-of-the-art production run followed by strict piece-by-piece quality audits."
  },
  {
    title: "On-Time Shipping",
    desc: "Delivered directly to your headquarters or split-shipped to team members' desks."
  }
];

const CATEGORIES = [
  {
    imagePath: "/images/corporate_apparel.webp",
    title: "Premium Apparel",
    description: "Custom hoodies, crewnecks, and polo shirts. High-density embroidery, screen print, and custom neck labels.",
    badge: "Most Popular",
    specs: ["380+ GSM organic cotton", "Satin stitch embroidery", "Custom sizing & cuts"]
  },
  {
    imagePath: "/images/corporate_drinkware.webp",
    title: "Insulated Drinkware",
    description: "Double-walled copper vacuum bottles, travel mugs, and tumblers. Laser engraved or UV printed.",
    badge: "High Utility",
    specs: ["12h hot / 24h cold", "Matte powder-coated finish", "Laser-etched branding"]
  },
  {
    imagePath: "/images/corporate_stationery.webp",
    title: "Elite Stationery",
    description: "Hardcover leatherette journals, wire-bound notebooks, and custom executive alloy pens.",
    badge: "Executive",
    specs: ["Acid-free 100 GSM paper", "Blind debossing", "Custom watermark pages"]
  },
  {
    imagePath: "/images/corporate_box.webp",
    title: "Brand Swag Kits",
    description: "Curated welcome onboarding boxes with custom tissue wrap, stickers, and cards.",
    badge: "New Employee",
    specs: ["Premium cardboard packaging", "Custom layout design", "Split-location dropshipping"]
  }
];

export default function CorporateClient() {
  // Form state
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    email: "",
    category: "Apparel",
    quantity: "50-100",
    requirements: ""
  });
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API request
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setFormData({
        companyName: "",
        contactName: "",
        email: "",
        category: "Apparel",
        quantity: "50-100",
        requirements: ""
      });
      setFile(null);
    }, 2000);
  };

  return (
    <div className="relative min-h-screen py-16 overflow-hidden bg-white">
      {/* Decorative Brand Orange Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-brand-orange/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-brand-orange/5 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Hero Section */}
        <div className="text-center mb-24">
          <div className="inline-block mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
              Corporate Portal
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-serif font-light text-brand-black mb-6 tracking-tight leading-none">
            Custom Swag, <span className="italic font-normal">Reimagined for Teams</span>
          </h1>
          <p className="text-brand-muted text-base sm:text-lg leading-relaxed max-w-2xl mx-auto mb-8 font-medium">
            Bring premium quality apparel and brand identity items directly to your office. Designed by you, verified by samples, and produced at scale.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#inquiry-form-section" className="w-full sm:w-auto">
              <Button variant="accent" size="lg" className="w-full sm:w-auto px-8 font-bold">
                Get a Quote
              </Button>
            </a>
            <a href="#category-section" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-8 gap-2 font-bold border-zinc-200 hover:border-brand-black">
                Explore Categories <ArrowRight size={16} />
              </Button>
            </a>
          </div>
        </div>

        {/* Categories Section */}
        <div id="category-section" className="mb-28 scroll-mt-24">
          <div className="text-center mb-16">
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Catalogue Highlights</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-light text-brand-black mt-2">Popular Swag Specialties</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {CATEGORIES.map((cat, i) => (
              <div 
                key={i} 
                className="group bg-zinc-50/40 hover:bg-white border border-brand-border/60 hover:border-brand-orange/20 rounded-3xl p-6 sm:p-8 transition-all duration-300 shadow-2xs hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  {/* Category Image Cover */}
                  <div className="w-full aspect-video bg-zinc-100 rounded-2xl mb-6 overflow-hidden border border-zinc-200/50 relative">
                    <Image
                      src={cat.imagePath}
                      alt={cat.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 right-3 text-[9px] font-black uppercase tracking-wider bg-brand-black text-white px-2.5 py-1 rounded-full shadow-sm z-10 select-none">
                      {cat.badge}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-brand-black mb-3">{cat.title}</h3>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-6 font-medium">
                    {cat.description}
                  </p>
                </div>
                
                <div className="border-t border-zinc-100 pt-4 mt-2">
                  <div className="flex flex-wrap gap-2">
                    {cat.specs.map((spec, sIdx) => (
                      <span key={sIdx} className="text-[10px] font-bold text-brand-muted bg-white border border-zinc-200/50 px-2 py-0.5 rounded-md">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits Grid */}
        <div className="mb-28">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <div key={i} className="bg-white border border-brand-border/65 rounded-3xl p-8 hover:shadow-xs transition-all duration-300 flex flex-col items-start">
                  <div className="h-10 w-10 rounded-2xl bg-zinc-50 border border-zinc-150 flex items-center justify-center mb-6">
                    <Icon size={20} className="text-brand-orange stroke-[2]" />
                  </div>
                  <h3 className="text-md font-bold text-brand-black mb-2">{b.title}</h3>
                  <p className="text-xs text-brand-muted leading-relaxed font-semibold">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workflow Showcase */}
        <div className="mb-28 bg-brand-black rounded-[3rem] p-8 sm:p-16 text-white overflow-hidden relative border border-white/5 shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-orange/15 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-xl">
            <span className="text-[10px] font-black uppercase tracking-wider text-brand-orange/80">Transparency</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-light mb-12 mt-2 leading-tight">
              A Seamless <span className="italic">Production Journey</span>
            </h2>
            
            <div className="space-y-8 relative before:absolute before:left-4 before:top-4 before:bottom-4 before:w-px before:bg-white/10">
              {processSteps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-5 relative group">
                  <div className="h-8 w-8 rounded-full bg-zinc-900 border border-white/20 flex items-center justify-center shrink-0 font-serif font-light text-brand-orange text-sm z-10 transition-colors group-hover:border-brand-orange">
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-zinc-100 transition-colors group-hover:text-white">{step.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-sm font-semibold">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bulk Inquiry Interactive Form Section */}
        <div id="inquiry-form-section" className="scroll-mt-24">
          <div className="max-w-2xl mx-auto bg-zinc-50/50 border border-brand-border/60 rounded-[2.5rem] p-8 sm:p-12 shadow-2xs hover:shadow-xs transition-shadow">
            
            {isSuccess ? (
              <div className="text-center py-10 space-y-6 animate-in fade-in zoom-in-95 duration-500">
                <div className="h-16 w-16 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-2xs">
                  <CheckCircle size={32} />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-light text-brand-black">Inquiry Submitted!</h3>
                  <p className="text-sm text-brand-muted mt-2 max-w-sm mx-auto leading-relaxed font-semibold">
                    Thank you. We have received your query. A corporate account manager will reach out with customized mockups within 24 hours.
                  </p>
                </div>
                <Button 
                  onClick={() => setIsSuccess(false)}
                  variant="outline" 
                  className="rounded-xl border-zinc-200 text-xs font-bold hover:border-brand-black hover:bg-white"
                >
                  Submit Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-orange">Custom Quote Request</span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-light text-brand-black mt-1">Get Started Instantly</h2>
                  <p className="text-xs text-brand-muted mt-1.5 font-medium leading-relaxed">
                    Provide your project goals and requirements. We'll design mockups and draft a volume discount layout.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Company Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="companyName" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Company Name</label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      required
                      value={formData.companyName}
                      onChange={handleInputChange}
                      placeholder="e.g. Acme Corp"
                      className="w-full h-11 px-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black placeholder-zinc-300"
                    />
                  </div>

                  {/* Contact Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="contactName" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Contact Person</label>
                    <input
                      type="text"
                      id="contactName"
                      name="contactName"
                      required
                      value={formData.contactName}
                      onChange={handleInputChange}
                      placeholder="e.g. Jane Doe"
                      className="w-full h-11 px-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black placeholder-zinc-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <label htmlFor="email" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. jane@acme.com"
                      className="w-full h-11 px-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black placeholder-zinc-300"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label htmlFor="category" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Product Category</label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full h-11 px-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black cursor-pointer"
                    >
                      <option value="Apparel">👕 Premium Apparel</option>
                      <option value="Drinkware">🥛 Insulated Drinkware</option>
                      <option value="Stationery">📓 Elite Stationery</option>
                      <option value="Swag Kits">📦 Brand Swag Kits</option>
                    </select>
                  </div>
                </div>

                {/* Quantity */}
                <div className="space-y-1.5">
                  <label htmlFor="quantity" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Estimated Volume</label>
                  <select
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    className="w-full h-11 px-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black cursor-pointer"
                  >
                    <option value="50-100">50 - 100 units</option>
                    <option value="100-200">100 - 200 units</option>
                    <option value="200-500">200 - 500 units</option>
                    <option value="500+">500+ units</option>
                  </select>
                </div>

                {/* Additional Requirements */}
                <div className="space-y-1.5">
                  <label htmlFor="requirements" className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Project Description & Requirements</label>
                  <textarea
                    id="requirements"
                    name="requirements"
                    required
                    value={formData.requirements}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Mention branding placement (e.g. left-chest logo + back prints), material specs, sizing breakdown, or event delivery dates..."
                    className="w-full p-4 border border-brand-border/60 focus:border-brand-black rounded-xl text-xs sm:text-sm font-semibold focus:outline-none transition-colors bg-white text-brand-black placeholder-zinc-300 resize-y"
                  />
                </div>

                {/* Drag-and-Drop Mock Logo Upload */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-muted">Upload Branding Logo (Optional)</span>
                  
                  {file ? (
                    <div className="flex items-center justify-between p-3.5 bg-white border border-brand-orange/20 rounded-2xl">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="h-9 w-9 bg-orange-50 rounded-lg flex items-center justify-center text-brand-orange shrink-0">
                          <FileText size={18} />
                        </div>
                        <div className="text-left overflow-hidden">
                          <p className="text-xs font-bold text-brand-black truncate max-w-[240px] sm:max-w-[320px]">{file.name}</p>
                          <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        className="p-2 text-zinc-400 hover:text-red-500 hover:bg-zinc-50 rounded-full transition-all cursor-pointer"
                        aria-label="Remove logo"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "border-2 border-dashed border-zinc-200 hover:border-brand-black bg-white rounded-2xl p-6 text-center transition-colors cursor-pointer select-none",
                        dragActive && "border-brand-orange bg-orange-50/20"
                      )}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*,.pdf,.ai,.eps,.svg"
                        className="hidden"
                      />
                      <Upload size={22} className="mx-auto text-zinc-300 mb-2 group-hover:scale-105 transition-transform" />
                      <p className="text-xs font-bold text-brand-black">Drag & drop your files here, or <span className="text-brand-orange hover:underline">browse</span></p>
                      <p className="text-[10px] text-zinc-400 font-semibold mt-1">Supports PNG, SVG, AI, PDF (Max 10MB)</p>
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-12 bg-brand-black hover:bg-brand-black/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Submitting Request...
                    </>
                  ) : (
                    <>
                      <Send size={14} /> Submit Quote Request
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
