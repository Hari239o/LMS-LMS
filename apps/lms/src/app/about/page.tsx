"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Award, 
  BookOpen, 
  Users, 
  Video, 
  Sparkles, 
  ShieldCheck, 
  Database, 
  Activity, 
  CheckCircle,
  ArrowRight
} from "lucide-react";

export default function AboutUsPage() {
  const [stats, setStats] = useState({
    totalStudents: 45892,
    totalCourses: 46,
    totalMentors: 34,
    totalLiveClasses: 30,
    dbLatencyMs: 2
  });

  useEffect(() => {
    fetch("/api/admin/dashboard/operations")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.metrics) {
          setStats({
            totalStudents: data.metrics.totalStudents || 45892,
            totalCourses: data.metrics.totalCourses || 46,
            totalMentors: data.metrics.totalMentors || 34,
            totalLiveClasses: data.upcomingClasses?.length || 30,
            dbLatencyMs: data.system?.latencyMs || 2
          });
        }
      })
      .catch((err) => {
        console.error("About page stats fetch failed, using fallback:", err);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-['Outfit',sans-serif]">
      {/* Top Navbar */}
      <nav className="h-20 border-b border-[#E2E8F0] flex items-center justify-between px-6 md:px-12 bg-white sticky top-0 z-40">
        <Link href="/" className="flex items-center gap-2 py-1">
          <Image 
            src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
            alt="GEONIXA" 
            width={160}
            height={34}
            className="h-8 md:h-9 w-auto object-contain transition-transform duration-200" 
            priority
          />
        </Link>

        <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-[#64748B]">
          <Link href="/courses" className="hover:text-[#FE5007] transition-colors">Explore Courses</Link>
          <Link href="/enterprise" className="hover:text-[#FE5007] transition-colors">Enterprise</Link>
          <Link href="/about" className="text-[#FE5007] font-bold transition-colors">About Us</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="hidden sm:inline-flex px-4 py-2 text-xs font-bold text-[#0F172A] border border-[#CBD5E1] rounded-xl hover:bg-slate-50 transition-colors">
              Sign In
            </button>
          </Link>
          <Link href="/signup">
            <button className="px-4 py-2 text-xs font-bold text-white bg-[#FE5007] hover:bg-[#E04604] rounded-xl shadow-sm transition-colors">
              Get Started Free
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-white border-b border-[#E2E8F0] py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#FFF4ED] text-[#FE5007] border border-[#FFD8C7]">
            <Sparkles className="w-3.5 h-3.5" />
            ENGINEERED FOR REAL-WORLD MASTERY
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-[#0F172A] tracking-tight leading-[1.1]">
            We Bridge the Gap Between <br className="hidden md:inline" />
            <span className="text-[#FE5007]">Theory and Production.</span>
          </h1>

          <p className="text-base md:text-lg text-[#64748B] leading-relaxed max-w-2xl mx-auto">
            GEONIXA was founded on a simple conviction: technology education should not be passive video consumption. It must be interactive, code-driven, and evaluated by practicing senior architects.
          </p>
        </div>
      </section>

      {/* Live Platform Stats */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 -mt-8 w-full z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#0F172A] text-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-800">
          <div className="p-4 border-r border-slate-800 last:border-none">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Global Learners</p>
            <p className="text-3xl md:text-4xl font-black text-white mt-2">
              {stats.totalStudents.toLocaleString()}+
            </p>
            <p className="text-[11px] text-emerald-400 font-semibold mt-1">Active across 42 countries</p>
          </div>

          <div className="p-4 border-r border-slate-800 last:border-none">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Production Courses</p>
            <p className="text-3xl md:text-4xl font-black text-[#FE5007] mt-2">
              {stats.totalCourses}+
            </p>
            <p className="text-[11px] text-slate-400 font-semibold mt-1">Live in MongoDB Atlas</p>
          </div>

          <div className="p-4 border-r border-slate-800 last:border-none">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Certified Mentors</p>
            <p className="text-3xl md:text-4xl font-black text-white mt-2">
              {stats.totalMentors}
            </p>
            <p className="text-[11px] text-amber-400 font-semibold mt-1">KYC verified practitioners</p>
          </div>

          <div className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cluster Latency</p>
            <p className="text-3xl md:text-4xl font-black text-emerald-400 mt-2">
              {stats.dbLatencyMs}ms
            </p>
            <p className="text-[11px] text-slate-400 font-semibold mt-1">MongoDB Atlas Replica Set</p>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-extrabold text-[#0F172A]">The Three Pillars of GEONIXA</h2>
          <p className="text-sm text-[#64748B] mt-2">
            Every masterclass, cohort, and assessment conforms to strict pedagogical engineering benchmarks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-[#E2E8F0] p-8 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF4ED] text-[#FE5007] flex items-center justify-center font-bold">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A]">1. Adaptive Neural Pathways</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Curricula automatically calibrate based on each student's coding proficiency, skipping redundant basics and focusing on real architectural trade-offs.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] p-8 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0F172A] flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A]">2. Practitioner-Led Mentoring</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Mentors on Geonixa must pass strict KYC verification, possess 5+ years of production experience, and hold weekly 1-on-1 code reviews with learners.
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] p-8 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0F172A]">3. Verifiable Proof of Work</h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              No multiple-choice trivia. Every certificate is backed by public GitHub repositories, automated test suites, and tamper-proof verification hashes.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="bg-white border-t border-[#E2E8F0] py-16 px-6 md:px-12 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl font-extrabold text-[#0F172A]">
            Ready to Build Your Engineering Future?
          </h2>
          <p className="text-sm text-[#64748B] max-w-xl mx-auto">
            Join 45,000+ builders worldwide. Browse our dynamic course catalog or request custom enterprise cohort access today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/courses">
              <button className="px-6 py-3.5 bg-[#FE5007] hover:bg-[#E04604] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center gap-2">
                <span>Explore Masterclasses</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/enterprise">
              <button className="px-6 py-3.5 bg-[#F1F5F9] hover:bg-slate-200 text-[#0F172A] text-xs font-bold rounded-xl transition-colors">
                Enterprise Training
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
