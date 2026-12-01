"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Check,
  Compass,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, DEV_ADMIN_CREDENTIALS } from "@/lib/supabase/config";
import { useAuth } from "@/features/auth/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "login" | "register";
}

export default function AuthModal({
  isOpen,
  onClose,
  defaultMode = "login",
}: AuthModalProps) {
  const router = useRouter();
  const { login, register, devLogin } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(defaultMode);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isConfigured = isSupabaseConfigured();

  const handleReset = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const switchMode = (newMode: "login" | "register") => {
    setMode(newMode);
    handleReset();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    handleReset();

    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);

      if (!res.success) {
        setErrorMsg(res.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      setSuccessMsg("Login successful! Welcome back.");
      setTimeout(() => {
        onClose();
      }, 500);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    handleReset();

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    if (!fullName) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!mobileNumber.trim()) {
      setErrorMsg("Please enter your mobile number.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await register(fullName, email, mobileNumber, password);

      if (!res.success) {
        setErrorMsg(res.error || "Failed to register account.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Account created successfully! Welcome to TourTripHolidays.");
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to register account.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMsg("Please enter your email address to receive password reset instructions.");
      return;
    }
    if (!isConfigured) {
      setErrorMsg("Supabase is not configured yet.");
      return;
    }
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg("Password reset email sent! Please check your inbox.");
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to send reset link.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden border border-[#DCEAF3] flex flex-col md:flex-row max-h-[94vh] md:max-h-[640px] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Column: Visual Showcase (Hidden on very small mobile, visible md:flex) */}
        <div className="hidden md:flex md:w-[42%] relative overflow-hidden flex-col justify-between p-8 text-white min-h-[580px] shrink-0 select-none">
          {/* Background Image */}
          <Image
            src="/images/auth/tour-travel-banner.jpg"
            alt="Scenic Tour Travel Journey"
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            priority
            className="object-cover object-center scale-105"
          />

          {/* Website Navy Gradient Overlay */}

          {/* Top Logo & Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25 shadow-sm">
              <Compass className="w-6 h-6 text-[#F15A24]" />
            </div>
            <div>
              <span className="font-extrabold tracking-wider text-white text-base block leading-none">
                TOUR TRIP <span className="text-[#F15A24]">HOLIDAYS</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#EAF6FC]/80 block mt-1 font-medium">
                Luxury & Heritage Tours
              </span>
            </div>
          </div>

          {/* Center Content & Value Checkpoints */}
          <div className="relative z-10 my-auto py-6">
            <h3 className="text-2xl lg:text-3xl font-extrabold text-white leading-tight">
              Your Dream Journey Starts Here
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#F15A24] mt-2 mb-6">
              An Award-Winning Travel Company of India
            </p>

            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#F15A24] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-white/95">
                  Instant booking confirmation
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#F15A24] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-white/95">
                  Exclusive member deals
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#F15A24] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-white/95">
                  Manage bookings in one place
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="relative z-10 text-[11px] text-[#EAF6FC]/70">
            © 2026 TourTripHolidays.
          </div>
        </div>

        {/* Right Column: Authentication Form */}
        <div className="w-full md:w-[58%] bg-white p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-y-auto relative">
          {/* Top-Right Circular Close Button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 rounded-full bg-[#EAF6FC] hover:bg-[#d9effa] text-[#082B50] flex items-center justify-center transition-colors cursor-pointer z-20 border border-[#DCEAF3]/70"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Mobile Branded Header for small screens */}
          <div className="md:hidden flex items-center gap-2.5 mb-5 pb-3 border-b border-[#DCEAF3] pr-10">
            <div className="w-8 h-8 rounded-lg bg-[#082B50] flex items-center justify-center shadow-xs">
              <Compass className="w-4 h-4 text-[#F15A24]" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-[#082B50] tracking-wide block leading-none">
                TourTrip<span className="text-[#F15A24]">Holidays</span>
              </span>
              <span className="text-[10px] text-slate-400">Award-Winning Travel Company</span>
            </div>
          </div>

          <div>
            {/* Header Title & Subtext */}
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#082B50]">
                {mode === "login" ? "Welcome back!" : "Create Account"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {mode === "login"
                  ? "Sign in to manage your holiday bookings"
                  : "Sign up to start your holiday journey"}
              </p>
            </div>

            {/* Supabase Notice Banner if not configured */}
            {!isConfigured && (
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Supabase Notice:</span> Add your URL & Anon Key in{" "}
                  <code className="bg-amber-100 px-1 py-0.5 rounded">.env.local</code> for live cloud database auth.
                </div>
              </div>
            )}

            {/* Error & Success Alerts */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-start gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Sign In Form */}
            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-[#082B50]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs text-[#F15A24] hover:text-[#d94815] font-semibold hover:underline cursor-pointer transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 sm:py-3 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#082B50] transition-colors cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button (Website Primary Action Button) */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#F15A24] hover:bg-[#d94815] text-white font-bold text-sm py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer pt-3 mt-2 active:scale-[0.99]"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>
            ) : (
              /* Create Account (Sign Up) Form */
              <form onSubmit={handleRegister} className="space-y-3 sm:space-y-3.5">
                {/* First Name & Last Name 2-Column Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                      First Name
                    </label>
                    <div className="relative group">
                      <User className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className="w-full px-3.5 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                  </div>
                </div>

                {/* Mobile Number with +91 Prefix Box */}
                <div>
                  <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                    Mobile Number
                  </label>
                  <div className="flex gap-2">
                    <div className="flex items-center justify-center px-3.5 py-2 sm:py-2.5 bg-[#EAF6FC] border border-[#DCEAF3] rounded-xl text-xs sm:text-sm font-bold text-[#082B50] select-none">
                      +91
                    </div>
                    <div className="relative flex-1 group">
                      <Phone className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full pl-10 pr-4 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full pl-10 pr-10 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#082B50] transition-colors cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-bold text-[#082B50] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#F15A24] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-10 pr-10 py-2 sm:py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] hover:border-[#DCEAF3] rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#F15A24]/25 focus:border-[#F15A24] text-[#10264A] transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#082B50] transition-colors cursor-pointer"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button (Website Primary Action Button) */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#F15A24] hover:bg-[#d94815] text-white font-bold text-sm py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer pt-3 mt-2 active:scale-[0.99]"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Bottom Switcher & Dev Login */}
          <div className="mt-6 pt-4 border-t border-[#DCEAF3] text-center space-y-2.5">
            {mode === "login" ? (
              <p className="text-xs sm:text-sm text-slate-600">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="text-[#F15A24] hover:text-[#d94815] font-bold hover:underline ml-1 cursor-pointer transition-colors"
                >
                  Sign up free
                </button>
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-slate-600">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[#F15A24] hover:text-[#d94815] font-bold hover:underline ml-1 cursor-pointer transition-colors"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
