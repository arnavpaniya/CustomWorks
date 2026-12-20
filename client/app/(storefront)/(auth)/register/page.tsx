"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Check, AlertCircle } from "lucide-react";
import { auth } from "@/lib/firebase";
import { 
  createUserWithEmailAndPassword, 
  updateProfile, 
  signInWithPopup, 
  GoogleAuthProvider 
} from "firebase/auth";
import AuthLayout from "@/components/auth/AuthLayout";

// Official Google Icon SVG
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.003 24.003 0 0 0 0 21.56l7.98-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
);

function RegisterContent() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  // Form State
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear field-level error on edit
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    const nameTrimmed = form.name.trim();

    if (!nameTrimmed) {
      errs.name = "Full name is required.";
    } else if (nameTrimmed.length < 2) {
      errs.name = "Name must be at least 2 characters.";
    }

    const emailTrimmed = form.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailTrimmed) {
      errs.email = "Email is required.";
    } else if (!emailRegex.test(emailTrimmed)) {
      errs.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      errs.password = "Password is required.";
    } else if (form.password.length < 8) {
      errs.password = "Minimum 8 characters required.";
    }

    if (!agreedToTerms) {
      errs.terms = "Please accept the Terms to proceed.";
    }

    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (!auth) {
      setErrors({ submit: "Authentication service is temporarily unavailable. Please verify configuration." });
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password.trim());
      if (cred.user) {
        await updateProfile(cred.user, { displayName: form.name.trim() });
      }
      window.location.href = redirect;
    } catch (err: any) {
      if (err.code === "auth/email-already-in-use") {
        setErrors({ email: "An account with this email already exists. Try signing in." });
      } else if (err.code === "auth/invalid-email") {
        setErrors({ email: "Invalid email address format." });
      } else if (err.code === "auth/weak-password") {
        setErrors({ password: "Password is too weak. Please include letters and numbers." });
      } else {
        setErrors({ submit: err.message || "Failed to create account. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrors({});
    if (!auth) {
      setErrors({ submit: "Authentication service is temporarily unavailable. Please verify configuration." });
      return;
    }

    setLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      window.location.href = redirect;
    } catch (err: any) {
      if (err.code !== "auth/popup-closed-by-user") {
        setErrors({ submit: err.message || "Google sign-up could not be completed." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account."
      subtitle="Join a space where your ideas take shape."
      footerPrompt={
        <p className="font-dm-sans">
          Already have an account?{" "}
          <Link
            href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
            className="font-bold text-[color:var(--cw-black)] hover:text-[color:var(--cw-orange)] underline underline-offset-4 decoration-[color:var(--cw-black)]/30 hover:decoration-[color:var(--cw-orange)] transition-colors"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {/* ── SUBMISSION ERROR BANNER ── */}
      <AnimatePresence>
        {errors.submit && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-2.5 sm:mb-4"
          >
            <div className="flex items-start gap-2 p-2.5 sm:p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-dm-sans">
              <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
              <span>{errors.submit}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── SIGN UP FORM (3 Professional Fields: Name, Email, Password) ── */}
      <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3 text-left">
        {/* Full Name */}
        <div className="space-y-0.5 sm:space-y-1">
          <label htmlFor="reg-name" className="sr-only sm:not-sr-only sm:block text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
            Full name
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none">
              <User size={15} />
            </span>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Full name"
              className={`w-full h-10 sm:h-[44px] lg:h-[46px] pl-10 pr-3.5 rounded-xl border bg-white text-sm text-[color:var(--cw-black)] placeholder-[#8E8E93] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)] focus:ring-2 focus:ring-[color:var(--cw-black)]/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),inset_-1px_-1px_2px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.02)] transition-all ${
                errors.name ? "border-rose-300 bg-rose-50/20" : "border-[#E5E3DC]"
              }`}
            />
          </div>
          {errors.name && <p className="text-[10px] text-rose-600 font-dm-sans">{errors.name}</p>}
        </div>

        {/* Email Address */}
        <div className="space-y-0.5 sm:space-y-1">
          <label htmlFor="reg-email" className="sr-only sm:not-sr-only sm:block text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
            Email address
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none">
              <Mail size={15} />
            </span>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="Email address"
              className={`w-full h-10 sm:h-[44px] lg:h-[46px] pl-10 pr-3.5 rounded-xl border bg-white text-sm text-[color:var(--cw-black)] placeholder-[#8E8E93] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)] focus:ring-2 focus:ring-[color:var(--cw-black)]/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),inset_-1px_-1px_2px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.02)] transition-all ${
                errors.email ? "border-rose-300 bg-rose-50/20" : "border-[#E5E3DC]"
              }`}
            />
          </div>
          {errors.email && <p className="text-[10px] text-rose-600 font-dm-sans">{errors.email}</p>}
        </div>

        {/* Password */}
        <div className="space-y-0.5 sm:space-y-1">
          <label htmlFor="reg-password" className="sr-only sm:not-sr-only sm:block text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
            Password
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none">
              <Lock size={15} />
            </span>
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="Password (min. 8 characters)"
              className={`w-full h-10 sm:h-[44px] lg:h-[46px] pl-10 pr-11 rounded-xl border bg-white text-sm text-[color:var(--cw-black)] placeholder-[#8E8E93] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)] focus:ring-2 focus:ring-[color:var(--cw-black)]/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),inset_-1px_-1px_2px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.02)] transition-all ${
                errors.password ? "border-rose-300 bg-rose-50/20" : "border-[#E5E3DC]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[color:var(--cw-black)] transition-colors p-1"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && <p className="text-[10px] text-rose-600 font-dm-sans">{errors.password}</p>}
        </div>

        {/* T&C Agreement */}
        <div className="pt-0.5 space-y-1">
          <label className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                agreedToTerms
                  ? "bg-[color:var(--cw-black)] border-[color:var(--cw-black)] text-white"
                  : errors.terms
                  ? "border-rose-400 bg-rose-50"
                  : "bg-white border-[#E5E3DC] hover:border-[#71717A]"
              }`}
            >
              {agreedToTerms && <Check size={10} strokeWidth={3} />}
            </span>
            <span className="text-[10px] sm:text-xs text-[#52525B] leading-tight sm:leading-relaxed font-dm-sans">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-[color:var(--cw-black)] font-semibold underline underline-offset-2 hover:text-[color:var(--cw-orange)] transition-colors">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy-policy" target="_blank" className="text-[color:var(--cw-black)] font-semibold underline underline-offset-2 hover:text-[color:var(--cw-orange)] transition-colors">
                Privacy Policy
              </Link>
            </span>
          </label>
          {errors.terms && <p className="text-[10px] text-rose-600 font-dm-sans pl-5.5">{errors.terms}</p>}
        </div>

        {/* Primary Action Button */}
        <div className="pt-1 sm:pt-1.5">
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 sm:h-11 lg:h-12 rounded-xl bg-[color:var(--cw-black)] hover:bg-[#1E1E24] text-white font-dm-sans font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-150 shadow-[0_4px_14px_rgba(10,10,10,0.18),inset_1px_1px_1.5px_rgba(255,255,255,0.25)] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                <span>Creating account…</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </>
            )}
          </button>
        </div>
      </form>

      {/* ── OR SEPARATOR ── */}
      <div className="flex items-center gap-3 my-2.5 sm:my-3.5 lg:my-4.5">
        <div className="flex-1 h-px bg-[#E5E3DC]" />
        <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-[#A1A1AA] uppercase">
          OR
        </span>
        <div className="flex-1 h-px bg-[#E5E3DC]" />
      </div>

      {/* ── GOOGLE AUTHENTICATION ── */}
      <button
        type="button"
        onClick={handleGoogle}
        disabled={loading}
        className="w-full h-10 sm:h-11 lg:h-12 rounded-xl bg-white border border-[#E5E3DC] hover:border-[color:var(--cw-black)]/30 text-[color:var(--cw-black)] font-dm-sans font-semibold text-sm flex items-center justify-center gap-2.5 sm:gap-3 transition-all duration-150 shadow-[0_2px_8px_rgba(10,10,10,0.04),-2px_-2px_6px_rgba(255,255,255,0.9)] hover:bg-[#FAF9F5] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
      >
        <GoogleIcon />
        <span>Continue with Google</span>
      </button>
    </AuthLayout>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F7F3]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[color:var(--cw-black)] border-t-transparent" />
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
