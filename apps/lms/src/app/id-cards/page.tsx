"use client";
import React, { useState } from "react";
import AdminIdFront from "@/components/id-cards/AdminIdFront";
import AdminIdBack from "@/components/id-cards/AdminIdBack";
import MentorIdFront from "@/components/id-cards/MentorIdFront";
import MentorIdBack from "@/components/id-cards/MentorIdBack";
import StudentIdFront from "@/components/id-cards/StudentIdFront";
import StudentIdBack from "@/components/id-cards/StudentIdBack";
import { RotateCw, Printer, UserCheck, Shield, BookOpen, Layers, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";

type RoleFilter = "ALL" | "STUDENT" | "MENTOR" | "ADMIN";
type ViewMode = "INTERACTIVE" | "FRONT_ONLY" | "BACK_ONLY" | "WORKFLOW";

export default function IdCardsGallery() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("INTERACTIVE");
  const [adminFlipped, setAdminFlipped] = useState(false);
  const [mentorFlipped, setMentorFlipped] = useState(false);
  const [studentFlipped, setStudentFlipped] = useState(false);
  
  // Real user state from local auth (lazy initializer avoids setState in effect)
  const [currentUser] = useState<{ name?: string; role?: string; email?: string } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [useLiveProfile, setUseLiveProfile] = useState(false);

  const flipAll = () => {
    const nextState = !(adminFlipped && mentorFlipped && studentFlipped);
    setAdminFlipped(nextState);
    setMentorFlipped(nextState);
    setStudentFlipped(nextState);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 font-outfit text-slate-900 pb-24 print:bg-white print:p-0 overflow-x-hidden">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#544480] to-[#7f63b8] flex items-center justify-center text-white font-bold text-lg shadow-md">
              GX
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                GEONIXA Identifications & System Workflow
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Figma Page 07 — Profile Cards & Operational Workflow Specifications
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={flipAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Flip All Cards
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#544480] hover:bg-[#433568] text-white shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* View Mode & Filter Tabs */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-2 pb-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1">View Mode:</span>
            {(["INTERACTIVE", "FRONT_ONLY", "BACK_ONLY", "WORKFLOW"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  viewMode === mode
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {mode === "INTERACTIVE" && "3D Interactive Flip"}
                {mode === "FRONT_ONLY" && "Front Faces (3)"}
                {mode === "BACK_ONLY" && "Back Records (3)"}
                {mode === "WORKFLOW" && "System Architecture Map"}
              </button>
            ))}
          </div>

          {viewMode !== "WORKFLOW" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400 mr-1">Role Filter:</span>
              {(["ALL", "STUDENT", "MENTOR", "ADMIN"] as RoleFilter[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                    roleFilter === role
                      ? "bg-violet-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {role}
                </button>
              ))}

              {currentUser && (
                <label className="ml-3 flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useLiveProfile}
                    onChange={(e) => setUseLiveProfile(e.target.checked)}
                    className="rounded text-violet-600 focus:ring-violet-500"
                  />
                  <span>Live Account ({currentUser.role || "User"})</span>
                </label>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-2 sm:px-6 pt-8 overflow-hidden">
        {viewMode !== "WORKFLOW" ? (
          <div>
            <div className="mb-8 px-2 sm:px-0 print:hidden">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Role Identity Credentials
              </h2>
              <p className="text-slate-600 text-sm mt-1 max-w-3xl">
                Exact Figma design representations from node <code className="text-violet-700 font-mono text-xs bg-violet-50 px-1 py-0.5 rounded">07 — Profile Cards &amp; Workflow</code>. Click any card to flip between Front Identification Face and Back Teaching/Learning Scope Record.
              </p>
            </div>

            {/* Grid of Cards - Responsive 1 col on mobile, 2 cols on tablet/laptop, 3 cols on xl desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 justify-items-center">
              
              {/* ADMIN ID CARD */}
              {(roleFilter === "ALL" || roleFilter === "ADMIN") && (
                <div className="flex flex-col items-center max-w-full">
                  <div className="flex items-center justify-between w-full max-w-[360px] mb-3 px-1 print:hidden">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A4B3A]">
                      <Shield className="w-4 h-4" />
                      <span>ADMINISTRATOR</span>
                    </div>
                    <button
                      onClick={() => setAdminFlipped(!adminFlipped)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-2xs"
                    >
                      <RotateCw className="w-3 h-3" />
                      {adminFlipped ? "Show Front" : "Show Back"}
                    </button>
                  </div>

                  {/* Card Container with mobile fit scaling */}
                  <div
                    onClick={() => viewMode === "INTERACTIVE" && setAdminFlipped(!adminFlipped)}
                    className={`cursor-pointer transition-transform duration-300 hover:scale-[1.02] transform scale-[0.78] xs:scale-[0.88] sm:scale-100 origin-top mb-[-120px] xs:mb-[-60px] sm:mb-0 ${
                      viewMode === "INTERACTIVE" ? "hover:shadow-2xl" : ""
                    }`}
                  >
                    {viewMode === "FRONT_ONLY" || (viewMode === "INTERACTIVE" && !adminFlipped) ? (
                      <AdminIdFront />
                    ) : (
                      <AdminIdBack
                        name={useLiveProfile && currentUser?.name ? currentUser.name : "Alexander Mercer"}
                        idNumber={useLiveProfile && currentUser?.email ? "GNX-ADM-" + currentUser.email.substring(0, 4).toUpperCase() : "GNX-ADM-S001"}
                      />
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-3 text-center print:hidden">
                    Figma nodes <span className="font-mono text-slate-500">64:2187</span> (Front) &amp; <span className="font-mono text-slate-500">64:2233</span> (Back)
                  </p>
                </div>
              )}

              {/* MENTOR ID CARD */}
              {(roleFilter === "ALL" || roleFilter === "MENTOR") && (
                <div className="flex flex-col items-center max-w-full">
                  <div className="flex items-center justify-between w-full max-w-[360px] mb-3 px-1 print:hidden">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#28533E]">
                      <UserCheck className="w-4 h-4" />
                      <span>FACULTY / MENTOR</span>
                    </div>
                    <button
                      onClick={() => setMentorFlipped(!mentorFlipped)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-2xs"
                    >
                      <RotateCw className="w-3 h-3" />
                      {mentorFlipped ? "Show Front" : "Show Back"}
                    </button>
                  </div>

                  {/* Card Container with mobile fit scaling */}
                  <div
                    onClick={() => viewMode === "INTERACTIVE" && setMentorFlipped(!mentorFlipped)}
                    className={`cursor-pointer transition-transform duration-300 hover:scale-[1.02] transform scale-[0.78] xs:scale-[0.88] sm:scale-100 origin-top mb-[-120px] xs:mb-[-60px] sm:mb-0 ${
                      viewMode === "INTERACTIVE" ? "hover:shadow-2xl" : ""
                    }`}
                  >
                    {viewMode === "FRONT_ONLY" || (viewMode === "INTERACTIVE" && !mentorFlipped) ? (
                      <MentorIdFront />
                    ) : (
                      <MentorIdBack
                        name={useLiveProfile && currentUser?.name ? currentUser.name : "Dr. Sarah Jenkins"}
                        idNumber={useLiveProfile && (currentUser as { mentorIdNumber?: string })?.mentorIdNumber ? (currentUser as { mentorIdNumber?: string }).mentorIdNumber! : "GNX-MN-001"}
                      />
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-3 text-center print:hidden">
                    Figma nodes <span className="font-mono text-slate-500">64:2144</span> (Front) &amp; <span className="font-mono text-slate-500">64:2161</span> (Back)
                  </p>
                </div>
              )}

              {/* STUDENT ID CARD */}
              {(roleFilter === "ALL" || roleFilter === "STUDENT") && (
                <div className="flex flex-col items-center max-w-full">
                  <div className="flex items-center justify-between w-full max-w-[360px] mb-3 px-1 print:hidden">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#544480]">
                      <BookOpen className="w-4 h-4" />
                      <span>STUDENT SCHOLAR</span>
                    </div>
                    <button
                      onClick={() => setStudentFlipped(!studentFlipped)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-2xs"
                    >
                      <RotateCw className="w-3 h-3" />
                      {studentFlipped ? "Show Front" : "Show Back"}
                    </button>
                  </div>

                  {/* Card Container with mobile fit scaling */}
                  <div
                    onClick={() => viewMode === "INTERACTIVE" && setStudentFlipped(!studentFlipped)}
                    className={`cursor-pointer transition-transform duration-300 hover:scale-[1.02] transform scale-[0.78] xs:scale-[0.88] sm:scale-100 origin-top mb-[-120px] xs:mb-[-60px] sm:mb-0 ${
                      viewMode === "INTERACTIVE" ? "hover:shadow-2xl" : ""
                    }`}
                  >
                    {viewMode === "FRONT_ONLY" || (viewMode === "INTERACTIVE" && !studentFlipped) ? (
                      <StudentIdFront />
                    ) : (
                      <StudentIdBack
                        name={useLiveProfile && currentUser?.name ? currentUser.name : "Alex Carter"}
                        idNumber={useLiveProfile && (currentUser as { studentIdNumber?: string })?.studentIdNumber ? (currentUser as { studentIdNumber?: string }).studentIdNumber! : "GNX-ST-0001"}
                      />
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-3 text-center print:hidden">
                    Figma nodes <span className="font-mono text-slate-500">64:2057</span> (Front) &amp; <span className="font-mono text-slate-500">64:2094</span> (Back)
                  </p>
                </div>
              )}

            </div>
          </div>
        ) : (
          /* SYSTEM WORKFLOW & ARCHITECTURE BLUEPRINT (Figma 43:5647) */
          <div className="space-y-12">
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-8 text-white shadow-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-xs font-semibold mb-4 border border-violet-500/30">
                <Layers className="w-3.5 h-3.5" />
                Figma Frame 43:5647 — Complete Operational Blueprint
              </div>
              <h2 className="text-3xl font-black tracking-tight">
                GEONIXA Complete Operational Workflow
              </h2>
              <p className="text-slate-300 text-base mt-2 max-w-3xl leading-relaxed">
                The comprehensive architectural lifecycle mapping every user role, backend API contract, Google Drive synchronization flow, and assessment state across the 6 core operational modules.
              </p>
            </div>

            {/* 6 Lifecycle Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Module A */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-sm mb-4">
                  A
                </div>
                <h3 className="text-lg font-bold text-slate-900">Access &amp; Onboarding</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:5716</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Accounts &amp; Permissions lifecycle: Student open registration, cryptographically signed mentor invitation code validation, and role-gated admin provisioning.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/login" className="text-xs text-violet-600 hover:underline inline-flex items-center gap-1">
                    View Auth <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Module B */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm mb-4">
                  B
                </div>
                <h3 className="text-lg font-bold text-slate-900">Course &amp; Media Operations</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:5913</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Screen recording via Loom engine, curriculum building, Google Drive course folder binding, automated metadata indexer and storage reconciler.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/record" className="text-xs text-emerald-600 hover:underline inline-flex items-center gap-1">
                    Record Studio <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Module C */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm mb-4">
                  C
                </div>
                <h3 className="text-lg font-bold text-slate-900">Enrollment &amp; Content Delivery</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:6084</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Student course exploration, cohort enrollment, lesson playback, chapter navigation, personal notes and video commentary.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/student/courses" className="text-xs text-sky-600 hover:underline inline-flex items-center gap-1">
                    Course Hub <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Module D */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm mb-4">
                  D
                </div>
                <h3 className="text-lg font-bold text-slate-900">Learning &amp; Assessment</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:6285</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Scheduled live class streaming, assignment submission &amp; mentor grading rubric, timed exams, capstone projects and completion certificates.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/mentor/assignments" className="text-xs text-amber-600 hover:underline inline-flex items-center gap-1">
                    Grading Portal <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Module E */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm mb-4">
                  E
                </div>
                <h3 className="text-lg font-bold text-slate-900">Reporting &amp; Support</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:6475</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Automated monthly performance progress reports, live class attendance registers, student doubt ticketing and administrator helpdesk queues.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/admin/support" className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1">
                    Support Queue <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Module F */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-sm mb-4">
                  F
                </div>
                <h3 className="text-lg font-bold text-slate-900">Finance &amp; Account Lifecycle</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono">Figma node 43:6675</p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Financial ledger, mentor royalty splits, payout disbursement processing, platform revenue metrics and account status management.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Implemented
                  </span>
                  <Link href="/admin/finance" className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1">
                    Finance Ledger <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
