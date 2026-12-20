"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check, AlertCircle, Sparkles, X } from "lucide-react";
import { auth } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  sendPasswordResetEmail 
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

function LoginContent() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Forgot Password State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotError, setForgotError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!auth) {
      setError("Authentication service is temporarily unavailable. Please verify configuration.");
      return;
    }
    if (!email.trim() || !password.trim()) {
      setError("Please fill in your email address and password.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password.trim());
      window.location.href = redirect;
    } catch (err: any) {
      if (["auth/user-not-found", "auth/wrong-password", "auth/invalid-credential"].includes(err.code)) {
        setError("Invalid email or password. Please double check and try again.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait a few moments or reset your password.");
      } else {
        setError(err.message || "Sign in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    if (!auth) {
      setError("Authentication service is temporarily unavailable. Please verify configuration.");
      return;
    }
    setLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      window.location.href = redirect;
    } catch (err: any) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message || "Google sign-in could not be completed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess(false);

    if (!forgotEmail.trim()) {
      setForgotError("Please enter your registered email address.");
      return;
    }

    setForgotLoading(true);
    try {
      if (!auth) throw new Error("Authentication service is unavailable.");
      await sendPasswordResetEmail(auth, forgotEmail.trim());
      setForgotSuccess(true);
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        // Obfuscate for security while reassuring user
        setForgotSuccess(true);
      } else {
        setForgotError(err.message || "Failed to send reset email. Please try again.");
      }
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Glad to see you again. Let's create something new."
      footerPrompt={
        <p className="font-dm-sans">
          New here?{" "}
          <Link
            href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
            className="font-bold text-[color:var(--cw-black)] hover:text-[color:var(--cw-orange)] underline underline-offset-4 decoration-[color:var(--cw-black)]/30 hover:decoration-[color:var(--cw-orange)] transition-colors"
          >
            Create an account
          </Link>
        </p>
      }
    >
      {/* ── ERROR BANNER ── */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-2.5 sm:mb-4"
          >
            <div className="flex items-start gap-2 p-2.5 sm:p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-dm-sans">
              <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── EMAIL & PASSWORD FORM ── */}
      <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3.5">
        {/* Email Field */}
        <div className="space-y-0.5 sm:space-y-1 text-left">
          <label htmlFor="login-email" className="sr-only sm:not-sr-only sm:block text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
            Email address
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none">
              <Mail size={15} />
            </span>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full h-10 sm:h-[44px] lg:h-[46px] pl-10 pr-4 rounded-xl border border-[#E5E3DC] bg-white text-sm text-[color:var(--cw-black)] placeholder-[#8E8E93] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)] focus:ring-2 focus:ring-[color:var(--cw-black)]/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),inset_-1px_-1px_2px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.02)] transition-all"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-0.5 sm:space-y-1 text-left">
          <label htmlFor="login-password" className="sr-only sm:not-sr-only sm:block text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
            Password
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A] pointer-events-none">
              <Lock size={15} />
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-10 sm:h-[44px] lg:h-[46px] pl-10 pr-11 rounded-xl border border-[#E5E3DC] bg-white text-sm text-[color:var(--cw-black)] placeholder-[#8E8E93] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)] focus:ring-2 focus:ring-[color:var(--cw-black)]/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),inset_-1px_-1px_2px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.02)] transition-all"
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
        </div>

        {/* Utility Row: Keep Me Signed In & Forgot Password */}
        <div className="flex items-center justify-between text-[11px] sm:text-xs font-dm-sans pt-0.5">
          <label className="flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-md border flex items-center justify-center transition-all ${
                keepSignedIn
                  ? "bg-[color:var(--cw-black)] border-[color:var(--cw-black)] text-white"
                  : "bg-white border-[#E5E3DC] hover:border-[#71717A]"
              }`}
            >
              {keepSignedIn && <Check size={10} strokeWidth={3} />}
            </span>
            <span className="text-[#52525B]">Keep me signed in</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setForgotEmail(email);
              setForgotModalOpen(true);
            }}
            className="text-[#52525B] hover:text-[color:var(--cw-black)] font-semibold underline underline-offset-2 decoration-[#E5E3DC] hover:decoration-[color:var(--cw-black)] transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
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
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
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

      {/* ── FORGOT PASSWORD MODAL ── */}
      <AnimatePresence>
        {forgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="clay-plate w-full max-w-sm rounded-3xl p-6 sm:p-7 bg-[#F7F6F2] border border-white text-left relative shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="absolute right-4 top-4 text-[#71717A] hover:text-[color:var(--cw-black)] p-1.5 rounded-full hover:bg-black/5 transition-colors"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <h2 className="font-syne text-xl font-bold text-[color:var(--cw-black)] mb-1">
                Reset your password
              </h2>
              <p className="font-dm-sans text-xs text-[#71717A] mb-5 leading-relaxed">
                Enter your registered email and we&apos;ll send you a link to reset your account password.
              </p>

              {forgotSuccess ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-dm-sans flex items-start gap-2.5">
                    <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>Password reset email dispatched! Please check your inbox and spam folder.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotModalOpen(false);
                      setForgotSuccess(false);
                    }}
                    className="w-full h-11 rounded-xl bg-[color:var(--cw-black)] text-white font-dm-sans font-bold text-xs"
                  >
                    Back to Sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  {forgotError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-dm-sans flex items-center gap-2">
                      <AlertCircle size={14} className="shrink-0 text-rose-600" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[color:var(--cw-black)] font-dm-sans">
                      Registered Email
                    </label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3DC] bg-white text-sm text-[color:var(--cw-black)] placeholder-[#A1A1AA] font-dm-sans focus:outline-none focus:border-[color:var(--cw-black)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full h-11 rounded-xl bg-[color:var(--cw-black)] text-white font-dm-sans font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#1E1E24] transition-colors"
                  >
                    {forgotLoading ? "Sending Link…" : "Send Reset Link →"}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-[#F8F7F3]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[color:var(--cw-black)] border-t-transparent" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
