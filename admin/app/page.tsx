"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, ArrowRight, Lock, User, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  // Input fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // UI states
  const [loading, setLoading] = useState(false);
  const [checkingExistingSession, setCheckingExistingSession] = useState(true);
  const [error, setError] = useState("");

  // Verify if a legitimate session already exists
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("adminToken");

      // Clear any legacy dev bypass tokens
      if (token === "dev-bypass-token") {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");
        setCheckingExistingSession(false);
        return;
      }

      if (token) {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
        fetch(`${apiUrl}/auth/admin-me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        })
          .then((res) => {
            if (res.ok) {
              router.push("/dashboard");
            } else {
              localStorage.removeItem("adminToken");
              localStorage.removeItem("adminUser");
              setCheckingExistingSession(false);
            }
          })
          .catch(() => {
            setCheckingExistingSession(false);
          });
      } else {
        setCheckingExistingSession(false);
      }
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const response = await fetch(`${apiUrl}/auth/admin-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Invalid username or password");
      }

      if (data.token) {
        localStorage.setItem("adminToken", data.token);
      }
      localStorage.setItem("adminUser", data.username);

      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to establish session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingExistingSession) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-[#F4F1EA] min-h-screen">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="relative w-48 h-12">
            <Image
              src="/images/logo-light-v2.png"
              alt="CustomWorks Logo"
              fill
              priority
              className="object-contain"
            />
          </div>
          <span className="text-xs font-mono font-semibold text-[#8A8F9E]">Verifying session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-[#F4F1EA] min-h-screen">
      {/* Subtle Pastel Clay Ambient Lights */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(215,200,250,0.4)_0%,rgba(244,241,234,0)_70%)] rounded-full blur-[80px] pointer-events-none" />
      <div className="fixed bottom-[-100px] right-[-100px] w-[550px] h-[550px] bg-[radial-gradient(circle,rgba(210,240,225,0.45)_0%,rgba(244,241,234,0)_70%)] rounded-full blur-[90px] pointer-events-none" />

      <div className="w-full max-w-[460px] z-10 animate-fade-in py-8">
        {/* Brand Header */}
        <div className="text-center mb-8 select-none flex flex-col items-center">
          <div className="relative w-56 h-14 mb-3">
            <Image
              src="/images/logo-light-v2.png"
              alt="CustomWorks Logo"
              fill
              priority
              className="object-contain"
            />
          </div>
          <span className="clay-badge-lavender px-3.5 py-1 text-[11px] font-bold tracking-wide uppercase font-mono flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Operations Command Hub
          </span>
        </div>

        {/* Claymorphic Auth Card */}
        <div className="clay-panel p-8 sm:p-10 relative overflow-hidden transition-all duration-300">
          {/* Error Banner */}
          {error && (
            <div className="clay-card-peach p-4 rounded-2xl mb-6 flex items-center gap-3 text-rose-700 text-xs font-semibold">
              <AlertCircle size={18} className="shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1C1E23] mb-1 font-sans">
              Sign In
            </h2>
            <p className="text-xs font-medium text-[#686E7D]">
              Enter your credentials to access operations & ledger.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#4A4F5C] mb-2 font-mono"
              >
                Operator Username
              </label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8F9E]" />
                <input
                  type="text"
                  id="username"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Arnav"
                  className="w-full h-12 pl-12 pr-4 clay-input text-sm text-[#1C1E23] placeholder-[#9EA3B0] font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#4A4F5C] font-mono"
                >
                  Password
                </label>
                <span className="text-[10px] text-[#8A8F9E] font-medium">Contact owner to reset</span>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8F9E]" />
                <input
                  type="password"
                  id="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-12 pl-12 pr-4 clay-input text-sm text-[#1C1E23] placeholder-[#9EA3B0] font-medium"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 clay-btn-primary text-xs font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 font-mono cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? "Authenticating..." : "Sign In to Operations Hub"}</span>
                <ArrowRight size={15} strokeWidth={2.5} />
              </button>
            </div>
          </form>
        </div>

        {/* Subtle Footer */}
        <p className="text-center text-[10px] text-[#8A8F9E] mt-8 font-semibold tracking-widest uppercase font-mono">
          &copy; 2026 CustomWorks &bull; Claymorphic Operations Hub
        </p>
      </div>
    </div>
  );
}