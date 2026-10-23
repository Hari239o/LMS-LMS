"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Building2, 
  ShieldCheck, 
  Users, 
  Server, 
  CheckCircle, 
  ArrowRight, 
  Send, 
  Sparkles, 
  Zap, 
  HelpCircle,
  FileCheck2,
  Lock
} from "lucide-react";

export default function EnterprisePage() {
  const [teamSize, setTeamSize] = useState<number>(35);
  const [billingCycle, setBillingCycle] = useState<"annual" | "quarterly">("annual");
  
  // Contact Form State
  const [companyName, setCompanyName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Dynamic Price calculation
  const perSeatRate = billingCycle === "annual" ? 38 : 46;
  const estimatedTotal = teamSize * perSeatRate * (billingCycle === "annual" ? 12 : 3);
  const discountSaved = billingCycle === "annual" ? Math.round(teamSize * 8 * 12) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workEmail || !companyName) return;
    setSubmitted(true);
  };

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
          <Link href="/enterprise" className="text-[#FE5007] font-bold transition-colors">Enterprise</Link>
          <Link href="/about" className="hover:text-[#FE5007] transition-colors">About Us</Link>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="hidden sm:inline-flex px-4 py-2 text-xs font-bold text-[#0F172A] border border-[#CBD5E1] rounded-xl hover:bg-slate-50 transition-colors">
              Sign In
            </button>
          </Link>
          <a href="#enterprise-quote">
            <button className="px-4 py-2 text-xs font-bold text-white bg-[#FE5007] hover:bg-[#E04604] rounded-xl shadow-sm transition-colors">
              Get Enterprise Demo
            </button>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-white to-[#F8FAFC] border-b border-[#E2E8F0] py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold bg-[#FFF4ED] text-[#FE5007] border border-[#FFD8C7]">
            <Building2 className="w-4 h-4" />
            ENTERPRISE COHORT & WORKSPACE SUITE
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-[#0F172A] tracking-tight leading-[1.1]">
            Upskill Your Entire Engineering Team <br className="hidden md:inline" />
            with <span className="text-[#FE5007]">Verified Proof of Work.</span>
          </h1>

          <p className="text-base md:text-lg text-[#64748B] max-w-3xl mx-auto leading-relaxed">
            Equip your technical organization with role-based masterclasses, private live cohort mentoring, centralized seat management, and tamper-proof skill verifications.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <a href="#enterprise-quote">
              <button className="px-6 py-3.5 bg-[#FE5007] hover:bg-[#E04604] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center gap-2">
                <span>Calculate Team Quote & Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </a>
            <Link href="/courses">
              <button className="px-6 py-3.5 bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] text-sm font-bold rounded-xl transition-all">
                Browse Masterclass Catalog
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Dynamic Tier Calculator */}
      <section id="enterprise-quote" className="max-w-7xl mx-auto px-6 md:px-12 py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A]">
            Interactive Enterprise Team Pricing
          </h2>
          <p className="text-sm text-[#64748B] mt-2">
            Dynamically calculate estimated seat rates and custom cohort allocation based on your technical staff size.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Interactive Calculator Left */}
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Select Your Team Size</h3>
                <p className="text-xs text-[#64748B]">Slide to estimate licensing & private mentor lab slots</p>
              </div>

              <div className="flex items-center gap-2 bg-[#F1F5F9] p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setBillingCycle("annual")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    billingCycle === "annual" ? "bg-white text-[#FE5007] shadow-xs" : "text-[#64748B]"
                  }`}
                >
                  Annual (Save 18%)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("quarterly")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    billingCycle === "quarterly" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#64748B]"
                  }`}
                >
                  Quarterly
                </button>
              </div>
            </div>

            {/* Slider */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-black text-[#FE5007]">{teamSize} Engineers</span>
                <span className="text-xs font-bold text-slate-500">
                  Tier: {teamSize < 25 ? "Growth Team" : teamSize < 100 ? "Scaleup Department" : "Global Enterprise"}
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="250"
                step="5"
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                className="w-full accent-[#FE5007] h-2 bg-slate-200 rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[11px] text-[#94A3B8] font-bold">
                <span>5 Seats</span>
                <span>50 Seats</span>
                <span>100 Seats</span>
                <span>250+ Seats</span>
              </div>
            </div>

            {/* Live Pricing Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#F1F5F9]">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] font-bold">Per Seat / Mo</p>
                <p className="text-2xl font-black text-[#0F172A] mt-1">${perSeatRate}</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">Includes all 46+ courses</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] font-bold">Estimated {billingCycle === "annual" ? "Annual" : "Quarterly"} Total</p>
                <p className="text-2xl font-black text-[#FE5007] mt-1">${estimatedTotal.toLocaleString()}</p>
                <p className="text-[11px] text-slate-500 mt-1">Full team licensing</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B] font-bold">Total Annual Savings</p>
                <p className="text-2xl font-black text-emerald-600 mt-1">${discountSaved.toLocaleString()}</p>
                <p className="text-[11px] text-slate-500 mt-1">Volume + annual discount</p>
              </div>
            </div>

            {/* Included Enterprise Features */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Included in Enterprise Plan:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#334155] font-semibold">
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Full access to all 46 MongoDB production courses</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Centralized Admin Seat & Permission Controls</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Custom Google Drive Folder & Resource sync</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Dedicated Weekly 1-on-1 Mentorship Labs</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Single Sign-On (SAML, Okta, Google Workspace)</span>
                <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#FE5007]" /> Tamper-Proof Cryptographic Skill Certificates</span>
              </div>
            </div>
          </div>

          {/* Demo Booking Form Right */}
          <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
            <h3 className="text-lg font-bold text-[#0F172A]">Request Enterprise Pilot</h3>
            <p className="text-xs text-[#64748B] mt-1">
              Speak with a Geonixa curriculum architect and initiate your team trial.
            </p>

            {submitted ? (
              <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-base font-extrabold text-emerald-900">Request Confirmed!</h4>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Thank you, <strong>{fullName || "Builder"}</strong>. We generated an Enterprise Trial token for <strong>{companyName}</strong> ({teamSize} seats). Our enterprise team will email you within 2 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-bold text-emerald-800 underline mt-2"
                >
                  Submit another team request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Mercer"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#FE5007]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Company Work Email</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@acmecorp.com"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#FE5007]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Acme Corporation"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#FE5007]"
                  />
                </div>

                <div className="p-3 bg-[#FFF4ED] border border-[#FFD8C7] rounded-xl text-[11px] text-[#A63400]">
                  Estimated investment: <strong>${estimatedTotal.toLocaleString()}</strong> for {teamSize} engineers.
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#FE5007] hover:bg-[#E04604] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Enterprise Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
