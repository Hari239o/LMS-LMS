"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Award,
  Calendar as CalendarIcon,
  Clock,
  Lock,
  ExternalLink,
  CheckCircle2,
  RefreshCw,
  Search,
  Menu,
  Users,
  Check,
  Radio,
  FileCheck,
} from "lucide-react";

interface BatchExamRecord {
  batchId: string;
  courseId: string;
  courseTitle: string;
  folderId?: string;
  batchName: string;
  batchMonth?: string;
  mentorName: string;
  mentorEmail?: string;
  isCourseCompleted: boolean;
  studentEmails: string[];
  examTitle?: string;
  examLink?: string;
  instructions?: string;
  dueDate?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
  examStatus: "PENDING_LINK" | "EXAM_LINK_SENT" | "COMPLETED";
  sentAt?: number;
  studentsProgress: Array<{
    email: string;
    name?: string;
    status: "PENDING" | "COMPLETED" | "PASSED" | "FAILED";
    score?: string | number;
    feedback?: string;
    completedAt?: number;
    evaluatedAt?: number;
    evaluatedBy?: string;
    notes?: string;
  }>;
}

export function parseExamTiming(
  scheduledDate?: string,
  scheduledTime?: string,
  durationMinutes: number = 90
): {
  startTime: Date | null;
  endTime: Date | null;
  isUpcoming: boolean;
  isActive: boolean;
  isEnded: boolean;
  formattedRange: string;
} {
  if (!scheduledDate) {
    return { startTime: null, endTime: null, isUpcoming: false, isActive: true, isEnded: false, formattedRange: "" };
  }

  const now = new Date();
  let baseDate = new Date(scheduledDate);
  if (isNaN(baseDate.getTime())) {
    const [y, m, d] = (scheduledDate || "").split("-").map(Number);
    if (y && m && d) {
      baseDate = new Date(y, m - 1, d, 0, 0, 0);
    } else {
      baseDate = new Date();
    }
  }

  let hours = 10;
  let minutes = 0;
  if (scheduledTime) {
    const raw = scheduledTime.trim().toUpperCase();
    const isPM = raw.includes("PM");
    const isAM = raw.includes("AM");
    const clean = raw.replace(/[^\d:]/g, "");
    const parts = clean.split(":");
    let h = parseInt(parts[0], 10);
    const m = parts.length > 1 ? parseInt(parts[1], 10) : 0;
    if (isPM && h < 12) h += 12;
    if (isAM && h === 12) h = 0;
    hours = isNaN(h) ? 10 : h;
    minutes = isNaN(m) ? 0 : m;
  }

  const startTime = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hours,
    minutes,
    0
  );
  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

  const startFormatted = startTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const endFormatted = endTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const nowMs = now.getTime();
  const startMs = startTime.getTime();
  const endMs = endTime.getTime();

  return {
    startTime,
    endTime,
    formattedRange: `${startFormatted} - ${endFormatted} (${durationMinutes} mins)`,
    isUpcoming: nowMs < startMs,
    isActive: nowMs >= startMs && nowMs <= endMs,
    isEnded: nowMs > endMs,
  };
}

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return "Scheduled Window";
  try {
    const [year, month, day] = dateStr.split("-").map(Number);
    if (!year || !month || !day) return dateStr;
    const date = new Date(year, month - 1, day, 12, 0, 0);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export default function MentorExamsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [batches, setBatches] = useState<BatchExamRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch("/api/mentor/exams/batch-exams", {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setBatches(data);
        }
      }
    } catch (err) {
      console.error("Error fetching mentor exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const filteredBatches = batches.filter((b) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (b.courseTitle || "").toLowerCase().includes(q) ||
      (b.batchName || "").toLowerCase().includes(q) ||
      (b.examTitle || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-outfit overflow-hidden text-[#0F172A]">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 overflow-y-auto min-w-0 lg:ml-[260px] flex flex-col">
        <div className="w-full max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                  Batch Exams &amp; Assessments
                </h1>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Assigned batch assessment schedules, practical exam links, and learner evaluation tracking
                </p>
              </div>
            </div>

            <button
              onClick={fetchBatches}
              disabled={loading}
              className="bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-gray-50 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span>Refresh Batches</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-4 shadow-xs flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assigned batch exams, course tracks, or cohort names..."
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#FF5500] font-medium transition-colors"
              />
            </div>
            <span className="text-xs font-bold text-[#FF5500] bg-[#FFF0EA] px-3 py-1.5 rounded-lg shrink-0">
              {filteredBatches.length} Assigned Batches
            </span>
          </div>

          {/* Batches List */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
              <RefreshCw size={28} className="animate-spin text-[#FF5500]" />
              <p className="text-xs font-medium">Loading your assigned batch assessments...</p>
            </div>
          ) : filteredBatches.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
              <div className="size-14 rounded-full bg-[#FFF0EA] text-[#FF5500] flex items-center justify-center">
                <Award size={28} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">No Batch Exams Assigned</h3>
              <p className="text-xs text-[#64748B] max-w-md">
                Only exams belonging to your strictly assigned courses and cohort folders will appear here once provisioned by Admin.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {filteredBatches.map((b) => {
                const timing = parseExamTiming(
                  b.scheduledDate,
                  b.scheduledTime,
                  b.durationMinutes || 90
                );
                const progressList = b.studentsProgress || [];
                const completedCount = progressList.filter((p) => p.status === "COMPLETED" || p.status === "PASSED").length;

                return (
                  <div
                    key={b.batchId}
                    className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#FFB799] transition-all flex flex-col gap-4"
                  >
                    {/* Top Row: Track & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2.5 py-0.5 rounded-full">
                            {b.courseTitle}
                          </span>
                          <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                            Batch: {b.batchName} ({b.batchMonth || "Active Track"})
                          </span>
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                          {b.examTitle || "Course Final Practical Assessment"}
                        </h2>
                        <p className="text-xs text-[#475569] mt-1.5 flex items-center gap-2 flex-wrap font-medium">
                          {b.scheduledDate ? (
                            <span className="flex items-center gap-1 text-[#0F172A] font-bold">
                              <CalendarIcon size={13} className="text-[#FF5500]" />
                              <span>{formatReadableDate(b.scheduledDate)}</span>
                            </span>
                          ) : null}
                          {b.scheduledTime ? (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 font-bold text-[#0F172A]">
                                <Clock size={13} className="text-[#FF5500]" />
                                <span>{b.scheduledTime}</span>
                              </span>
                            </>
                          ) : null}
                          <span>•</span>
                          <span>{b.durationMinutes || 90} mins</span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-bold text-slate-700">
                            <Users size={13} className="text-slate-500" />
                            <span>{completedCount} / {b.studentEmails?.length || progressList.length || 0} Submitted</span>
                          </span>
                        </p>
                      </div>

                      {/* Timing Status Pill */}
                      {timing.isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full text-xs font-bold shrink-0 animate-pulse">
                          <span className="size-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Exam Window Live Now</span>
                        </span>
                      ) : timing.isEnded ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                          <Clock size={13} className="text-slate-500" />
                          <span>Exam Concluded</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 border border-amber-300 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                          <Lock size={13} className="text-amber-600" />
                          <span>Scheduled: Opens {formatReadableDate(b.scheduledDate)} at {b.scheduledTime || "10:00 AM"}</span>
                        </span>
                      )}
                    </div>

                    {/* Instructions */}
                    {b.instructions && (
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs text-[#475569]">
                        <span className="font-bold text-[#0F172A] block mb-1">Assessment Instructions:</span>
                        {b.instructions}
                      </div>
                    )}

                    {/* Timing bar */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        {timing.isActive ? (
                          <div className="flex items-center gap-2 text-emerald-700 font-bold">
                            <Radio size={14} className="text-emerald-500 animate-pulse" />
                            <span>Live Assessment Window: {timing.formattedRange}</span>
                          </div>
                        ) : timing.isEnded ? (
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Clock size={14} />
                            <span>Exam concluded: {timing.formattedRange}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-amber-800 font-medium">
                            <Lock size={14} className="text-amber-600" />
                            <span>Exam opens strictly at {b.scheduledTime || "10:00 AM"} on {formatReadableDate(b.scheduledDate)}</span>
                          </div>
                        )}
                      </div>

                      {b.dueDate && (
                        <span className="text-[11px] font-semibold text-slate-500 bg-white border border-[#E2E8F0] px-2.5 py-1 rounded-md">
                          Deadline: {b.dueDate}
                        </span>
                      )}
                    </div>

                    {/* Progress Roster preview */}
                    {progressList.length > 0 && (
                      <div className="border border-[#E2E8F0] rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 px-3.5 py-2 border-b border-[#E2E8F0] font-bold text-slate-700 flex items-center justify-between">
                          <span>Learner Assessment Status</span>
                          <span>{progressList.length} Students</span>
                        </div>
                        <div className="divide-y divide-[#E2E8F0] max-h-48 overflow-y-auto">
                          {progressList.map((st) => (
                            <div key={st.email} className="px-3.5 py-2 flex items-center justify-between gap-2">
                              <div>
                                <span className="font-semibold text-slate-800">{st.name || st.email}</span>
                                <span className="text-slate-400 text-[11px] ml-2 font-mono">{st.email}</span>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  st.status === "PASSED" || st.status === "COMPLETED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {st.status} {st.score ? `· ${st.score}` : ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
