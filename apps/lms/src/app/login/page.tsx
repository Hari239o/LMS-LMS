"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { detectClientDeviceInfo } from "@/lib/device";
import { Loader2, Eye, EyeOff, AlertCircle, Mail, Lock, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Warm dashboard routes in the background and show any kicked-out revocation/device reason
  useEffect(() => {
    router.prefetch("/student");
    router.prefetch("/mentor");
    router.prefetch("/admin");
    if (typeof window !== "undefined") {
      const reason = new URLSearchParams(window.location.search).get("error");
      if (reason === "revoked") {
        setErrorMsg("Your access has been revoked by an administrator. Please contact support.");
      } else if (reason === "device_reset") {
        setErrorMsg("Your device session was reset by an administrator. Please sign in again.");
      }
    }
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
      const deviceInfo = detectClientDeviceInfo();
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailLower,
          password: passTrim,
          deviceId: deviceInfo.deviceId,
          deviceType: deviceInfo.deviceType,
          deviceName: deviceInfo.deviceName,
        }),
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
    <div className="min-h-screen min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 bg-[#F3F6FB] font-['Outfit',sans-serif] relative overflow-hidden">
      {/* Layered Light-Morphism Ambient Orbs (refracted cleanly through the glass card) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 sm:left-[12%] w-[340px] sm:w-[480px] h-[340px] sm:h-[420px] rounded-full blur-3xl opacity-65"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 85, 0, 0.24) 0%, rgba(255, 138, 76, 0.14) 50%, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 sm:right-[10%] w-[360px] sm:w-[500px] h-[340px] sm:h-[420px] rounded-full blur-3xl opacity-60"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.20) 0%, rgba(99, 102, 241, 0.12) 52%, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] sm:w-[580px] h-[320px] rounded-full blur-3xl opacity-45"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(255, 224, 204, 0.35) 55%, transparent 80%)",
        }}
      />

      <main className="w-full max-w-[430px] sm:max-w-[450px] relative z-10 my-auto">
        {/* Centered Company Title / Logo — Completely Transparent Background */}
        <div className="text-center mb-6 sm:mb-7">
          <Link
            href="/"
            className="inline-flex items-center justify-center bg-transparent transition-transform hover:scale-[1.03] duration-150 focus:outline-none"
          >
            <Image
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png"
              alt="GEONIXA"
              width={210}
              height={46}
              style={{ width: "auto", height: "auto" }}
              className="h-9 sm:h-11 w-auto object-contain bg-transparent"
              priority
            />
          </Link>
        </div>

        {/* Centered Light-Morphism Glass Card matching Admin Portal */}
        <div className="relative w-full bg-white/50 backdrop-blur-2xl backdrop-saturate-150 border border-white/85 ring-1 ring-slate-900/[0.06] rounded-[28px] sm:rounded-[32px] p-6 sm:p-9 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.12),0_12px_32px_-10px_rgba(255,85,0,0.12),inset_0_2px_4px_rgba(255,255,255,0.95),inset_0_-2px_6px_rgba(15,23,42,0.03)] overflow-hidden">
          {/* Top specular glass highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent"
          />

          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-[#475569] text-xs sm:text-[14px] mt-1.5 leading-relaxed">
              Enter your credentials to access your academy dashboard
            </p>
          </div>

          {/* Dynamic Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-2xl bg-red-50/80 backdrop-blur-md border border-red-200/80 text-xs text-red-600 font-semibold flex items-center gap-2.5 animate-in fade-in duration-150"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
              <Input
                label="Email Address"
                placeholder="e.g. yourname@domain.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="!pl-10 !bg-white/65 backdrop-blur-md !border-white/90 ring-1 ring-[#E2E8F0]/90 focus:!bg-white/95 focus:!border-[#FF5500] focus:ring-[#FF5500]/20 shadow-[inset_0_2px_4px_rgba(15,23,42,0.04)]"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
              <Input
                label="Password"
                placeholder="••••••••••••"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="!pl-10 !pr-11 !bg-white/65 backdrop-blur-md !border-white/90 ring-1 ring-[#E2E8F0]/90 focus:!bg-white/95 focus:!border-[#FF5500] focus:ring-[#FF5500]/20 shadow-[inset_0_2px_4px_rgba(15,23,42,0.04)]"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-[30px] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl z-10"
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
                  className="rounded border-[#CBD5E1] text-[#FF5500] focus:ring-[#FF5500] w-4 h-4"
                />
                <span className="font-medium text-[#475569]">Remember me</span>
              </label>
              <Link
                href="/forgot-password"
                className="font-bold text-[#0F172A] hover:text-[#FF5500] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5500] to-[#FF7833] hover:from-[#E54D00] hover:to-[#FF5500] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_12px_28px_-8px_rgba(255,85,0,0.5),inset_0_1px_0_rgba(255,255,255,0.32)] transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Academy</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>

            <div className="text-center pt-4 border-t border-slate-300/50 space-y-1.5">
              <div>
                <span className="text-[13px] sm:text-[14px] text-[#475569]">New student? </span>
                <Link
                  href="/signup"
                  className="text-[13px] sm:text-[14px] font-bold text-[#FF5500] hover:underline transition-colors"
                >
                  Create student account
                </Link>
              </div>
              <p className="text-[11px] text-[#64748B]">
                Mentors &amp; Admins sign in directly with administrator-granted credentials.
              </p>
            </div>
          </form>
        </div>

        {/* Minimal Footer */}
        <p className="text-center text-[11px] sm:text-xs text-[#64748B] mt-6">
          © {new Date().getFullYear()} Geonixa Academy · All rights reserved.
        </p>
      </main>
    </div>
  );
}
