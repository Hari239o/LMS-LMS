"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { 
  Video, 
  Users, 
  Bookmark, 
  Cpu, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Play, 
  Award,
  Layers,
  ChevronRight,
  Code2,
  TrendingUp,
  Clock
} from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";

// Animated Counter Hook that interpolates numbers on scroll
function AnimatedCounter({ target, suffix = "", duration = 1.8 }: { target: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeProgress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };
    window.requestAnimationFrame(step);
  }, [isInView, target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export default function WelcomePage() {
  const [activeTab, setActiveTab] = useState<number>(0);

  const showcaseTabs = [
    {
      id: "live",
      title: "Interactive Live Classrooms",
      subtitle: "High-definition video lectures with direct mentor Q&A and instant code checkpoints.",
      tag: "Live Mentorship",
      icon: Video,
      stats: "24/7 Global Cohorts",
      badgeColor: "bg-orange-50 text-[#FF5500] border-orange-200",
      content: {
        headline: "Engage in Real-Time Masterclasses",
        description: "Join live scheduled rooms led by experienced tech leaders. Ask questions, inspect active code walkthroughs, and receive instant feedback.",
        highlights: [
          "Zero-latency WebRTC live stream with synchronized screen sharing",
          "Automated attendance tracking integrated with student portal",
          "One-click Google Drive folders and lecture notes distribution"
        ],
        previewImage: "/images/digital_helix.jpg",
        pill: "Streaming Active"
      }
    },
    {
      id: "mentors",
      title: "1-on-1 Mentor Code Reviews",
      subtitle: "Personalized weekly syncs, pull request evaluations, and targeted skill growth.",
      tag: "Direct Guidance",
      icon: Users,
      stats: "150+ Lead Mentors",
      badgeColor: "bg-blue-50 text-blue-600 border-blue-200",
      content: {
        headline: "Hands-on Code Reviews from Practitioners",
        description: "Your code is rigorously evaluated by top software architects. Get detailed inline comments, architectural recommendations, and refactoring tips.",
        highlights: [
          "Automated test runner verification before human code inspection",
          "Personalized monthly mentor reports and progress evaluations",
          "Dedicated student query resolution with priority response tickets"
        ],
        previewImage: "/images/course_machine_learning.png",
        pill: "Mentor Online"
      }
    },
    {
      id: "certs",
      title: "Cryptographic Verified Credentials",
      subtitle: "Industry-standard certificates backed by authentic portal IDs and project validation.",
      tag: "Credentialing",
      icon: Bookmark,
      stats: "100% Verifiable",
      badgeColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      content: {
        headline: "Verifiable Certifications for Your Career",
        description: "Every course completion is awarded a cryptographic certificate with a unique Student ID Number and verification link for employers and LinkedIn.",
        highlights: [
          "Auto-generated PDF certificates with verifiable unique ID numbers",
          "Embeddable credentials on LinkedIn, GitHub, and resumes",
          "Permanent MongoDB verification ledger for institutional validation"
        ],
        previewImage: "/images/course_system_design.png",
        pill: "Verified ID"
      }
    },
    {
      id: "pathways",
      title: "Adaptive Neural Pathways",
      subtitle: "Custom-tailored curriculums that dynamically align with your background and goals.",
      tag: "Smart Learning",
      icon: Cpu,
      stats: "Dynamic Tracks",
      badgeColor: "bg-purple-50 text-purple-600 border-purple-200",
      content: {
        headline: "Curriculums That Evolve With You",
        description: "From beginner fundamentals to advanced production architecture, curricula automatically recommend modules and adjust pacing.",
        highlights: [
          "Real-time watch time tracking and learning hour streaks",
          "Subfolder batch allocations isolated by mentor expertise",
          "Gamified milestone badges and weekend rewards"
        ],
        previewImage: "/images/course_react.png",
        pill: "Adaptive AI"
      }
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-['Outfit',sans-serif] selection:bg-[#FF5500]/20 selection:text-[#FF5500] overflow-x-clip">
      {/* Fixed Responsive Navbar */}
      <PublicNavbar />

      {/* =========================================================================
          SECTION 1: HERO SECTION WITH STAGGERED FADE-UP & FLOATING MICRO-INTERACTIONS
          (Razorpay Signature: Scroll-Triggered Entrance Animation)
         ========================================================================= */}
      <section className="relative pt-4 sm:pt-10 md:pt-14 pb-14 sm:pb-24 px-4 sm:px-8 md:px-14 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column Text (Staggered Motion Reveal) */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-start space-y-6 sm:space-y-7"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Pill Badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200/90 text-[#FF5500] text-xs font-bold tracking-wide shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>GEONIXA ACADEMY 2.0 · NEXT-GEN LMS</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-3xl sm:text-5xl md:text-6xl font-black text-[#0F172A] leading-[1.12] tracking-tight break-words max-w-full"
            >
              Learn Without Limits. <br className="hidden sm:inline" />
              Build with <span className="text-[#FF5500] underline decoration-[#FF5500]/30 underline-offset-8">Practitioners</span>.
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl"
            >
              Master production software engineering, AI architecture, and full-stack systems. Experience real-time live masterclasses, personalized mentor code reviews, and verified certifications.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto pt-2"
            >
              <Link href="/signup" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-7 py-4 text-base font-extrabold text-white bg-[#FF5500] hover:bg-[#E04604] rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 cursor-pointer">
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-7 py-4 text-base font-bold text-[#0F172A] bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-2xl shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer">
                  <span>Sign In to Portal</span>
                </button>
              </Link>
            </motion.div>

            {/* Trust Indicator */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-2 text-xs text-[#64748B] font-medium"
            >
              <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Admin-Verified Access</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                <ShieldCheck className="w-4 h-4 text-[#FF5500]" />
                <span>Zero Setup Required</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column Interactive Showcase Card with Floating Badges */}
          <motion.div 
            className="lg:col-span-5 relative"
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Ambient Behind Glow */}
            <div className="absolute -inset-4 bg-gradient-to-r from-orange-400/20 to-amber-300/20 rounded-[36px] blur-2xl opacity-60" />

            {/* Main Interactive Screen Mockup */}
            <div className="relative rounded-[28px] overflow-hidden shadow-2xl border-2 border-slate-200/90 bg-white">
              <div className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden group">
                <Image 
                  src="/images/digital_helix.jpg" 
                  alt="Geonixa Digital Classroom" 
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                
                {/* Live Floating Pill inside video */}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white text-xs font-bold shadow-lg">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Interactive Cohort Live</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-xs font-semibold text-orange-300 uppercase tracking-wider">Advanced Track</p>
                  <p className="text-base font-black truncate">Full-Stack Cloud Architecture &amp; System Design</p>
                </div>
              </div>
            </div>

            {/* Razorpay-Style Floating Micro-Interaction Badge #1 (Top Right) */}
            <motion.div 
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 sm:-top-6 right-2 sm:-right-6 bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3.5 shadow-xl flex items-center gap-2.5 sm:gap-3 z-20 backdrop-blur-md max-w-[200px] sm:max-w-none"
            >
              <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                <Award className="w-4 sm:w-5 h-4 sm:h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-[#0F172A]">99.8% Pass Rate</p>
                <p className="text-[10px] text-[#64748B] font-medium truncate">Verified certification</p>
              </div>
            </motion.div>

            {/* Razorpay-Style Floating Micro-Interaction Badge #2 (Bottom Left) */}
            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 sm:-bottom-6 left-2 sm:-left-6 bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3.5 shadow-xl flex items-center gap-2.5 sm:gap-3 z-20 backdrop-blur-md max-w-[200px] sm:max-w-none"
            >
              <div className="w-9 sm:w-10 h-9 sm:h-10 rounded-xl bg-orange-50 text-[#FF5500] flex items-center justify-center shrink-0 shadow-2xs">
                <Code2 className="w-4 sm:w-5 h-4 sm:h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-[#0F172A]">Real-World Repos</p>
                <p className="text-[10px] text-[#64748B] font-medium truncate">Production code &amp; tests</p>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DYNAMIC COUNT-UP METRICS (Scroll-Triggered Number Interpolation)
         ========================================================================= */}
      <section className="py-12 border-y border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] mb-1">
                <AnimatedCounter target={50000} suffix="+" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#FF5500] uppercase tracking-wider">Active Students</span>
              <p className="text-xs text-[#64748B] mt-1">Learning across all cohorts globally</p>
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] mb-1">
                <AnimatedCounter target={150} suffix="+" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#FF5500] uppercase tracking-wider">Industry Mentors</span>
              <p className="text-xs text-[#64748B] mt-1">Lead engineers &amp; architects</p>
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] mb-1">
                <AnimatedCounter target={99} suffix=".8%" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#FF5500] uppercase tracking-wider">Satisfaction Score</span>
              <p className="text-xs text-[#64748B] mt-1">Direct feedback from graduates</p>
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] mb-1">
                <AnimatedCounter target={24} suffix="/7" />
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#FF5500] uppercase tracking-wider">Portal Availability</span>
              <p className="text-xs text-[#64748B] mt-1">High-availability MongoDB infrastructure</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: RAZORPAY SIGNATURE PINNED SHOWCASE (Sticky Scroll Pinning & Tab Switcher)
         ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-8 md:px-14 max-w-7xl mx-auto w-full">
        {/* Section Heading */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14 sm:mb-18"
        >
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5500] block mb-2.5">
            THE ACADEMIC ARCHITECTURE
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight leading-tight">
            Designed for Real-World Competence
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] mt-3 leading-relaxed">
            Explore how each component of the Geonixa learning engine powers your transformation from student to industry professional.
          </p>
        </motion.div>

        {/* Pinned Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Nav Tabs (Sticks on desktop like Razorpay) */}
          <div className="lg:col-span-5 flex flex-col gap-3 lg:sticky lg:top-28">
            {showcaseTabs.map((tab, idx) => {
              const Icon = tab.icon;
              const isActive = activeTab === idx;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(idx)}
                  className={`p-5 rounded-2xl text-left transition-all duration-300 relative border flex items-start gap-4 cursor-pointer ${
                    isActive 
                      ? "bg-white border-[#FF5500]/60 shadow-lg -translate-x-1" 
                      : "bg-white/70 hover:bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs"
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    isActive ? "bg-[#FF5500] text-white" : "bg-slate-100 text-[#64748B]"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className={`text-base font-extrabold truncate ${isActive ? "text-[#0F172A]" : "text-[#334155]"}`}>
                        {tab.title}
                      </p>
                      {isActive && (
                        <span className="w-2 h-2 rounded-full bg-[#FF5500] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                      {tab.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Dynamic Preview Card with Crossfade Animation */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white border-2 border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xl overflow-hidden"
              >
                {/* Badge & Pill */}
                <div className="flex items-center justify-between mb-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${showcaseTabs[activeTab].badgeColor}`}>
                    {showcaseTabs[activeTab].tag}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    {showcaseTabs[activeTab].stats}
                  </span>
                </div>

                {/* Content Headline & Description */}
                <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight mb-3">
                  {showcaseTabs[activeTab].content.headline}
                </h3>
                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed mb-6">
                  {showcaseTabs[activeTab].content.description}
                </p>

                {/* Checklist of Real-World Features */}
                <div className="space-y-3 mb-8">
                  {showcaseTabs[activeTab].content.highlights.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-[#334155] leading-relaxed">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Preview Image with Floating Status */}
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-900">
                  <Image 
                    src={showcaseTabs[activeTab].content.previewImage} 
                    alt={showcaseTabs[activeTab].title} 
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-bold border border-white/20">
                    {showcaseTabs[activeTab].content.pill}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </section>

      {/* =========================================================================
          SECTION 4: SCROLL-TRIGGERED BENTO FEATURE GRID (Staggered Fade-Up Cascade)
         ========================================================================= */}
      <section className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 md:px-14">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5500] block mb-2">
              WHY BUILDERS CHOOSE GEONIXA
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#0F172A] tracking-tight">
              Curated for Maximum Engineering Velocity
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            
            {/* Feature Card 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border-2 border-slate-200/90 rounded-3xl bg-white group hover:-translate-y-2 hover:border-[#FF5500]/40 flex flex-col justify-between"
            >
              <div>
                <div className="h-14 w-14 bg-orange-50 text-[#FF5500] rounded-2xl flex items-center justify-center mb-6 shadow-2xs group-hover:scale-110 transition-transform">
                  <Video className="h-7 w-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-2 text-[#0F172A]">Live Classes</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">
                  Interactive global cohorts led directly by active industry engineers with live whiteboard diagrams.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center text-xs font-bold text-[#FF5500] group-hover:translate-x-1 transition-transform">
                <span>Explore Live Tracks</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </motion.div>

            {/* Feature Card 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border-2 border-slate-200/90 rounded-3xl bg-white group hover:-translate-y-2 hover:border-[#FF5500]/40 flex flex-col justify-between"
            >
              <div>
                <div className="h-14 w-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xs group-hover:scale-110 transition-transform">
                  <Users className="h-7 w-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-2 text-[#0F172A]">Expert Mentors</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">
                  1-on-1 weekly syncs for personalized curriculum guidance, career mentoring, and code walkthroughs.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center text-xs font-bold text-[#FF5500] group-hover:translate-x-1 transition-transform">
                <span>Meet Faculty</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </motion.div>

            {/* Feature Card 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border-2 border-slate-200/90 rounded-3xl bg-white group hover:-translate-y-2 hover:border-[#FF5500]/40 flex flex-col justify-between"
            >
              <div>
                <div className="h-14 w-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xs group-hover:scale-110 transition-transform">
                  <Bookmark className="h-7 w-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-2 text-[#0F172A]">Verified Certifications</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">
                  Industry-recognized credentials upon completing rigorous Capstone project requirements.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center text-xs font-bold text-[#FF5500] group-hover:translate-x-1 transition-transform">
                <span>View Sample Credential</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </motion.div>

            {/* Feature Card 4 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="p-6 sm:p-8 hover:shadow-2xl transition-all duration-300 border-2 border-slate-200/90 rounded-3xl bg-white group hover:-translate-y-2 hover:border-[#FF5500]/40 flex flex-col justify-between"
            >
              <div>
                <div className="h-14 w-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-2xs group-hover:scale-110 transition-transform">
                  <Cpu className="h-7 w-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black mb-2 text-[#0F172A]">Adaptive Pathways</h3>
                <p className="text-[#64748B] text-sm leading-relaxed">
                  Personalized curricula calibrated dynamically to your goals, learning pace, and skill progression.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center text-xs font-bold text-[#FF5500] group-hover:translate-x-1 transition-transform">
                <span>Learn About Engine</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: BOTTOM CALL TO ACTION WITH GLOW
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-8 md:px-14 max-w-7xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-8 sm:p-14 text-white overflow-hidden shadow-2xl text-center"
        >
          {/* Ambient Glows */}
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#FF5500]/30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="px-3.5 py-1.5 rounded-full bg-white/10 text-orange-300 text-xs font-bold uppercase tracking-wider border border-white/10 inline-block">
              READY TO ACCELERATE?
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
              Start Learning with Geonixa Academy Today
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
              Join thousands of engineers mastering modern skills. Create your student account and get assigned to your cohort by an administrator.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-4">
              <Link href="/signup" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-8 py-4 text-base font-extrabold text-[#0F172A] bg-white hover:bg-slate-100 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer">
                  Register Student Account
                </button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white bg-transparent border-2 border-white/30 hover:border-white rounded-2xl transition-all cursor-pointer">
                  Sign In to Portal
                </button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Global Footer */}
      <footer className="py-8 border-t border-slate-200 text-center text-xs text-[#94A3B8]">
        <p>© {new Date().getFullYear()} Geonixa Academy · Next-Generation Learning Engine · All rights reserved.</p>
      </footer>
    </div>
  );
}
