"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { detectClientDeviceInfo } from "@/lib/device";
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationEnabled, setRegistrationEnabled] = useState<boolean>(true);
  const [supportEmail, setSupportEmail] = useState<string>("operations@geonixa.com");

  React.useEffect(() => {
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (typeof data.studentSelfRegistration === "boolean") {
          setRegistrationEnabled(data.studentSelfRegistration);
        }
        if (data.supportEmail) {
          setSupportEmail(data.supportEmail);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = fullName.trim();
    const emailLower = email.toLowerCase().trim();
    const trimmedMobile = mobile.trim();
    const mobileDigits = trimmedMobile.replace(/\D/g, "");
    const passTrim = password.trim();
    const confirmPassTrim = confirmPassword.trim();

    if (!trimmedName) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!emailLower || !emailLower.includes("@") || !emailLower.includes(".")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!trimmedMobile || mobileDigits.length < 10 || mobileDigits.length > 15) {
      setErrorMsg("Please enter a valid mobile number (10 to 15 digits).");
      return;
    }
    if (passTrim.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (passTrim !== confirmPassTrim) {
      setErrorMsg("Passwords do not match. Please verify both password fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 100% Dynamic MongoDB registration with 1-laptop / 1-mobile device lock binding
      const deviceInfo = detectClientDeviceInfo();
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: emailLower,
          password: passTrim,
          mobile: trimmedMobile,
          role: "STUDENT",
          deviceId: deviceInfo.deviceId,
          deviceType: deviceInfo.deviceType,
          deviceName: deviceInfo.deviceName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Registration failed. Please try again with another email.");
        setIsSubmitting(false);
        return;
      }

      // Store authentic credentials into localStorage & cookies
      if (typeof window !== "undefined") {
        if (data.token) {
          localStorage.setItem("token", data.token);
          document.cookie = `token=${encodeURIComponent(data.token)}; path=/; max-age=86400; SameSite=Lax`;
        }
        localStorage.setItem(
          "user",
          JSON.stringify({
            id: data.id || data.studentIdNumber || "GX-STU",
            name: data.name || trimmedName,
            email: emailLower,
            role: "STUDENT",
            studentIdNumber: data.studentIdNumber || data.studentId || "GX-STU",
          })
        );
      }

      setSuccessMsg("Registration successful! Redirecting to your student dashboard...");
      setTimeout(() => {
        router.push("/student");
      }, 700);
    } catch (err: unknown) {
      console.error("Dynamic registration error:", err);
      setErrorMsg("Network error occurred during registration. Please verify your connection.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 h-screen h-[100dvh] w-full flex flex-col items-center justify-center p-2.5 sm:p-5 bg-[#FAFBFC] font-['Outfit',sans-serif] overflow-hidden overscroll-none select-none sm:select-auto">
      {/* Ambient background glows */}
      <div 
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-80 rounded-full blur-3xl opacity-20"
        style={{
          background: "radial-gradient(circle, rgba(255, 90, 31, 0.35) 0%, rgba(255, 140, 80, 0.1) 60%, transparent 80%)"
        }}
      />

      <div className="w-full max-w-[440px] sm:max-w-[460px] relative z-10 flex flex-col items-center justify-center">
        {/* Brand Logo Header */}
        <div className="text-center mb-1.5 sm:mb-4 shrink-0">
          <Link href="/" className="inline-flex items-center gap-2 transition-transform hover:scale-105 duration-200">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA" 
              width={190}
              height={42}
              style={{ width: "auto", height: "auto" }}
              className="h-6 sm:h-9 w-auto object-contain mx-auto" 
              priority
            />
          </Link>
        </div>

        {/* Clean, Fixed Centered Sign-Up Card (fits within 100dvh with zero scroll on mobile) */}
        <div className="w-full bg-white border border-slate-200/80 rounded-[24px] sm:rounded-[28px] px-4 py-3.5 sm:p-7 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
          <div className="mb-2 sm:mb-4">
            <h1 className="text-[17px] sm:text-2xl font-black text-[#0F172A] tracking-tight leading-tight">
              Create Student Account
            </h1>
            <p className="text-[#64748B] text-[11px] sm:text-[13px] mt-0.5 leading-tight">
              Student registration only. Mentors &amp; Admins sign in directly.
            </p>
          </div>

          {/* Dynamic Registration Closed Alert (Driven by Admin General Settings) */}
          {!registrationEnabled && (
            <div className="mb-3 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] font-semibold text-amber-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>Open student self-registration is currently disabled by administrator. Contact {supportEmail} for an invitation.</span>
            </div>
          )}

          {/* Dynamic Error Alert */}
          {errorMsg && (
            <div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] font-semibold text-red-600 flex items-center gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Dynamic Success Alert */}
          {successMsg && (
            <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] font-semibold text-emerald-700 flex items-center gap-2 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-1.5 sm:space-y-3">
            <Input 
              label="Full Name *" 
              placeholder="e.g. Alex Johnson" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              autoComplete="name"
              className="!h-9 sm:!h-11 !px-3.5"
            />

            <Input 
              label="Email Address *" 
              placeholder="e.g. alex@student.edu" 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="!h-9 sm:!h-11 !px-3.5"
            />

            <Input 
              label="Mobile Number *" 
              placeholder="+91 98765 43210" 
              type="tel"
              inputMode="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
              minLength={10}
              autoComplete="tel"
              className="!h-9 sm:!h-11 !px-3.5"
            />
            
            <div className="relative">
              <Input 
                label="Password *" 
                placeholder="At least 6 characters" 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="!h-9 sm:!h-11 !px-3.5 !pr-11"
              />
              <button 
                type="button" 
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-[26px] text-gray-400 hover:text-gray-700 transition-colors cursor-pointer min-h-[36px] sm:min-h-[44px] min-w-[36px] sm:min-w-[40px] flex items-center justify-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="relative">
              <Input 
                label="Confirm Password *" 
                placeholder="Re-enter password" 
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="!h-9 sm:!h-11 !px-3.5 !pr-11"
              />
              <button 
                type="button" 
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-1.5 top-[26px] text-gray-400 hover:text-gray-700 transition-colors cursor-pointer min-h-[36px] sm:min-h-[44px] min-w-[36px] sm:min-w-[40px] flex items-center justify-center"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[10px] sm:text-[11px] text-[#64748B] leading-tight pt-0.5">
              By registering, you agree to Geonixa Academy terms and code of conduct.
            </p>

            <Button 
              type="submit" 
              variant="primary" 
              disabled={isSubmitting || !registrationEnabled} 
              className="w-full h-10 sm:h-11 text-sm sm:text-base font-bold bg-[#FF5A1F] hover:bg-[#E04810] text-white flex items-center justify-center gap-2 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registering Student Account...</span>
                </>
              ) : (
                <span>Register Student Account</span>
              )}
            </Button>

            <div className="text-center pt-2 border-t border-slate-100">
              <span className="text-xs sm:text-[13px] text-[#64748B]">Already registered? </span>
              <Link 
                href="/login" 
                className="text-xs sm:text-[13px] font-bold text-[#FF5A1F] hover:underline transition-colors"
              >
                Sign in directly
              </Link>
            </div>
          </form>
        </div>

        {/* Global Footer */}
        <p className="text-center text-[10px] sm:text-xs text-[#94A3B8] mt-1.5 sm:mt-4 shrink-0">
          © {new Date().getFullYear()} Geonixa Academy · All rights reserved.
        </p>
      </div>
    </div>
  );
}
