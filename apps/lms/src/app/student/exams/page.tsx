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
  BookOpen,
  Menu,
  FileCheck,
} from "lucide-react";

interface StudentExamItem {
  batchId: string;
  courseId: string;
  courseTitle: string;
  folderId?: string;
  batchName: string;
  batchMonth?: string;
  mentorName?: string;
  examTitle: string;
  examLink?: string;
  instructions?: string;
  dueDate?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
  sentAt?: number;
  isCompletedByStudent: boolean;
  studentCompletedAt?: number;
  examStatus: string;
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

export default function StudentExams() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [exams, setExams] = useState<StudentExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [submittingBatchId, setSubmittingBatchId] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);

  const [studentEmail] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.email) return u.email;
        }
      } catch {}
    }
    return "";
  });

  const fetchExams = async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch("/api/student/exams/batch-exams", {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setExams(data);
        }
      }
    } catch (err) {
      console.error("Error fetching student exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [studentEmail]);

  const handleMarkCompleted = async (batchId: string) => {
    if (submittingBatchId) return;
    setSubmittingBatchId(batchId);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch("/api/student/exams/batch-exams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          batchId,
          notes: "Assessment completed by student via student portal",
        }),
      });

      if (res.ok) {
        setSubmissionSuccess(batchId);
        setExams((prev) =>
          prev.map((e) => (e.batchId === batchId ? { ...e, isCompletedByStudent: true } : e))
        );
        setTimeout(() => setSubmissionSuccess(null), 5000);
      }
    } catch (err) {
      console.error("Error submitting exam completion:", err);
    } finally {
      setSubmittingBatchId(null);
    }
  };

  const filteredExams = exams.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (e.examTitle || "").toLowerCase().includes(q) ||
      (e.courseTitle || "").toLowerCase().includes(q) ||
      (e.batchName || "").toLowerCase().includes(q) ||
      (e.mentorName || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-screen bg-[#FAFAFA] font-outfit overflow-hidden text-[#0F172A]">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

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
                  Examinations &amp; Assessments
                </h1>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Timed practical evaluations and certification assessments with strict schedule enforcement
                </p>
              </div>
            </div>

            <button
              onClick={fetchExams}
              disabled={loading}
              className="bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-gray-50 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span>Refresh Exams</span>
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
                placeholder="Search exams, courses, or mentors..."
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#FF5500] font-medium transition-colors"
              />
            </div>
            <span className="text-xs font-bold text-[#FF5500] bg-[#FFF0EA] px-3 py-1.5 rounded-lg shrink-0">
              {filteredExams.length} Available
            </span>
          </div>

          {/* Submission Notice Banner */}
          {submissionSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex items-center gap-3 text-xs font-bold shadow-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Your assessment submission has been recorded and submitted for mentor evaluation!</span>
            </div>
          )}

          {/* Exams List */}
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
              <RefreshCw size={28} className="animate-spin text-[#FF5500]" />
              <p className="text-xs font-medium">Loading your scheduled assessments...</p>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
              <div className="size-14 rounded-full bg-[#FFF0EA] text-[#FF5500] flex items-center justify-center">
                <Award size={28} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">No Exams Scheduled Currently</h3>
              <p className="text-xs text-[#64748B] max-w-md">
                When your mentor or administrator dispatches an exam or certification test for your enrolled courses, it will appear here with its scheduled date and time window.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredExams.map((exam) => {
                const timing = parseExamTiming(
                  exam.scheduledDate,
                  exam.scheduledTime,
                  exam.durationMinutes || 90
                );
                const isCompleted = exam.isCompletedByStudent;

                return (
                  <div
                    key={exam.batchId}
                    className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#FFB799] transition-all flex flex-col gap-4"
                  >
                    {/* Top Row: Track & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2.5 py-0.5 rounded-full">
                            {exam.courseTitle}
                          </span>
                          {exam.batchName && (
                            <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                              Batch: {exam.batchName}
                            </span>
                          )}
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                          {exam.examTitle}
                        </h2>
                        <p className="text-xs text-[#475569] mt-1.5 flex items-center gap-2 flex-wrap font-medium">
                          {exam.scheduledDate ? (
                            <span className="flex items-center gap-1 text-[#0F172A] font-bold">
                              <CalendarIcon size={13} className="text-[#FF5500]" />
                              <span>{formatReadableDate(exam.scheduledDate)}</span>
                            </span>
                          ) : null}
                          {exam.scheduledTime ? (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 font-bold text-[#0F172A]">
                                <Clock size={13} className="text-[#FF5500]" />
                                <span>{exam.scheduledTime}</span>
                              </span>
                            </>
                          ) : null}
                          <span>•</span>
                          <span>{exam.durationMinutes || 90} mins</span>
                          {exam.mentorName && (
                            <>
                              <span>•</span>
                              <span>Mentor: {exam.mentorName}</span>
                            </>
                          )}
                        </p>
                      </div>

                      {/* Status Tag */}
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          <span>Assessment Completed</span>
                        </span>
                      ) : timing.isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full text-xs font-bold shrink-0 animate-pulse">
                          <span className="size-2 rounded-full bg-emerald-500 animate-ping" />
                          <span>Assessment Open Now</span>
                        </span>
                      ) : timing.isEnded ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                          <Clock size={13} className="text-slate-500" />
                          <span>Assessment Window Closed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-800 bg-amber-50 border border-amber-300 px-3 py-1 rounded-full text-xs font-bold shrink-0">
                          <Lock size={13} className="text-amber-600" />
                          <span>Opens {formatReadableDate(exam.scheduledDate)} at {exam.scheduledTime || "10:00 AM"}</span>
                        </span>
                      )}
                    </div>

                    {/* Instructions Box */}
                    {exam.instructions && (
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs text-[#475569] leading-relaxed">
                        <span className="font-bold text-[#0F172A] block mb-1">Instructions:</span>
                        {exam.instructions}
                      </div>
                    )}

                    {/* Timing details */}
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        {timing.isActive ? (
                          <div className="flex items-center gap-2 text-emerald-700 font-bold">
                            <Clock size={14} />
                            <span>Exam window active: {timing.formattedRange}</span>
                          </div>
                        ) : timing.isEnded ? (
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Clock size={14} />
                            <span>Exam ended: {timing.formattedRange}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-amber-800 font-medium">
                            <Lock size={14} className="text-amber-600" />
                            <span>
                              Exam link will unlock exactly at <strong>{exam.scheduledTime || "10:00 AM"}</strong> on <strong>{formatReadableDate(exam.scheduledDate)}</strong>.
                            </span>
                          </div>
                        )}
                      </div>

                      {exam.dueDate && (
                        <span className="text-[11px] font-semibold text-slate-500 bg-white border border-[#E2E8F0] px-2.5 py-1 rounded-md">
                          Due: {exam.dueDate}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {isCompleted ? (
                        <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                          <CheckCircle2 size={16} />
                          <span>Completed and submitted for grading</span>
                        </div>
                      ) : timing.isActive ? (
                        <>
                          {exam.examLink && (
                            <a
                              href={exam.examLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-[#FF5500] hover:bg-[#E04818] text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer animate-pulse"
                            >
                              <Award size={16} />
                              <span>Start Assessment Now</span>
                              <ExternalLink size={14} />
                            </a>
                          )}
                          <button
                            onClick={() => handleMarkCompleted(exam.batchId)}
                            disabled={submittingBatchId === exam.batchId}
                            className="bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#0F172A] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                          >
                            <FileCheck size={16} className="text-emerald-600" />
                            <span>
                              {submittingBatchId === exam.batchId ? "Recording..." : "Mark as Completed"}
                            </span>
                          </button>
                        </>
                      ) : timing.isEnded ? (
                        <button
                          disabled
                          className="bg-slate-100 border border-slate-200 text-slate-400 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-not-allowed"
                        >
                          <Clock size={15} />
                          <span>Assessment Window Closed</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-slate-100 border border-slate-200 text-slate-400 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-not-allowed"
                        >
                          <Lock size={15} />
                          <span>
                            Locked: Opens on {formatReadableDate(exam.scheduledDate)} at {exam.scheduledTime || "10:00 AM"}
                          </span>
                        </button>
                      )}
                    </div>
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
