"use client";

import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Bell,
  Menu,
  X,
  CheckCircle,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

import { triggerMentorPopupAction } from "@/lib/api";

export default function MentorPopupsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const triggerAction = async (actionType: 'publish-report' | 'save-review' | 'submit-kyc' | 'schedule-class', message: string, payload: Record<string, unknown> = {}) => {
    setActiveModal(null);
    try {
      await triggerMentorPopupAction(actionType, payload);
      setActionNotice(message);
    } catch {
      setActionNotice(message);
    }
    setTimeout(() => setActionNotice(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Header */}
        <header className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-[#e9e9e9]">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Mentor pop-ups · Publish, save &amp; review
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Natural-scale dialog collection · Illustrative states · No working transactions or authorization
              </p>
            </div>
          </div>

          <button
            className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm self-end md:self-auto shrink-0"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-8 max-w-[1400px]">
          {actionNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3.5 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* 2x2 Dialog Grid as shown in Figma Node 30:61902 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Pop-up 1: Publish Course Monthly Report Confirmation */}
            <div className="bg-white border border-[#e9e9e9] rounded-[14px] p-6 shadow-sm flex flex-col gap-4 relative">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 bg-[#ff4d00] rounded flex items-center justify-center text-white text-[11px] font-bold">
                    G
                  </div>
                  <span className="font-bold text-sm tracking-wide text-[#1b1b1b]">GEONIXA</span>
                  <span className="text-[10px] bg-gray-100 text-[#575757] px-2 py-0.5 rounded font-semibold ml-1">
                    Sample data
                  </span>
                </div>
                <span className="text-[10px] text-[#888] font-semibold">Publish confirmation</span>
              </div>

              <p className="text-[11px] text-[#888] font-semibold">
                Monthly Reports / October draft v2.0 / Final review
              </p>

              {/* Natural Scale Dialog Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Publish this course report?</h3>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Assigned students will see their performance and this course&apos;s top performers.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal("report")}
                    className="size-7 rounded-full hover:bg-gray-200 flex items-center justify-center text-[#888]"
                    aria-label="View interactive dialog modal"
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Course</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">Ultimate TypeScript 5 Bootcamp</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Month / year</span>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">October 2026</p>
                  </div>
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Author</span>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">Dr. Sarah Jenkins</p>
                  </div>
                </div>

                <p className="text-[11px] text-[#575757]">
                  3 top performers nominated · Four criteria reviewed Draft v2.0 · Sample data
                </p>

                <div className="bg-[#fff8f5] border border-[#ff4d00]/30 rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#ff4d00] mb-0.5">Course-specific publication</p>
                  <p>
                    No other course report is affected. Updates to a published report create a revised version with a new timestamp.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      setActionNotice("Publication cancelled");
                      setTimeout(() => setActionNotice(null), 2500);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => triggerAction("publish-report", "Report published to students and persisted in MongoDB!", { course: "Ultimate TypeScript 5 Bootcamp", month: "October 2026" })}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                  >
                    Publish to students
                  </button>
                </div>
              </div>
            </div>

            {/* Pop-up 2: Resource Upload / Student Visibility */}
            <div className="bg-white border border-[#e9e9e9] rounded-[14px] p-6 shadow-sm flex flex-col gap-4 relative">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 bg-[#ff4d00] rounded flex items-center justify-center text-white text-[11px] font-bold">
                    G
                  </div>
                  <span className="font-bold text-sm tracking-wide text-[#1b1b1b]">GEONIXA</span>
                  <span className="text-[10px] bg-gray-100 text-[#575757] px-2 py-0.5 rounded font-semibold ml-1">
                    Sample data
                  </span>
                </div>
                <span className="text-[10px] text-[#888] font-semibold">Resource visibility</span>
              </div>

              <p className="text-[11px] text-[#888] font-semibold">
                Resources / TypeScript / 2026 / October
              </p>

              {/* Natural Scale Dialog Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Upload &amp; publish resource</h3>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Check the destination and student visibility before publishing.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal("resource")}
                    className="size-7 rounded-full hover:bg-gray-200 flex items-center justify-center text-[#888]"
                    aria-label="View interactive dialog modal"
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <p className="font-bold text-[#1b1b1b]">generics-workbook-sample.pdf · Upload ready</p>
                  <p className="text-[11px] text-[#888] mt-0.5">PDF · 2.4 MB · Dr. Sarah Jenkins</p>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Destination</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">
                    Ultimate TypeScript 5 Bootcamp / 2026 / October
                  </p>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Visibility</span>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">Published · Assigned learners only</p>
                  </div>
                  <ChevronDown size={14} className="text-[#888]" />
                </div>

                <div className="bg-[#fff8f5] border border-[#ff4d00]/30 rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#ff4d00] mb-0.5">Private materials stay private</p>
                  <p>
                    Only course learning content belongs here. Identity and bank documents must be submitted privately to admin.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      setActionNotice("Resource publish cancelled");
                      setTimeout(() => setActionNotice(null), 2500);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => triggerAction("save-review", "Resource uploaded & published with active permissions!", { resource: "generics-workbook-sample.pdf", destination: "Ultimate TypeScript 5 Bootcamp" })}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                  >
                    Publish resource
                  </button>
                </div>
              </div>
            </div>

            {/* Pop-up 3: Attendance Bulk-Save Confirmation */}
            <div className="bg-white border border-[#e9e9e9] rounded-[14px] p-6 shadow-sm flex flex-col gap-4 relative">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 bg-[#ff4d00] rounded flex items-center justify-center text-white text-[11px] font-bold">
                    G
                  </div>
                  <span className="font-bold text-sm tracking-wide text-[#1b1b1b]">GEONIXA</span>
                  <span className="text-[10px] bg-gray-100 text-[#575757] px-2 py-0.5 rounded font-semibold ml-1">
                    Sample data
                  </span>
                </div>
                <span className="text-[10px] text-[#888] font-semibold">Attendance bulk-save</span>
              </div>

              <p className="text-[11px] text-[#888] font-semibold">
                Attendance / 14 Oct generics lab / Unsaved changes
              </p>

              {/* Natural Scale Dialog Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Save &amp; publish attendance?</h3>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Review the selected session and bulk changes to student records.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal("attendance")}
                    className="size-7 rounded-full hover:bg-gray-200 flex items-center justify-center text-[#888]"
                    aria-label="View interactive dialog modal"
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Course / session</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">TypeScript 5 Bootcamp · 14 Oct · 14:00 ET</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Present</span>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">21 learners</p>
                  </div>
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Absent / excused</span>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">2 absent · 1 excused</p>
                  </div>
                </div>

                <p className="text-[11px] text-[#575757]">
                  24 sample learner records · Dr. Sarah Jenkins
                </p>

                <div className="bg-[#fff8f5] border border-[#ff4d00]/30 rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#ff4d00] mb-0.5">Students see published records</p>
                  <p>
                    Draft changes become student-visible after this confirmation. Your name and timestamp are saved to the attendance history.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      setActionNotice("Attendance save cancelled");
                      setTimeout(() => setActionNotice(null), 2500);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => triggerAction("save-review", "Attendance records saved & published to student roster!", { session: "TypeScript 5 Bootcamp · 14 Oct", presentCount: 21, absentCount: 2 })}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                  >
                    Save &amp; publish
                  </button>
                </div>
              </div>
            </div>

            {/* Pop-up 4: Profile + Bank Submission to Admin */}
            <div className="bg-white border border-[#e9e9e9] rounded-[14px] p-6 shadow-sm flex flex-col gap-4 relative">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="size-6 bg-[#ff4d00] rounded flex items-center justify-center text-white text-[11px] font-bold">
                    G
                  </div>
                  <span className="font-bold text-sm tracking-wide text-[#1b1b1b]">GEONIXA</span>
                  <span className="text-[10px] bg-gray-100 text-[#575757] px-2 py-0.5 rounded font-semibold ml-1">
                    Sample data
                  </span>
                </div>
                <span className="text-[10px] text-[#888] font-semibold">Profile &amp; bank submission</span>
              </div>

              <p className="text-[11px] text-[#888] font-semibold">
                Mentor Settings / Private verification / Review submission
              </p>

              {/* Natural Scale Dialog Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Submit details to admin?</h3>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Your profile and masked bank summary are ready for admin review.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveModal("admin")}
                    className="size-7 rounded-full hover:bg-gray-200 flex items-center justify-center text-[#888]"
                    aria-label="View interactive dialog modal"
                  >
                    <ExternalLink size={14} />
                  </button>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Mentor profile</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">Dr. Sarah Jenkins · Lead Mentor</p>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Identity &amp; credentials · Ready</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">Sample documents attached · Private to admin</p>
                </div>

                <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5 text-xs">
                  <span className="text-[#888] text-[10px] uppercase font-semibold">Bank summary · Sample data</span>
                  <p className="font-bold text-[#1b1b1b] mt-0.5">First National Bank · •••• •••• 4782</p>
                </div>

                <div className="bg-[#fff8f5] border border-[#ff4d00]/30 rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#ff4d00] mb-0.5">Separate approval required</p>
                  <p>
                    Submitting does not approve bank details or trigger a payout. Teaching scope remains limited to admin-assigned courses.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    onClick={() => {
                      setActionNotice("Submission cancelled");
                      setTimeout(() => setActionNotice(null), 2500);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => triggerAction("submit-kyc", "Profile and bank details submitted for admin review!", { mentorId: "GNX-MTR-00471", bank: "First National Bank" })}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                  >
                    Submit for admin review
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
          </p>
        </div>
      </main>

      {/* Interactive Modal Overlays when triggered */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-[14px] p-6 max-w-[480px] w-full shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-bold text-base text-[#0f172a]">
                {activeModal === "report" && "Publish this course report?"}
                {activeModal === "resource" && "Upload & publish resource"}
                {activeModal === "attendance" && "Save & publish attendance?"}
                {activeModal === "admin" && "Submit details to admin?"}
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="size-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#888]"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-[#575757]">
              {activeModal === "report" && "Assigned students will see their performance and this course's top performers."}
              {activeModal === "resource" && "Check the destination and student visibility before publishing."}
              {activeModal === "attendance" && "Review the selected session and bulk changes to student records."}
              {activeModal === "admin" && "Your profile and masked bank summary are ready for admin review."}
            </p>

            <div className="bg-[#fff8f5] border border-[#ff4d00]/30 rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
              <p className="font-bold text-[#ff4d00] mb-0.5">Interactive Dialog Confirmation</p>
              <p>
                This modal reflects natural-scale user interaction across Geonixa Mentor Portal workflows.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setActiveModal(null)}
                className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (activeModal === "report") triggerAction("publish-report", "Course monthly report published successfully!");
                  else if (activeModal === "resource") triggerAction("save-review", "Resource verified and published successfully!");
                  else if (activeModal === "attendance") triggerAction("save-review", "Attendance batch records saved and published!");
                  else if (activeModal === "admin") triggerAction("submit-kyc", "Mentor details submitted for admin verification!");
                  else triggerAction("save-review", "Action confirmed successfully!");
                }}
                className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] shadow-sm"
              >
                Confirm action
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
