"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button, Input } from "@/components/ui";
import {
  Mail,
  Lock,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
} from "lucide-react";

type RecoveryStep = "email" | "code" | "reset" | "success";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid registered email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send verification code.");
        return;
      }

      setEmail(cleanEmail);
      setCode("");
      setResendCooldown(45);
      setInfoMsg(data.message || "Verification code sent to your email.");
      setStep("code");
    } catch {
      setErrorMsg("Network error while sending verification code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanCode = code.replace(/\s+/g, "").trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: cleanCode,
          verifyOnly: true,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Invalid or expired verification code.");
        return;
      }

      setCode(cleanCode);
      setInfoMsg("Code verified! Create your new password below.");
      setStep("reset");
    } catch {
      setErrorMsg("Network error while verifying code. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (newPassword.trim().length < 6) {
      setErrorMsg("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setErrorMsg("Passwords do not match. Please re-enter carefully.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update password.");
        return;
      }

      setStep("success");
    } catch {
      setErrorMsg("Network error while resetting password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 bg-[#F3F6FB] font-['Outfit',sans-serif] relative overflow-hidden">
      {/* Ambient Light-Morphism Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 sm:left-[12%] w-[340px] sm:w-[480px] h-[340px] sm:h-[420px] rounded-full blur-3xl opacity-65"
        style={{ background: "radial-gradient(circle, rgba(255, 112, 40, 0.34) 0%, rgba(255, 168, 120, 0.08) 70%, transparent 100%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 sm:right-[10%] w-[360px] sm:w-[500px] h-[360px] sm:h-[440px] rounded-full blur-3xl opacity-65"
        style={{ background: "radial-gradient(circle, rgba(56, 189, 248, 0.3) 0%, rgba(129, 140, 248, 0.1) 65%, transparent 100%)" }}
      />

      <main className="relative z-10 w-full max-w-[440px] mx-auto">
        <div className="w-full rounded-[28px] sm:rounded-[32px] bg-white/70 backdrop-blur-2xl backdrop-saturate-150 border border-white/90 ring-1 ring-[#0F172A]/[0.05] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] p-6 sm:p-9">
          {/* Logo Header */}
          <div className="flex flex-col items-center text-center mb-6 sm:mb-7">
            <Link href="/" className="inline-flex items-center justify-center mb-4">
              <Image
                src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png"
                alt="GEONIXA"
                width={175}
                height={38}
                className="h-9 sm:h-10 w-auto object-contain"
                priority
              />
            </Link>

            {/* Step Indicator */}
            {step !== "success" && (
              <div className="flex items-center gap-1.5 mb-4">
                {(["email", "code", "reset"] as const).map((s, idx) => {
                  const currentIdx = step === "email" ? 0 : step === "code" ? 1 : 2;
                  const active = idx <= currentIdx;
                  return (
                    <div
                      key={s}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === currentIdx
                          ? "w-8 bg-[#FF5500]"
                          : active
                          ? "w-5 bg-[#FF5500]/45"
                          : "w-5 bg-slate-200"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            <h1 className="text-2xl sm:text-[26px] font-black text-[#0F172A] tracking-tight">
              {step === "email" && "Recover Your Password"}
              {step === "code" && "Enter Verification Code"}
              {step === "reset" && "Create New Password"}
              {step === "success" && "Password Updated!"}
            </h1>
            <p className="text-xs sm:text-[13px] text-[#475569] mt-1.5 leading-relaxed">
              {step === "email" && "Enter your registered GEONIXA email. We will send a 6-digit code to verify your account."}
              {step === "code" && (
                <>
                  We sent a 6-digit code to <strong className="text-[#0F172A]">{email}</strong>. Check your inbox or spam folder.
                </>
              )}
              {step === "reset" && "Choose a strong new password (minimum 6 characters) for your GEONIXA account."}
              {step === "success" && "Your password has been recreated successfully. You can now sign in to your portal."}
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-red-600 font-semibold flex items-center gap-2.5 animate-in fade-in duration-150"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Info Banner */}
          {infoMsg && !errorMsg && step !== "success" && (
            <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-700 font-semibold flex items-center gap-2.5 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{infoMsg}</span>
            </div>
          )}

          {/* STEP 1: EMAIL */}
          {step === "email" && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
                <Input
                  label="Registered Email Address"
                  placeholder="student@domain.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="!pl-10 !bg-white/75 border-slate-200 focus:!bg-white focus:!border-[#FF5500]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5500] to-[#FF7833] hover:from-[#E54D00] hover:to-[#FF5500] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_12px_28px_-8px_rgba(255,85,0,0.45)] transition-all cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* STEP 2: 6-DIGIT CODE */}
          {step === "code" && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
                <Input
                  label="6-Digit Verification Code"
                  placeholder="123456"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  required
                  autoComplete="one-time-code"
                  className="!pl-10 tracking-[0.35em] font-mono font-extrabold text-center !text-lg !bg-white/75 border-slate-200 focus:!bg-white focus:!border-[#FF5500]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting || code.length !== 6}
                className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5500] to-[#FF7833] hover:from-[#E54D00] hover:to-[#FF5500] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_12px_28px_-8px_rgba(255,85,0,0.45)] transition-all cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setStep("email");
                  }}
                  className="font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting}
                  onClick={() => handleSendCode()}
                  className="font-bold text-[#FF5500] hover:underline disabled:text-slate-400 disabled:no-underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: NEW PASSWORD */}
          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
                <Input
                  label="New Password"
                  placeholder="Minimum 6 characters"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="!pl-10 !pr-11 !bg-white/75 border-slate-200 focus:!bg-white focus:!border-[#FF5500]"
                />
                <button
                  type="button"
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-[30px] text-[#64748B] hover:text-[#0F172A] min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl cursor-pointer z-10"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-[41px] w-4 h-4 text-[#64748B] z-10" />
                <Input
                  label="Confirm New Password"
                  placeholder="Re-enter new password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  className="!pl-10 !pr-11 !bg-white/75 border-slate-200 focus:!bg-white focus:!border-[#FF5500]"
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-[30px] text-[#64748B] hover:text-[#0F172A] min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl cursor-pointer z-10"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5500] to-[#FF7833] hover:from-[#E54D00] hover:to-[#FF5500] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_12px_28px_-8px_rgba(255,85,0,0.45)] transition-all cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <span>Recreate Password</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* STEP 4: SUCCESS */}
          {step === "success" && (
            <div className="space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <Link href="/login" className="block w-full">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full h-12 text-sm sm:text-base font-bold bg-gradient-to-r from-[#FF5500] to-[#FF7833] hover:from-[#E54D00] hover:to-[#FF5500] text-white flex items-center justify-center gap-2 rounded-2xl shadow-[0_12px_28px_-8px_rgba(255,85,0,0.45)] cursor-pointer"
                >
                  <span>Sign In with New Password</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}

          {/* Footer Back to Login */}
          {step !== "success" && (
            <div className="flex justify-center pt-5 mt-5 border-t border-slate-200/70">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#475569] hover:text-[#FF5500] transition-colors min-h-[40px] px-3"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] sm:text-xs text-[#64748B] mt-6">
          © {new Date().getFullYear()} Geonixa Academy · All rights reserved.
        </p>
      </main>
    </div>
  );
}
