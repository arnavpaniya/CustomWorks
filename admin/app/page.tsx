"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AlertCircle, ArrowRight, Lock, User, Mail, KeyRound, RotateCcw, UserPlus, ShieldCheck } from "lucide-react";

type Mode = "login" | "register" | "forgot" | "reset";

export default function AdminLoginPage() {
  const router = useRouter();
  
  // Mode state
  const [mode, setMode] = useState<Mode>("login");
  
  // Input fields
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [profilePic, setProfilePic] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Redirect if already logged in via active session cookie
  useEffect(() => {
    async function checkSession() {
      if (typeof window !== "undefined") {
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
          const response = await fetch(`${apiUrl}/auth/admin-me`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include"
          });
          if (response.ok) {
            router.push("/dashboard");
          }
        } catch (err) {
          console.error("Session verification failed:", err);
        }
      }
    }
    checkSession();
  }, [router]);

  // Reset errors/success messages on mode change
  useEffect(() => {
    setError("");
    setSuccessMessage("");
  }, [mode]);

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

      // Store username (non-sensitive info)
      localStorage.setItem("adminUser", data.username);

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Admin Auth Error:", err);
      setError(err.message || "Failed to establish session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const response = await fetch(`${apiUrl}/auth/admin-register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, email, role, profilePic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to register administrator");
      }

      setSuccessMessage("Registration successful! Please check your email for the verification code.");
      setMode("login");
      setPassword("");
      setConfirmPassword("");
      setRole("admin");
      setProfilePic("");
    } catch (err: any) {
      console.error("Admin Reg Error:", err);
      setError(err.message || "Registration failed. Please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const response = await fetch(`${apiUrl}/auth/admin-forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reset request failed");
      }

      // In non-production environments, the backend returns the OTP code for testing convenience
      if (data.devToken) {
        console.log("Dev OTP Code:", data.devToken);
        setOtpToken(data.devToken);
      }

      setSuccessMessage("If the email exists, a 6-digit reset code has been sent.");
      setMode("reset");
    } catch (err: any) {
      console.error("Admin Forgot Error:", err);
      setError(err.message || "Failed to process forgot password request.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks.onrender.com/api";
      const response = await fetch(`${apiUrl}/auth/admin-reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token: otpToken, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reset verification failed");
      }

      setSuccessMessage("Password reset successfully! Log in with your new password.");
      setMode("login");
      setOtpToken("");
      setNewPassword("");
    } catch (err: any) {
      console.error("Admin Reset Error:", err);
      setError(err.message || "Reset failed. Verify the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden bg-[#030712] min-h-screen">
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
            Pro Operations Console
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel rounded-3xl p-8 relative overflow-hidden transition-all duration-300 hover:border-indigo-500/30 group">
          {/* Top accent glow line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>

          {/* Success Banner */}
          {successMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl p-4 mb-5 flex items-center gap-2.5">
              <ShieldCheck size={16} className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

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
                Enter admin credentials to access the command ledger.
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
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="password"
                      id="password"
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

                <div className="text-center pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className="text-[10px] font-bold text-gray-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto transition-colors"
                  >
                    <UserPlus size={12} />
                    Create administrator account
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE: REGISTER */}
          {mode === "register" && (
            <>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
                Register Admin
              </h2>
              <p className="text-xs text-gray-400 mb-6">
                Register a new secure administration account.
              </p>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label htmlFor="reg-username" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      id="reg-username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. mohit"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="email"
                      id="reg-email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="mohit.customworks@gmail.com"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="password"
                      id="reg-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="password"
                      id="reg-confirm"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-role" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Role / Job Title
                  </label>
                  <div className="relative">
                    <ShieldCheck size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <select
                      id="reg-role"
                      required
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 bg-[#0a0f1d] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500/50 appearance-none cursor-pointer"
                    >
                      <option value="admin">Administrator</option>
                      <option value="super_admin">Super Admin</option>
                      <option value="designer">Designer</option>
                      <option value="fulfillment">Fulfillment Manager</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-profile-pic" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    Profile Picture URL (Optional)
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="url"
                      id="reg-profile-pic"
                      value={profilePic}
                      onChange={(e) => setProfilePic(e.target.value)}
                      placeholder="https://example.com/pic.jpg (or leave empty for default)"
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
                    <span>{loading ? "Registering Account..." : "Register Administrator"}</span>
                    {!loading && <ArrowRight size={14} strokeWidth={2.5} />}
                  </button>
                </div>

                <div className="text-center pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-[10px] font-bold text-indigo-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto transition-colors"
                  >
                    <RotateCcw size={12} />
                    Back to Sign In
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE: FORGOT PASSWORD */}
          {mode === "forgot" && (
            <>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
                Reset Request
              </h2>
              <p className="text-xs text-gray-400 mb-6">
                Request a 6-digit OTP code to verify your administrator identity.
              </p>

              <form onSubmit={handleForgotPassword} className="space-y-5">
                <div>
                  <label htmlFor="forgot-email" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-2">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="email"
                      id="forgot-email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. mohit.customworks@gmail.com"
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
                    <span>{loading ? "Sending Code..." : "Send Reset Code"}</span>
                    {!loading && <ArrowRight size={14} strokeWidth={2.5} />}
                  </button>
                </div>

                <div className="text-center pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-[10px] font-bold text-indigo-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto transition-colors"
                  >
                    <RotateCcw size={12} />
                    Back to Sign In
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE: RESET PASSWORD */}
          {mode === "reset" && (
            <>
              <h2 className="text-2xl font-bold tracking-tight text-white mb-1">
                Enter Reset OTP
              </h2>
              <p className="text-xs text-gray-400 mb-6">
                Validate code and configure your new password.
              </p>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label htmlFor="reset-otp" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    6-Digit Verification OTP
                  </label>
                  <div className="relative">
                    <KeyRound size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      id="reset-otp"
                      required
                      value={otpToken}
                      onChange={(e) => setOtpToken(e.target.value)}
                      placeholder="e.g. 123456"
                      className="w-full h-11 pl-11 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 text-center tracking-[0.5em] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reset-newpassword" className="block text-[10px] font-black uppercase tracking-wider text-gray-400 mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="password"
                      id="reset-newpassword"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 8 characters"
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
                    <span>{loading ? "Configuring Password..." : "Configure New Password"}</span>
                    {!loading && <ArrowRight size={14} strokeWidth={2.5} />}
                  </button>
                </div>

                <div className="text-center pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-[10px] font-bold text-indigo-400 hover:text-white flex items-center justify-center gap-1.5 mx-auto transition-colors"
                  >
                    <RotateCcw size={12} />
                    Back to Sign In
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-[9px] text-gray-650 mt-8 font-semibold tracking-[0.15em] uppercase font-mono">
          SECURE OPERATIONS GATEWAY &copy; 2026 CUSTOMWORKS CO.
        </p>
      </div>
    </div>
  );
}
