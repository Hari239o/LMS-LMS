"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { Loader2, Eye, EyeOff, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const emailLower = email.toLowerCase().trim();
    const passTrim = password.trim();

    if (!emailLower) {
      setErrorMsg("Please enter your email address.");
      setIsSubmitting(false);
      return;
    }
    if (!passTrim) {
      setErrorMsg("Please enter your password.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Authenticate dynamically with live MongoDB database
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailLower, password: passTrim }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or password. Please verify your credentials.");
        setIsSubmitting(false);
        return;
      }

      // Store authentic credentials
      if (typeof window !== "undefined") {
        if (data.token) {
          localStorage.setItem("token", data.token);
          document.cookie = `token=${encodeURIComponent(data.token)}; path=/; max-age=86400; SameSite=Lax`;
        }
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: data.id || data.studentIdNumber || "GX-USER",
            name: data.name || "User",
            email: data.email || emailLower,
            role: (data.role || "STUDENT").toUpperCase(),
            studentIdNumber: data.studentIdNumber || data.studentId,
          })
        );
      }

      const role = (data.role || "STUDENT").toUpperCase();

      let redirectTarget: string | null = null;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const r = params.get("redirect");
        if (r && r.startsWith("/") && !r.startsWith("//")) {
          redirectTarget = r;
        }
      }

      const isAdminRole = role === "ADMIN" || role === "SUPER_ADMIN" || role === "ROLE_ADMIN";
      const isMentorRole = role === "MENTOR" || role === "ROLE_MENTOR";

      let destination = "";
      if (redirectTarget) {
        if (redirectTarget.startsWith("/admin") && !isAdminRole) {
          destination = isMentorRole ? "/mentor" : "/student";
        } else if (redirectTarget.startsWith("/mentor") && !isMentorRole && !isAdminRole) {
          destination = "/student";
        } else {
          destination = redirectTarget;
        }
      } else if (isAdminRole) {
        destination = "/admin";
      } else if (isMentorRole) {
        destination = "/mentor";
      } else {
        destination = "/student";
      }

      window.location.href = destination;
    } catch (err: unknown) {
      console.error("API login error:", err);
      setErrorMsg("Network error occurred during sign in. Please verify your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 bg-[#FAFBFC] bg-dot-grid-subtle font-['Outfit',sans-serif] relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div 
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-80 rounded-full blur-3xl opacity-20"
        style={{
          background: "radial-gradient(circle, rgba(255, 90, 31, 0.35) 0%, rgba(255, 140, 80, 0.1) 60%, transparent 80%)"
        }}
      />

      <div className="w-full max-w-[440px] sm:max-w-[460px] relative z-10 my-auto">
        {/* Brand Logo Header */}
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="inline-flex items-center gap-2 transition-transform hover:scale-105 duration-200">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA" 
              width={190}
              height={42}
              style={{ width: "auto", height: "auto" }}
              className="h-9 sm:h-11 w-auto object-contain mx-auto" 
              priority
            />
          </Link>
        </div>

        {/* Clean, Centered Sign-In Card */}
        <div className="w-full bg-white border border-slate-200/90 rounded-[24px] sm:rounded-[28px] p-6 sm:p-9 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-[26px] font-black text-[#0F172A] tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-[#64748B] text-xs sm:text-[14px] mt-1.5 leading-relaxed">
              Enter your credentials to access your academy dashboard
            </p>
          </div>

          {/* Dynamic Error Banner */}
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-semibold flex items-center gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-4.5">
            <Input 
              label="Email Address" 
              placeholder="e.g. yourname@domain.com" 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            
            <div className="relative">
              <Input 
                label="Password" 
                placeholder="••••••••••••" 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button 
                type="button" 
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-[30px] text-gray-400 hover:text-gray-700 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 pb-1 text-xs sm:text-[13px]">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  defaultChecked 
                  className="rounded border-gray-300 text-[#FF5A1F] focus:ring-[#FF5A1F] w-4 h-4" 
                />
                <span className="font-medium text-[#64748B]">Remember me</span>
              </label>
              <Link 
                href="/forgot-password" 
                className="font-bold text-[#0F172A] hover:text-[#FF5A1F] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              disabled={isSubmitting}
              className="w-full h-12 text-sm sm:text-base font-bold bg-[#FF5A1F] hover:bg-[#E04810] text-white flex items-center justify-center gap-2 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <span>Sign In to Academy</span>
              )}
            </Button>

            <div className="text-center pt-3 border-t border-slate-100 space-y-1.5">
              <div>
                <span className="text-[13px] sm:text-[14px] text-[#64748B]">New student? </span>
                <Link 
                  href="/signup" 
                  className="text-[13px] sm:text-[14px] font-bold text-[#FF5A1F] hover:underline transition-colors"
                >
                  Create student account
                </Link>
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Mentors & Admins sign in directly with administrator-granted credentials.
              </p>
            </div>
          </form>
        </div>

        {/* Global Footer */}
        <p className="text-center text-[11px] sm:text-xs text-[#94A3B8] mt-6">
          © {new Date().getFullYear()} Geonixa Academy · All rights reserved.
        </p>
      </div>
    </div>
  );
}
