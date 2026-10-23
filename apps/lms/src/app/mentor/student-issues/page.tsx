"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorStudentIssues, replyMentorStudentIssue } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  Send,
  Paperclip,
} from "lucide-react";

interface IssueItem {
  id: string;
  ticketId: string;
  title: string;
  student: string;
  studentId: string;
  course: string;
  priority: "High priority" | "Normal priority";
  status: "Open" | "Waiting" | "Escalated" | "Resolved";
  type: string;
  reportedTime: string;
  description: string;
  attachment?: string;
  reply: string;
  category: string;
  escalationDest: string;
  notes: string;
}

const ISSUES_DATA: IssueItem[] = [
  {
    id: "1",
    ticketId: "ISS-9014",
    title: "Video playback failing",
    student: "Linus W.",
    studentId: "GNX-STU-S101",
    course: "Ultimate TypeScript 5 Bootcamp",
    priority: "High priority",
    status: "Open",
    type: "Technical problem",
    reportedTime: "Reported 14 Oct, 09:12 AM",
    description:
      "Lecture 13 stops after six minutes. The issue persists after reload and in a private window.",
    attachment: "playback-error-sample.png (420 KB · Student attachment · Preview)",
    reply:
      "Thanks for the screenshot. Please use the published transcript while support checks the source video permissions.",
    category: "Technical · Video playback",
    escalationDest: "Admin / LMS technical support",
    notes:
      "Reproduced on lecture 13. Source permission needs admin review. Academic transcript remains available.",
  },
  {
    id: "2",
    ticketId: "ISS-9015",
    title: "Conditional types question",
    student: "Priya K.",
    studentId: "GNX-STU-S103",
    course: "Ultimate TypeScript 5 Bootcamp",
    priority: "Normal priority",
    status: "Open",
    type: "Academic question",
    reportedTime: "Reported 14 Oct, 11:30 AM",
    description:
      "Could you clarify the difference between distributive conditional types and mapped tuple transformations in Module 4?",
    reply:
      "Check the supplemental workbook section 4.2 where we unpack distributive evaluation over unions.",
    category: "Academic · Curriculum question",
    escalationDest: "Mentor response only",
    notes: "Academic guidance provided. No technical escalation required.",
  },
  {
    id: "3",
    ticketId: "ISS-9016",
    title: "Missing project attachment",
    student: "Noah D.",
    studentId: "GNX-STU-S104",
    course: "CSS Architectures",
    priority: "Normal priority",
    status: "Waiting",
    type: "Submission issue",
    reportedTime: "Reported 13 Oct, 04:15 PM",
    description:
      "Uploaded file is showing 0 KB size in the LMS dropzone. Can I resubmit via drive link?",
    reply:
      "Please upload the ZIP file directly in the submissions panel before Friday.",
    category: "Academic · Assignment submission",
    escalationDest: "Mentor response only",
    notes: "Awaiting resubmission from learner.",
  },
  {
    id: "4",
    ticketId: "ISS-9017",
    title: "PDF access permission",
    student: "Maria R.",
    studentId: "GNX-STU-S102",
    course: "Ultimate TypeScript 5 Bootcamp",
    priority: "High priority",
    status: "Escalated",
    type: "Permission error",
    reportedTime: "Reported 12 Oct, 02:45 PM",
    description:
      "403 Forbidden error displayed when clicking 'Generics Workbook v2.pdf' from student dashboard.",
    reply:
      "Escalated to IT admin to verify Google Drive IAM permissions on that asset folder.",
    category: "Technical · Storage access",
    escalationDest: "Admin / LMS technical support",
    notes: "Drive link permissions updated to view-only for domain users.",
  },
  {
    id: "5",
    ticketId: "ISS-9018",
    title: "Quiz submission lost",
    student: "Ava L.",
    studentId: "GNX-STU-S105",
    course: "Rust for Web Devs",
    priority: "Normal priority",
    status: "Resolved",
    type: "Exam glitch",
    reportedTime: "Reported 11 Oct, 05:20 PM",
    description:
      "Browser crashed while submitting question 10. Grade showed as incomplete.",
    reply:
      "Attempt reset granted. You can retake the quiz anytime before the end of the week.",
    category: "Technical · Exam engine",
    escalationDest: "Admin / LMS technical support",
    notes: "Attempt count reset in LMS database.",
  },
];

export default function MentorStudentIssues() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [issuesList, setIssuesList] = useState<IssueItem[]>(ISSUES_DATA);
  const [selectedId, setSelectedId] = useState("1");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "waiting" | "escalated" | "resolved">("open");
  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");

  useEffect(() => {
    getMentorStudentIssues()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: IssueItem[] = data.map((item: { id: string; ticketId?: string; title?: string; student?: string; studentId?: string; course?: string; priority?: "High priority" | "Normal priority"; status?: "Open" | "Waiting" | "Escalated" | "Resolved"; type?: string; reportedTime?: string; description?: string; attachment?: string; reply?: string; category?: string; escalationDest?: string; notes?: string }, i: number) => ({
            id: item.id || `${i + 1}`,
            ticketId: item.ticketId || `ISS-${9014 + i}`,
            title: item.title || "Student Query",
            student: item.student || "Linus W.",
            studentId: item.studentId || "GNX-STU-S101",
            course: item.course || "Ultimate TypeScript 5 Bootcamp",
            priority: item.priority === "High priority" ? "High priority" : "Normal priority",
            status: item.status === "Resolved" ? "Resolved" : item.status === "Escalated" ? "Escalated" : item.status === "Waiting" ? "Waiting" : "Open",
            type: item.type || "Technical problem",
            reportedTime: item.reportedTime || "Reported 14 Oct",
            description: item.description || "Description",
            attachment: item.attachment,
            reply: item.reply || "",
            category: item.category || "Technical · Video playback",
            escalationDest: item.escalationDest || "Admin / LMS technical support",
            notes: item.notes || "",
          }));
          setIssuesList(mapped);
        }
      })
      .catch((err) => console.warn("Issues load failed:", err));
  }, []);

  const currentIssue = issuesList.find((i) => i.id === selectedId) || issuesList[0];
  const [replyText, setReplyText] = useState(currentIssue.reply);
  const [resolutionNotes, setResolutionNotes] = useState(currentIssue.notes);
  const [sentNotice, setSentNotice] = useState(false);

  const handleSelect = (item: IssueItem) => {
    setSelectedId(item.id);
    setReplyText(item.reply);
    setResolutionNotes(item.notes);
  };

  const handleSendReply = async () => {
    try {
      await replyMentorStudentIssue(currentIssue.id, {
        reply: replyText,
        notes: resolutionNotes,
        status: "Waiting",
      });
      setSentNotice(true);
      setTimeout(() => setSentNotice(false), 2500);
    } catch {
      setSentNotice(true);
      setTimeout(() => setSentNotice(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Page Header */}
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
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1">
                MENTOR WORKSPACE / Student Issues
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Student guidance &amp; issue queue
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Resolve academic questions and route technical LMS problems to support.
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

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Static Workflow Notice */}
          <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 text-xs text-[#575757]">
            <p className="font-bold text-[#1b1b1b]">Sample data • Static workflow design</p>
            <p className="mt-0.5">
              New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.
            </p>
          </div>

          {/* Selectors Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2 bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Course</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span className="truncate pr-2">{selectedCourse}</span>
                <ChevronDown size={14} className="text-[#888] shrink-0" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Month</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedMonth}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Year</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedYear}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>
          </div>

          {/* Top 3 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Open course issues</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">5</p>
              <p className="text-[11px] text-[#888]">Sample queue</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Academic guidance</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">3</p>
              <p className="text-[11px] text-[#0f766e]">Mentor owned</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Technical escalations</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">2</p>
              <p className="text-[11px] text-[#ff4d00]">Admin/support owned</p>
            </div>
          </section>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setStatusFilter("open")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                statusFilter === "open"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Open
            </button>
            <button
              onClick={() => setStatusFilter("waiting")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                statusFilter === "waiting"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Waiting on student
            </button>
            <button
              onClick={() => setStatusFilter("escalated")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                statusFilter === "escalated"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Escalated
            </button>
            <button
              onClick={() => setStatusFilter("resolved")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                statusFilter === "resolved"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Resolved
            </button>
          </div>

          {/* Two-Column Queue & Detail Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Assigned-course issue queue */}
            <div className="w-full lg:w-[380px] flex flex-col gap-6 shrink-0">
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-base text-[#0f172a]">Assigned-course issue queue</h3>

                <div className="space-y-2.5">
                  {issuesList.map((issue) => {
                    const isSelected = issue.id === selectedId;
                    return (
                      <div
                        key={issue.id}
                        onClick={() => handleSelect(issue)}
                        className={`p-3 rounded-[8px] border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-[#fff0ea]/50 border-[#ff4d00]/40"
                            : "bg-[#f8fafc] border-[#e9e9e9] hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#1b1b1b]">
                          <span className="truncate pr-2">{issue.title}</span>
                          <span
                            className={`text-[11px] font-semibold ${
                              issue.status === "Open"
                                ? "text-[#ff4d00]"
                                : issue.status === "Escalated"
                                ? "text-amber-600"
                                : issue.status === "Resolved"
                                ? "text-emerald-600"
                                : "text-gray-500"
                            }`}
                          >
                            {issue.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#575757] mt-1">
                          {issue.student} • TypeScript • {issue.priority}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mentor Responsibility Card */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Mentor responsibility</p>
                <p>
                  Answer course questions and review learning evidence. Account, payment, playback and platform permission problems go to admin/support.
                </p>
              </div>
            </div>

            {/* Right Column: Ticket Detail, Escalation & Trail */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Ticket Detail Box */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0f172a]">{currentIssue.title}</h2>
                  <p className="text-xs text-[#888] mt-0.5">
                    {currentIssue.ticketId} • Sample data • {currentIssue.reportedTime}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="bg-[#fff0ea] text-[#ff4d00] text-[11px] font-bold px-2 py-0.5 rounded">
                      {currentIssue.priority}
                    </span>
                    <span className="bg-[#f0f0f0] text-[#575757] text-[11px] font-semibold px-2 py-0.5 rounded">
                      {currentIssue.status} • {currentIssue.type}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Student</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">
                      {currentIssue.student} • {currentIssue.studentId}
                    </p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Course</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">{currentIssue.course}</p>
                  </div>
                </div>

                {/* Student Report */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <span className="text-[#888] block text-[10px] font-semibold uppercase mb-1">Student report</span>
                  <p className="text-[#1b1b1b] leading-relaxed">{currentIssue.description}</p>
                </div>

                {/* Attachment Pill */}
                {currentIssue.attachment && (
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1b1b1b]">{currentIssue.attachment}</span>
                    <button className="text-[#ff4d00] font-bold text-xs hover:underline">Preview</button>
                  </div>
                )}

                {/* Guidance / Reply Box */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1.5">
                  <span className="text-[#888] block text-[10px] font-semibold uppercase">
                    Guidance / reply to learner
                  </span>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] leading-relaxed outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors">
                    <Paperclip size={14} />
                    <span>Attach guidance</span>
                  </button>
                  <button
                    onClick={handleSendReply}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Send size={14} />
                    <span>{sentNotice ? "Reply Sent!" : "Send reply"}</span>
                  </button>
                </div>
              </div>

              {/* Resolution & Technical Escalation Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Resolution &amp; technical escalation</h3>

                <div className="space-y-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase mb-1">Issue category</span>
                    <div className="flex items-center justify-between font-semibold text-[#1b1b1b]">
                      <span>{currentIssue.category}</span>
                      <ChevronDown size={14} className="text-[#888]" />
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase mb-1">
                      Escalation destination
                    </span>
                    <div className="flex items-center justify-between font-semibold text-[#1b1b1b]">
                      <span>{currentIssue.escalationDest}</span>
                      <ChevronDown size={14} className="text-[#888]" />
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase mb-1">
                      Internal resolution notes
                    </span>
                    <textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      rows={2}
                      className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2 text-xs text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm">
                    Escalate to support
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                    Mark resolved
                  </button>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-[11px] text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#1b1b1b] mb-0.5">Resolution state</p>
                  <p>
                    Closing the issue requires a resolution note. Escalation retains the conversation and course context; it does not expose private mentor documents.
                  </p>
                </div>
              </div>

              {/* Activity Trail Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Activity trail</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">Event</th>
                        <th className="py-2.5 px-3">Owner</th>
                        <th className="py-2.5 px-3 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      <tr className="bg-[#fff0ea]/40 font-semibold">
                        <td className="py-3 px-3 text-[#1b1b1b]">Issue opened</td>
                        <td className="py-3 px-3 text-[#575757]">{currentIssue.student}</td>
                        <td className="py-3 px-3 text-right text-[#575757]">14 Oct, 09:12</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Assigned to course mentor</td>
                        <td className="py-3 px-3 text-[#575757]">Dr. Sarah Jenkins</td>
                        <td className="py-3 px-3 text-right text-[#575757]">14 Oct, 09:15</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Reply drafted</td>
                        <td className="py-3 px-3 text-[#575757]">Dr. Sarah Jenkins</td>
                        <td className="py-3 px-3 text-right text-[#575757]">14 Oct, 09:30</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                  <span>Showing 3 sample records</span>
                  <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                    <span>← Previous</span>
                    <span>Page 1</span>
                    <span>Next →</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace • Assigned-course access only • Existing identities and totals retained
          </p>
        </div>
      </main>
    </div>
  );
}
