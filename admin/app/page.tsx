"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, ArrowRight, Lock, User } from "lucide-react";


export default function AdminLoginPage() {
  const router = useRouter();
  
  const mode = "login";
  
  // Input fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already logged in via active session cookie
  useEffect(() => {
    async function checkSession() {
      if (typeof window !== "undefined") {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
          const token = localStorage.getItem("adminToken");
          // If no active token is in local storage, remain on the login page
          if (!token) return;

          const headers: Record<string, string> = { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          };

          const response = await fetch(`${apiUrl}/auth/admin-me`, {
            method: "GET",
            headers,
            credentials: "include"
          });
          if (response.ok) {
            router.push("/dashboard");
          } else {
            localStorage.removeItem("adminToken");
          }
        } catch (err) {
          console.error("Session verification failed:", err);
        }
      }
    }
    checkSession();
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
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Invalid username or password");
      }

      // Store session token and username
      if (data.token) {
        localStorage.setItem("adminToken", data.token);
      }
      localStorage.setItem("adminUser", data.username);

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to establish session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-brand-black min-h-screen">
      {/* Premium background gradient blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.15)_0%,rgba(0,0,0,0)_60%)] rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,rgba(0,0,0,0)_60%)] rounded-full blur-[90px] pointer-events-none z-0"></div>

      <div className="w-full max-w-[440px] z-10 animate-fade-in py-8">
        {/* Brand Header */}
        <div className="text-center mb-8 select-none flex flex-col items-center">
          <div className="relative w-56 h-14 mb-2">
            <Image
              src="/images/logo-v2.png"
              alt="CustomWorks Logo"
              fill
              priority
              className="object-contain"
            />
          </div>
          <p className="text-[10px] text-indigo-400 uppercase tracking-[0.25em] font-extrabold font-mono">
            CustomWorks Admin
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel rounded-3xl p-8 relative overflow-hidden transition-all duration-300 hover:border-indigo-500/30 group">
          {/* Top accent glow line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-linear-to-r from-transparent via-indigo-500 to-transparent"></div>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl p-4 mb-5 flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* MODE: LOGIN */}
          {mode === "login" && (
            <>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
                Sign In
              </h2>
              <p className="text-xs text-gray-400 mb-6">
                Sign in to continue.
              </p>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="username" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      id="username"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. mohit"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="password" className="block text-[10px] font-black uppercase tracking-wider text-gray-400">
                      Password
                    </label>
                    <span className="text-[10px] text-gray-500">Contact an owner to reset access.</span>
                  </div>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="password"
                      id="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full glow-button disabled:bg-gray-800 disabled:text-gray-500 disabled:shadow-none text-xs font-bold uppercase tracking-widest py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer bg-indigo-650 text-white shadow-md hover:bg-indigo-600 transition-all"
                  >
                    <span>{loading ? "Establishing Session..." : "Establish Session"}</span>
                    {!loading && <ArrowRight size={14} strokeWidth={2.5} />}
                  </button>
                </div>

              </form>
            </>
          )}

        </div>

        {/* Footer */}
        <p className="text-center text-[9px] text-gray-650 mt-8 font-semibold tracking-[0.15em] uppercase font-mono">
          &copy; 2026 CustomWorks
        </p>
      </div>
    </div>
  );
}
