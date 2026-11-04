"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { GraduationCap, Video, BookOpen, ShieldCheck } from "lucide-react";

interface GeonixaAuthBannerProps {
  pageType?: "login" | "signup";
}

export default function GeonixaAuthBanner({ pageType = "signup" }: GeonixaAuthBannerProps) {
  return (
    <div className="relative w-full lg:w-[480px] xl:w-[520px] flex-shrink-0 bg-gradient-to-br from-[#FFF8F4] via-[#FFFFFF] to-[#FFF0E8] border-b lg:border-b-0 lg:border-r border-[#F3E2D8] overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-12 font-['Outfit',sans-serif]">
      {/* Ambient background glows */}
      <div 
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, rgba(255, 90, 31, 0.4) 0%, rgba(255, 140, 80, 0.15) 60%, transparent 80%)"
        }}
      />
      <div 
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{
          background: "radial-gradient(circle, rgba(15, 23, 42, 0.3) 0%, rgba(55, 99, 190, 0.1) 60%, transparent 80%)"
        }}
      />
      
      {/* Dot pattern */}
      <div className="pointer-events-none absolute inset-0 bg-dot-grid-subtle opacity-50" />

      {/* Main Content */}
      <div className="relative z-10">
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-8 sm:mb-10">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 bg-white/95 px-3.5 sm:px-4 py-2 rounded-2xl border border-orange-100 shadow-xs hover:shadow-sm transition-all"
          >
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA LMS" 
              width={150}
              height={34}
              style={{ width: "auto", height: "auto" }}
              className="h-7 sm:h-8 w-auto object-contain" 
              priority
            />
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide bg-orange-50 border border-orange-200/80 text-[#FF5A1F]">
            <GraduationCap className="w-3.5 h-3.5 text-[#FF5A1F]" />
            <span>Academy Portal</span>
          </span>
        </div>

        {/* Heading */}
        <div className="mb-4">
          <span className="text-[11px] sm:text-xs font-black tracking-widest uppercase text-[#FF5A1F] block mb-2">
            {pageType === "signup" ? "STUDENT ONBOARDING" : "STUDENT & MENTOR ACCESS"}
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight text-[#0F172A] leading-tight mb-3">
            {pageType === "signup" ? (
              <>
                Join the <span className="text-[#FF5A1F]">Geonixa</span> Learning Academy
              </>
            ) : (
              <>
                Welcome Back to <span className="text-[#FF5A1F]">Geonixa</span> LMS
              </>
            )}
          </h1>
          <p className="text-[13px] sm:text-[14px] text-[#64748B] leading-relaxed max-w-[420px]">
            {pageType === "signup"
              ? "Register your student profile. Once signed up, your account will be directly registered in the academy system and course access will be provisioned by the admin."
              : "Sign in to access your assigned live classrooms, lecture recordings, curriculum resources, and project reviews."}
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="space-y-3.5 mt-6 mb-6">
          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF5A1F] flex items-center justify-center shrink-0 mt-0.5">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">Real-Time Course Access</p>
              <p className="text-[11px] text-[#64748B] leading-tight">Admin-managed batches and direct course allocations.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">Interactive Live Classes</p>
              <p className="text-[11px] text-[#64748B] leading-tight">Scheduled mentor sessions, live demonstrations & instant doubts resolution.</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/85 border border-slate-200/80 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A]">Verified Student Credentials</p>
              <p className="text-[11px] text-[#64748B] leading-tight">Dynamic student IDs and authentic portal records linked with MongoDB.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="relative z-10 pt-4 border-t border-orange-100 flex items-center justify-between text-[11px] text-[#94A3B8]">
        <span>© {new Date().getFullYear()} Geonixa Academy</span>
        <span className="font-semibold text-[#64748B]">Official LMS Portal</span>
      </div>
    </div>
  );
}
