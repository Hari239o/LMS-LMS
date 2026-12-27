"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorStudentIssues, replyMentorStudentIssue } from "@/lib/api";
import {
  Menu,
  Paperclip,
  Send,
  ChevronDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  RefreshCw,
  User,
  BookOpen,
  ArrowUpRight,
  RotateCcw,
  MessageSquare,
} from "lucide-react";

interface TicketReply {
  id?: string;
  sender?: string;
  senderName?: string;
  text: string;
  createdAt?: number;
}

interface IssueItem {
  id: string;
  ticketId: string;
  title: string;
  student: string;
  studentId: string;
  studentEmail?: string;
  course: string;
  priority: "High priority" | "Normal priority";
  status: "Open" | "Waiting" | "Escalated" | "Resolved";
  type: string;
  reportedTime: string;
  createdAt: number;
  updatedAt?: number;
  description: string;
  attachment?: string | null;
  reply: string;
  replies?: TicketReply[];
  category: string;
  escalationDest: string;
  notes: string;
  resolvedAt?: number | null;
}

export default function MentorStudentIssues() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [issuesList, setIssuesList] = useState<IssueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Tabs: Active Issues vs Solved Issues
  const [activeTab, setActiveTab] = useState<"active" | "solved">("active");

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("All Courses");
  const [searchQuery, setSearchQuery] = useState("");

  // Editor states
  const [replyText, setReplyText] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [category, setCategory] = useState("Academic · Curriculum question");
  const [escalationDest, setEscalationDest] = useState("Mentor response only");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const broadcastSupportUpdate = () => {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("geonixa-support");
      ch.postMessage({ type: "TICKET_UPDATED" });
      ch.close();
    }
  };

  const loadIssues = async (isManual = false, silent = false) => {
    try {
      if (isManual) setRefreshing(true);
      else if (!silent) setLoading(true);

      const data = await getMentorStudentIssues();
      const list: IssueItem[] = Array.isArray(data) ? data : [];
      setIssuesList(list);

      // Auto-select first item if none selected or previous selection no longer exists
      if (list.length > 0) {
        setSelectedId((prev) => {
          if (prev && list.some((i) => i.id === prev)) return prev;
          // default to first item of active tab or first item overall
          const activeFirst = list.find((i) => i.status !== "Resolved");
          return activeFirst ? activeFirst.id : list[0].id;
        });
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      console.error("Failed to load mentor student issues:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadIssues();
    const timer = setInterval(() => loadIssues(false, true), 8000);
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("geonixa-support");
      channel.onmessage = () => loadIssues(false, true);
    }
    const onFocus = () => loadIssues(false, true);
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      if (channel) channel.close();
    };
  }, []);

  // Filtered issues based on Active vs Solved, Course, and Search
  const activeIssues = issuesList.filter((i) => i.status !== "Resolved");
  const solvedIssues = issuesList.filter((i) => i.status === "Resolved");

  const tabFiltered = activeTab === "active" ? activeIssues : solvedIssues;

  const currentTabIssues = tabFiltered.filter((issue) => {
    const matchesCourse =
      selectedCourse === "All Courses" || issue.course === selectedCourse;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      issue.student.toLowerCase().includes(query) ||
      issue.studentId.toLowerCase().includes(query) ||
      issue.title.toLowerCase().includes(query) ||
      issue.ticketId.toLowerCase().includes(query) ||
      issue.description.toLowerCase().includes(query);

    return matchesCourse && matchesSearch;
  });

  const currentIssue =
    issuesList.find((i) => i.id === selectedId) ||
    currentTabIssues[0] ||
    issuesList[0] ||
    null;

  // Sync inputs when selected issue changes
  useEffect(() => {
    if (currentIssue) {
      setReplyText(currentIssue.reply || "");
      setResolutionNotes(currentIssue.notes || "");
      setCategory(currentIssue.category || "Academic · Curriculum question");
      setEscalationDest(
        currentIssue.escalationDest || "Mentor response only"
      );
    } else {
      setReplyText("");
      setResolutionNotes("");
    }
  }, [currentIssue?.id]);

  const handleSelect = (item: IssueItem) => {
    setSelectedId(item.id);
    setReplyText(item.reply || "");
    setResolutionNotes(item.notes || "");
    setCategory(item.category || "Academic · Curriculum question");
    setEscalationDest(item.escalationDest || "Mentor response only");
  };

  // 1. Send Guidance & Correction (before solved)
  const handleSendGuidance = async () => {
    if (!currentIssue) return;
    if (!replyText.trim()) {
      showToast("Please write a guidance or correction message for the student.");
      return;
    }

    try {
      setIsSubmitting(true);
      await replyMentorStudentIssue(currentIssue.id, {
        reply: replyText.trim(),
        notes: resolutionNotes,
        category,
        escalationDest,
        status: "Waiting", // waiting on student to review correction
      });

      showToast("Guidance & correction sent to student successfully!");
      setReplyText("");
      broadcastSupportUpdate();
      await loadIssues(true);
    } catch (err) {
      console.error("Failed to send guidance:", err);
      showToast("Failed to send guidance. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Mark as Solved / Resolve issue
  const handleMarkSolved = async () => {
    if (!currentIssue) return;

    try {
      setIsSubmitting(true);
      await replyMentorStudentIssue(currentIssue.id, {
        reply: replyText.trim() || currentIssue.reply,
        notes:
          resolutionNotes.trim() ||
          "Issue reviewed and resolved by course mentor.",
        category,
        escalationDest,
        status: "Resolved",
      });

      showToast(`Ticket ${currentIssue.ticketId} marked as Solved!`);
      broadcastSupportUpdate();
      await loadIssues(true);
      setActiveTab("solved");
    } catch (err) {
      console.error("Failed to resolve issue:", err);
      showToast("Failed to mark as solved. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Re-open issue (from solved)
  const handleReopenIssue = async () => {
    if (!currentIssue) return;

    try {
      setIsSubmitting(true);
      await replyMentorStudentIssue(currentIssue.id, {
        reply: replyText.trim(),
        notes: resolutionNotes,
        status: "Open",
      });

      showToast(`Ticket ${currentIssue.ticketId} reopened as Active.`);
      broadcastSupportUpdate();
      await loadIssues(true);
      setActiveTab("active");
    } catch (err) {
      console.error("Failed to reopen issue:", err);
      showToast("Failed to reopen issue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Escalate to Admin Technical Support
  const handleEscalate = async () => {
    if (!currentIssue) return;

    try {
      setIsSubmitting(true);
      await replyMentorStudentIssue(currentIssue.id, {
        reply: replyText.trim(),
        notes:
          resolutionNotes.trim() ||
          "Escalated by mentor to Central LMS Support.",
        escalationDest: "Admin / LMS technical support",
        status: "Escalated",
      });

      showToast(`Ticket ${currentIssue.ticketId} escalated to Admin Support.`);
      broadcastSupportUpdate();
      await loadIssues(true);
    } catch (err) {
      console.error("Failed to escalate issue:", err);
      showToast("Failed to escalate issue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Unique list of courses from loaded issues
  const courseOptions = [
    "All Courses",
    ...Array.from(
      new Set(issuesList.map((i) => i.course).filter(Boolean))
    ),
  ];

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-5 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <div>
                <span className="text-[11px] font-bold text-[#FF5500] uppercase tracking-wider block">
                  Course Operations / Learner Resolution
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  Student Issues
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => loadIssues(true)}
                disabled={refreshing}
                className="p-2.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold shadow-xs disabled:opacity-60"
                title="Refresh issues queue"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin text-[#FF5500]" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 w-full max-w-none">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              onClick={() => setActiveTab("active")}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                activeTab === "active"
                  ? "bg-white border-[#FF5500] shadow-sm ring-2 ring-[#FF5500]/10"
                  : "bg-white border-[#E2E8F0] hover:border-slate-300 shadow-xs"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Active Issues
                </span>
                <Clock className="w-4 h-4 text-[#FF5500]" />
              </div>
              <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                {activeIssues.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Awaiting mentor reply or learner review
              </p>
            </div>

            <div
              onClick={() => setActiveTab("solved")}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                activeTab === "solved"
                  ? "bg-white border-emerald-500 shadow-sm ring-2 ring-emerald-500/10"
                  : "bg-white border-[#E2E8F0] hover:border-slate-300 shadow-xs"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Solved Issues
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-extrabold text-emerald-600 mt-2">
                {solvedIssues.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Successfully corrected &amp; closed
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  Total Submissions
                </span>
                <AlertCircle className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                {issuesList.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Direct individual student tickets
              </p>
            </div>
          </div>

          {/* Section Selector Tabs: Active vs Solved */}
          <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-1">
            <button
              onClick={() => setActiveTab("active")}
              className={`pb-3 px-2 font-bold text-sm transition-all flex items-center gap-2 border-b-2 ${
                activeTab === "active"
                  ? "border-[#FF5500] text-[#FF5500]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Clock size={16} />
              <span>Active Issues</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
                  activeTab === "active"
                    ? "bg-[#FFF4ED] text-[#FF5500]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {activeIssues.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("solved")}
              className={`pb-3 px-2 font-bold text-sm transition-all flex items-center gap-2 border-b-2 ${
                activeTab === "solved"
                  ? "border-emerald-600 text-emerald-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <CheckCircle2 size={16} />
              <span>Solved Issues</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-extrabold ${
                  activeTab === "solved"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {solvedIssues.length}
              </span>
            </button>
          </div>

          {/* Two-Column Queue & Detail Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Student-wise Issue Queue */}
            <div className="w-full lg:w-[420px] flex flex-col gap-4 shrink-0">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#0F172A]">
                    {activeTab === "active" ? "Active Inquiries" : "Solved Archive"}
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    {currentTabIssues.length}{" "}
                    {currentTabIssues.length === 1 ? "ticket" : "tickets"}
                  </span>
                </div>

                {/* Course Filter Dropdown */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Filter by Course
                  </label>
                  <div className="relative">
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-semibold appearance-none outline-none focus:border-[#FF5500] pr-8"
                    >
                      {courseOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-3 text-slate-400 pointer-events-none"
                    />
                  </div>
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student or ticket..."
                    className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                {/* Queue List (Student-wise) */}
                <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1 custom-scrollbar">
                  {loading ? (
                    <div className="py-12 text-center text-xs text-slate-400">
                      Loading student issues...
                    </div>
                  ) : currentTabIssues.length === 0 ? (
                    <div className="py-12 text-center space-y-2 border border-dashed border-[#E2E8F0] rounded-xl px-4">
                      <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">
                        {activeTab === "active"
                          ? "No active student issues"
                          : "No solved issues found"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {activeTab === "active"
                          ? "All learner inquiries are resolved and up to date."
                          : "Issues marked as solved will appear here."}
                      </p>
                    </div>
                  ) : (
                    currentTabIssues.map((issue) => {
                      const isSelected = issue.id === currentIssue?.id;
                      const isResolved = issue.status === "Resolved";

                      return (
                        <div
                          key={issue.id}
                          onClick={() => handleSelect(issue)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? "bg-[#FFF4ED]/80 border-[#FF5500] shadow-xs ring-1 ring-[#FF5500]/20"
                              : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100/70 hover:border-slate-300"
                          }`}
                        >
                          {/* Student Header */}
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-extrabold text-[#0F172A] flex items-center gap-1.5">
                              <User size={13} className="text-[#FF5500]" />
                              {issue.student}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isResolved
                                  ? "bg-emerald-100 text-emerald-700"
                                  : issue.status === "Waiting"
                                  ? "bg-blue-100 text-blue-700"
                                  : issue.status === "Escalated"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-[#FFF4ED] text-[#FF5500]"
                              }`}
                            >
                              {issue.status}
                            </span>
                          </div>

                          {/* Ticket Title */}
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">
                            {issue.title}
                          </p>

                          {/* Ticket Details */}
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-200/50">
                            <span className="font-mono text-[10px] text-slate-400">
                              {issue.ticketId}
                            </span>
                            <span>{issue.reportedTime}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Mentor Instruction Responsibilities */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 text-xs text-slate-600 leading-relaxed shadow-xs">
                <p className="font-bold text-[#0F172A] mb-1 flex items-center gap-1.5">
                  <BookOpen size={14} className="text-[#FF5500]" />
                  Mentor Resolution Scope
                </p>
                <p className="text-[11px] text-slate-500">
                  Provide conceptual corrections, learning guidance, and assignment feedback to students. For system outages or permission lockouts, use the technical escalation option.
                </p>
              </div>
            </div>

            {/* Right Column: Ticket Detail, Conversation Thread & Resolution */}
            <div className="flex-1 flex flex-col gap-6 w-full min-w-0">
              {currentIssue ? (
                <>
                  {/* Ticket Header & Student Profile */}
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-[#FF5500] bg-[#FFF4ED] px-2.5 py-0.5 rounded-lg">
                            {currentIssue.ticketId}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              currentIssue.priority === "High priority"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {currentIssue.priority}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              currentIssue.status === "Resolved"
                                ? "bg-emerald-100 text-emerald-700"
                                : currentIssue.status === "Waiting"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-[#FFF4ED] text-[#FF5500]"
                            }`}
                          >
                            {currentIssue.status}
                          </span>
                        </div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                          {currentIssue.title}
                        </h2>
                      </div>

                      <div className="text-right text-xs text-slate-400">
                        <span>Reported: </span>
                        <span className="font-semibold text-slate-700">
                          {currentIssue.reportedTime}
                        </span>
                      </div>
                    </div>

                    {/* Student & Course Badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                        <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                          Student Identity
                        </span>
                        <p className="font-bold text-[#0F172A] mt-1 text-sm">
                          {currentIssue.student}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {currentIssue.studentId}{" "}
                          {currentIssue.studentEmail && `• ${currentIssue.studentEmail}`}
                        </p>
                      </div>

                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5">
                        <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                          Assigned Course
                        </span>
                        <p className="font-bold text-[#0F172A] mt-1 text-sm">
                          {currentIssue.course}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Category: {currentIssue.category}
                        </p>
                      </div>
                    </div>

                    {/* Student's Problem Report */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 text-xs space-y-1.5">
                      <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                        Learner Problem Report
                      </span>
                      <p className="text-[#0F172A] leading-relaxed whitespace-pre-wrap font-medium">
                        {currentIssue.description || "No description provided."}
                      </p>
                    </div>

                    {/* Conversation Dialogue History */}
                    {Array.isArray(currentIssue.replies) &&
                      currentIssue.replies.length > 0 && (
                        <div className="space-y-3 pt-2">
                          <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                            Conversation Thread
                          </span>
                          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                            {currentIssue.replies.map((msg, idx) => {
                              const isMentor =
                                msg.sender === "mentor" ||
                                msg.sender === "admin" ||
                                msg.senderName?.toLowerCase().includes("mentor");

                              return (
                                <div
                                  key={msg.id || idx}
                                  className={`p-3.5 rounded-xl border text-xs ${
                                    isMentor
                                      ? "bg-[#FFF4ED]/60 border-[#FF5500]/30 ml-4"
                                      : "bg-slate-50 border-slate-200 mr-4"
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span
                                      className={`font-bold ${
                                        isMentor
                                          ? "text-[#FF5500]"
                                          : "text-[#0F172A]"
                                      }`}
                                    >
                                      {msg.senderName ||
                                        (isMentor ? "Course Mentor" : currentIssue.student)}
                                    </span>
                                    {msg.createdAt && (
                                      <span className="text-[10px] text-slate-400">
                                        {new Date(msg.createdAt).toLocaleTimeString(
                                          [],
                                          {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          }
                                        )}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {msg.text}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                    {/* Status Notice if Solved */}
                    {currentIssue.status === "Resolved" && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <span className="font-bold block">
                              Issue Resolved &amp; Solved
                            </span>
                            <span className="text-[11px] text-emerald-700">
                              The learner received the resolution and this inquiry is now closed.
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={handleReopenIssue}
                          disabled={isSubmitting}
                          className="px-3 py-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
                        >
                          <RotateCcw size={13} />
                          <span>Reopen Issue</span>
                        </button>
                      </div>
                    )}

                    {/* Guidance / Reply Box to Student */}
                    {currentIssue.status !== "Resolved" && (
                      <div className="space-y-3 pt-2">
                        <div>
                          <label className="text-slate-600 font-bold text-xs block mb-1">
                            Guidance / Correction / Reply to Learner
                          </label>
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            rows={4}
                            placeholder="Type explanations, corrected solutions, or instructions for the student..."
                            className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-xs text-[#0F172A] leading-relaxed outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                          />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleSendGuidance}
                              disabled={isSubmitting || !replyText.trim()}
                              className="px-4 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-colors shadow-xs disabled:opacity-50"
                            >
                              <Send size={14} />
                              <span>Send Guidance &amp; Resend</span>
                            </button>

                            <button
                              onClick={handleMarkSolved}
                              disabled={isSubmitting}
                              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-colors shadow-xs disabled:opacity-50"
                            >
                              <CheckCircle2 size={14} />
                              <span>Mark as Solved</span>
                            </button>
                          </div>

                          <span className="text-[11px] text-slate-400">
                            Sent directly to student portal
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Resolution & Internal Escalation Card */}
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-4">
                    <h3 className="font-bold text-sm text-[#0F172A]">
                      Resolution Notes &amp; Escalation
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="text-slate-500 font-bold text-[10px] uppercase block mb-1">
                          Issue Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                        >
                          <option value="Academic · Curriculum question">
                            Academic · Curriculum question
                          </option>
                          <option value="Academic · Assignment submission">
                            Academic · Assignment submission
                          </option>
                          <option value="Technical · Video playback">
                            Technical · Video playback
                          </option>
                          <option value="Technical · Storage access">
                            Technical · Storage access
                          </option>
                          <option value="Technical · Live class link">
                            Technical · Live class link
                          </option>
                          <option value="General Inquiry">General Inquiry</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-500 font-bold text-[10px] uppercase block mb-1">
                          Escalation Destination
                        </label>
                        <select
                          value={escalationDest}
                          onChange={(e) => setEscalationDest(e.target.value)}
                          className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                        >
                          <option value="Mentor response only">
                            Mentor response only
                          </option>
                          <option value="Admin / LMS technical support">
                            Admin / LMS technical support
                          </option>
                          <option value="Curriculum Director">
                            Curriculum Director
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-500 font-bold text-[10px] uppercase block mb-1">
                        Internal Resolution Notes
                      </label>
                      <textarea
                        value={resolutionNotes}
                        onChange={(e) => setResolutionNotes(e.target.value)}
                        rows={2}
                        placeholder="Internal notes recorded for academic record..."
                        className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-2.5 text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={handleEscalate}
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <ArrowUpRight size={14} />
                        <span>Escalate to Admin Support</span>
                      </button>

                      {currentIssue.status !== "Resolved" && (
                        <button
                          onClick={handleMarkSolved}
                          disabled={isSubmitting}
                          className="px-4 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-800 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
                        >
                          Mark Solved
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Dynamic Activity Trail */}
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-4">
                    <h3 className="font-bold text-sm text-[#0F172A]">
                      Audit &amp; Activity Trail
                    </h3>

                    <div className="overflow-x-auto w-full">
                      <table className="w-full text-left text-xs min-w-[450px]">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] text-slate-400 font-bold text-[10px] uppercase">
                            <th className="py-2.5 px-3">Event</th>
                            <th className="py-2.5 px-3">Participant</th>
                            <th className="py-2.5 px-3 text-right">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          <tr className="bg-[#FFF4ED]/40">
                            <td className="py-3 px-3 font-bold text-[#0F172A]">
                              Issue Submitted
                            </td>
                            <td className="py-3 px-3">{currentIssue.student}</td>
                            <td className="py-3 px-3 text-right text-slate-500">
                              {currentIssue.reportedTime}
                            </td>
                          </tr>

                          {Array.isArray(currentIssue.replies) &&
                            currentIssue.replies.map((reply, i) => (
                              <tr key={reply.id || i}>
                                <td className="py-3 px-3">
                                  {reply.sender === "mentor"
                                    ? "Mentor Guidance Sent"
                                    : "Student Reply Sent"}
                                </td>
                                <td className="py-3 px-3 font-semibold">
                                  {reply.senderName ||
                                    (reply.sender === "mentor"
                                      ? "Course Mentor"
                                      : currentIssue.student)}
                                </td>
                                <td className="py-3 px-3 text-right text-slate-500">
                                  {reply.createdAt
                                    ? new Date(
                                        reply.createdAt
                                      ).toLocaleString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })
                                    : "Recently"}
                                </td>
                              </tr>
                            ))}

                          {currentIssue.status === "Resolved" && (
                            <tr className="bg-emerald-50/50">
                              <td className="py-3 px-3 font-bold text-emerald-800">
                                Issue Marked Solved
                              </td>
                              <td className="py-3 px-3 font-semibold text-emerald-700">
                                Course Mentor
                              </td>
                              <td className="py-3 px-3 text-right text-emerald-600">
                                {currentIssue.resolvedAt
                                  ? new Date(
                                      currentIssue.resolvedAt
                                    ).toLocaleString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "Completed"}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : issuesList.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-base text-[#0F172A]">
                    No Student Issues Reported
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    All learner inquiries and support tickets are currently resolved and up to date. Any new student problem tickets will appear here dynamically.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center space-y-3">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto" />
                  <h3 className="font-bold text-base text-[#0F172A]">
                    No Issue Selected
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Select a student inquiry from the queue on the left to view their report, provide guidance, or mark it as solved.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
