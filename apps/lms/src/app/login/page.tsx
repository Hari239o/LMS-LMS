"use client";

import React, { useEffect, useState } from "react";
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

  // Warm dashboard routes in the background so post-login navigation is instantaneous
  useEffect(() => {
    router.prefetch("/student");
    router.prefetch("/mentor");
    router.prefetch("/admin");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    const emailLower = email.toLowerCase().trim();
    const passTrim = password.trim();

    if (!emailLower) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!passTrim) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setIsSubmitting(true);

    try {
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

      window.location.assign(destination);
    } catch (err: unknown) {
      console.error("API login error:", err);
      setErrorMsg("Network error occurred during sign in. Please verify your connection.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 bg-gradient-to-br from-[#F8FAFC] via-[#FFF7F3] to-[#F1F5F9] font-['Outfit',sans-serif] relative overflow-hidden">
      {/* Subtle Light-Morphism Ambient Halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] sm:w-[680px] h-[340px] rounded-full blur-3xl opacity-45"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 90, 31, 0.22) 0%, rgba(255, 165, 120, 0.12) 55%, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-1/4 w-[420px] h-[320px] rounded-full blur-3xl opacity-40"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(148, 163, 184, 0.1) 60%, transparent 80%)",
        }}
      />

      <main className="w-full max-w-[430px] sm:max-w-[450px] relative z-10 my-auto">
        {/* Centered Brand Logo Pill */}
        <div className="text-center mb-5 sm:mb-7">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-2xl bg-white/70 backdrop-blur-md border border-white/90 shadow-[0_8px_24px_rgba(15,23,42,0.05),inset_0_1px_0_rgba(255,255,255,0.95)] transition-transform hover:scale-[1.02] duration-150"
          >
            <Image
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png"
              alt="GEONIXA"
              width={180}
              height={38}
              style={{ width: "auto", height: "auto" }}
              className="h-8 sm:h-9 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        {/* Centered Light-Morphism Sign-In Card */}
        <div className="w-full bg-white/65 backdrop-blur-2xl border border-white/90 ring-1 ring-slate-200/70 rounded-[26px] sm:rounded-[30px] p-6 sm:p-9 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.09),0_8px_24px_-8px_rgba(255,90,31,0.08),inset_0_1px_1px_rgba(255,255,255,0.95)]">
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-[26px] font-black text-[#0F172A] tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-[#64748B] text-xs sm:text-[14px] mt-1.5 leading-relaxed">
              Enter your credentials to access your academy dashboard
            </p>
          </div>

          {/* Dynamic Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-2xl bg-red-50/85 backdrop-blur-sm border border-red-200/80 text-xs text-red-600 font-semibold flex items-center gap-2.5 animate-in fade-in duration-150"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              placeholder="e.g. yourname@domain.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="!bg-white/75 backdrop-blur-sm !border-slate-200/80 focus:!bg-white shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)]"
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
                className="!bg-white/75 backdrop-blur-sm !border-slate-200/80 focus:!bg-white pr-11 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)]"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-[30px] text-slate-400 hover:text-slate-700 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5 pb-1 text-xs sm:text-[13px]">
              <label className="flex items-center gap-2 cursor-pointer select-none min-h-[32px]">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-slate-300 text-[#FF5A1F] focus:ring-[#FF5A1F] w-4 h-4"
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
              className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5A1F] to-[#FF723E] hover:from-[#E84D14] hover:to-[#FF5A1F] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_10px_24px_-6px_rgba(255,90,31,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Academy</span>
              )}
            </Button>

            <div className="text-center pt-4 border-t border-slate-200/60 space-y-1.5">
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
                Mentors &amp; Admins sign in directly with administrator-granted credentials.
              </p>
            </div>
          </form>
        </div>

        {/* Minimal Footer */}
        <p className="text-center text-[11px] sm:text-xs text-[#94A3B8] mt-6">
          © {new Date().getFullYear()} Geonixa Academy · All rights reserved.
        </p>
      </main>
    </div>
  );
}
