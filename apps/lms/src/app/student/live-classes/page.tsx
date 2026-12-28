"use client";

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getStudentLiveClasses } from "@/lib/api";
import {
  Search,
  ChevronDown,
  Video,
  Menu,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Clock,
  Calendar as CalendarIcon,
  RefreshCw,
  ExternalLink,
  Lock,
} from "lucide-react";

export interface StudentClassRecord {
  id: string;
  title: string;
  courseId?: string | null;
  courseTitle?: string;
  mentorId?: string;
  mentorName?: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // e.g. "11:00 AM"
  durationMinutes?: number;
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  batch?: string;
  status?: string;
  createdAt?: number;
}

export function toLocalDateString(year: number, monthIndex: number, day: number): string {
  const y = String(year);
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayLocalDateString(): string {
  const now = new Date();
  return toLocalDateString(now.getFullYear(), now.getMonth(), now.getDate());
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return "";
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

export function deduplicateLiveClasses(list: StudentClassRecord[]): StudentClassRecord[] {
  const seen = new Set<string>();
  return list.filter((c) => {
    const normCourse = (c.courseTitle || c.courseId || "").trim().toLowerCase();
    const normTitle = (c.title || "").trim().toLowerCase();
    const normDate = (c.scheduledDate || "").split("T")[0].trim().toLowerCase();
    const normTime = (c.scheduledTime || "").trim().toLowerCase();
    const sig = `${normCourse}__${normTitle}__${normDate}__${normTime}`;
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  });
}

export function parseSessionTiming(
  scheduledDate: string,
  scheduledTime: string,
  durationMinutes: number = 60
): {
  startTime: Date | null;
  endTime: Date | null;
  isUpcoming: boolean;
  isActive: boolean;
  isEnded: boolean;
  formattedRange: string;
} {
  if (!scheduledDate) {
    return { startTime: null, endTime: null, isUpcoming: false, isActive: false, isEnded: false, formattedRange: "" };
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

  let hours = 20;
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
    hours = isNaN(h) ? 20 : h;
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

export default function StudentLiveClasses() {
  const [activeTab, setActiveTab] = useState<"Upcoming" | "My calendar" | "Recordings">("Upcoming");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [classes, setClasses] = useState<StudentClassRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dynamic Calendar State (Zero timezone shift)
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => getTodayLocalDateString());
  const [filterByDate, setFilterByDate] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const data = await getStudentLiveClasses();
      if (Array.isArray(data)) {
        setClasses(deduplicateLiveClasses(data));
      }
    } catch (err) {
      console.error("Failed to fetch student live classes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await getStudentLiveClasses();
        if (!ignore) {
          if (Array.isArray(data)) {
            setClasses(deduplicateLiveClasses(data));
          }
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to fetch student live classes:", err);
          setLoading(false);
        }
      }
    }
    load();
    const interval = setInterval(load, 15000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      ignore = true;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  // Distinct courses for filter
  const distinctCourses = useMemo(() => {
    const set = new Set<string>();
    classes.forEach((c) => {
      if (c.courseTitle) set.add(c.courseTitle);
    });
    return Array.from(set);
  }, [classes]);

  // Filtered list
  const filteredClasses = useMemo(() => {
    return classes.filter((c) => {
      if (activeTab === "Recordings") {
        if (c.status !== "COMPLETED" && !c.meetingLink?.includes("recording")) {
          return false;
        }
      }

      if (courseFilter !== "ALL" && c.courseTitle !== courseFilter) {
        return false;
      }
      if (filterByDate && selectedDateStr) {
        if (c.scheduledDate.split("T")[0] !== selectedDateStr) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          c.title.toLowerCase().includes(q) ||
          (c.courseTitle || "").toLowerCase().includes(q) ||
          (c.mentorName || "").toLowerCase().includes(q) ||
          (c.meetingId || "").includes(q) ||
          c.scheduledDate.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [classes, activeTab, courseFilter, filterByDate, selectedDateStr, searchQuery]);

  // Classes on selected date specifically
  const selectedDateClasses = useMemo(() => {
    return classes.filter((c) => c.scheduledDate.split("T")[0] === selectedDateStr);
  }, [classes, selectedDateStr]);

  // Calendar calculation
  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1, 12, 0, 0);
    const lastDay = new Date(currentYear, currentMonth + 1, 0, 12, 0, 0);

    let startDayIdx = firstDay.getDay() - 1;
    if (startDayIdx === -1) startDayIdx = 6;

    const totalDays = lastDay.getDate();
    const prevMonthDays = new Date(currentYear, currentMonth, 0, 12, 0, 0).getDate();

    const days: Array<{
      dayNumber: number;
      dateString: string;
      isCurrentMonth: boolean;
      hasSession: boolean;
      count: number;
    }> = [];

    // Leading days
    for (let i = startDayIdx - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevDate = new Date(currentYear, currentMonth - 1, d, 12, 0, 0);
      const str = toLocalDateString(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate());
      const count = classes.filter((c) => c.scheduledDate.split("T")[0] === str).length;
      days.push({ dayNumber: d, dateString: str, isCurrentMonth: false, hasSession: count > 0, count });
    }

    // Days in current month
    for (let d = 1; d <= totalDays; d++) {
      const str = toLocalDateString(currentYear, currentMonth, d);
      const count = classes.filter((c) => c.scheduledDate.split("T")[0] === str).length;
      days.push({ dayNumber: d, dateString: str, isCurrentMonth: true, hasSession: count > 0, count });
    }

    // Trailing days
    const totalSlots = days.length <= 35 ? 35 : 42;
    const remaining = totalSlots - days.length;
    for (let d = 1; d <= remaining; d++) {
      const nextDate = new Date(currentYear, currentMonth + 1, d, 12, 0, 0);
      const str = toLocalDateString(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
      const count = classes.filter((c) => c.scheduledDate.split("T")[0] === str).length;
      days.push({ dayNumber: d, dateString: str, isCurrentMonth: false, hasSession: count > 0, count });
    }

    return days;
  }, [currentYear, currentMonth, classes]);

  const copyCred = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectCalendarDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setFilterByDate(true);
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#FAFAFA] font-outfit overflow-hidden text-[#0F172A]">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 lg:ml-[260px] flex flex-col pb-24 lg:pb-8">
        <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-5 sm:gap-6">
          {/* Header without subtitle */}
          <div className="flex items-center justify-between gap-2.5 sm:gap-4 shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-xl sm:text-3xl font-black text-[#0F172A] leading-tight truncate">
                Live Classes
              </h1>
            </div>

            <button
              onClick={fetchClasses}
              disabled={loading}
              className="bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-gray-50 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span className="sm:hidden">Refresh</span>
              <span className="hidden sm:inline">Refresh Schedule</span>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-6 sm:gap-8 border-b border-[#E9E9E9] shrink-0 overflow-x-auto no-scrollbar">
            {(["Upcoming", "My calendar", "Recordings"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTab === tab
                    ? "border-[#FF5500] text-[#0F172A]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* TOP SECTION: 2-COLUMN GRID (CALENDAR ON LEFT, SESSIONS ON RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
            {/* LEFT: CALENDAR (Spans 7 cols on desktop) */}
            <div className="lg:col-span-7 xl:col-span-7 bg-white border border-[#E2E8F0] rounded-[20px] p-3.5 sm:p-7 shadow-sm flex flex-col justify-between min-w-0">
              {/* Calendar Header without subtitle */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <h2 className="text-lg sm:text-2xl font-black text-[#0F172A] tracking-tight">
                  {monthNames[currentMonth]} {currentYear}
                </h2>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCalendarDate(new Date(currentYear, currentMonth - 1, 1, 12, 0, 0))}
                    className="p-1.5 sm:p-2 text-gray-600 hover:text-[#0F172A] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer border border-[#E2E8F0]"
                    title="Previous month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => {
                      const now = new Date();
                      setCalendarDate(now);
                      setSelectedDateStr(getTodayLocalDateString());
                    }}
                    className="text-xs font-bold text-[#FF5500] hover:bg-orange-50 border border-[#FFD8C9] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setCalendarDate(new Date(currentYear, currentMonth + 1, 1, 12, 0, 0))}
                    className="p-1.5 sm:p-2 text-gray-600 hover:text-[#0F172A] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer border border-[#E2E8F0]"
                    title="Next month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Calendar Days Grid */}
              <div className="w-full">
                {/* Day Headers */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-[#94A3B8] pb-2 border-b border-gray-100">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, idx) => (
                    <span key={idx} className="py-1 tracking-wider uppercase text-[10px] sm:text-[11px]">
                      {d}
                    </span>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2">
                  {calendarDays.map((item, idx) => {
                    const isSelected = item.dateString === selectedDateStr;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectCalendarDate(item.dateString)}
                        className={`relative aspect-square max-h-12 sm:max-h-14 w-full rounded-2xl flex flex-col items-center justify-center text-xs sm:text-sm font-bold transition-all cursor-pointer p-0.5 sm:p-1 ${
                          isSelected
                            ? "bg-[#FF5500] text-white shadow-md scale-[1.03]"
                            : item.isCurrentMonth
                            ? "text-[#0F172A] hover:bg-orange-50/80 hover:text-[#FF5500]"
                            : "text-[#CBD5E1] hover:bg-gray-50"
                        }`}
                        title={`${formatReadableDate(item.dateString)}${item.hasSession ? ` (${item.count} classes)` : ""} - Click to filter`}
                      >
                        <span>{item.dayNumber}</span>
                        {item.hasSession && (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            <span
                              className={`size-1.5 rounded-full ${
                                isSelected ? "bg-white" : "bg-[#FF5500]"
                              }`}
                            />
                            {item.count > 1 && (
                              <span
                                className={`text-[9px] sm:text-[10px] leading-none ${
                                  isSelected ? "text-white" : "text-[#FF5500]"
                                }`}
                              >
                                {item.count}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calendar Footer */}
              <div className="border-t border-[#E2E8F0] mt-4 pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#64748B]">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="size-2 rounded-full bg-[#FF5500]" />
                    <span>Scheduled live session</span>
                  </span>
                  <span className="text-[#94A3B8]">|</span>
                  <span className="font-semibold text-[#0F172A]">
                    Selected: <span className="text-[#FF5500] font-bold">{formatReadableDate(selectedDateStr)}</span>
                  </span>
                </div>

                {filterByDate && (
                  <button
                    onClick={() => setFilterByDate(false)}
                    className="text-xs font-bold text-[#FF5500] hover:underline cursor-pointer"
                  >
                    Show all dates
                  </button>
                )}
              </div>
            </div>

            {/* RIGHT: SESSIONS ON SELECTED DATE (Spans 5 cols on desktop) */}
            <div className="lg:col-span-5 xl:col-span-5 bg-white border border-[#E2E8F0] rounded-[20px] p-4 sm:p-6 shadow-sm flex flex-col gap-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-gray-100">
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] min-w-0">
                  Classes on {formatReadableDate(selectedDateStr)}
                </h3>
                <span className="text-xs font-bold text-[#FF5500] bg-[#FFF0EA] px-3 py-1 rounded-full shrink-0">
                  {selectedDateClasses.length} Scheduled
                </span>
              </div>

              {selectedDateClasses.length > 0 ? (
                <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
                  {selectedDateClasses.map((item) => {
                    const joinUrl = item.meetingLink || "";
                    const timing = parseSessionTiming(item.scheduledDate, item.scheduledTime, item.durationMinutes || 60);

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[14px] flex flex-col justify-between gap-3 hover:bg-gray-50 transition-colors"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                            <span className="text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2 py-0.5 rounded-full line-clamp-1 min-w-0">
                              {item.courseTitle || "Course Track"}
                            </span>
                            <span className="text-xs font-semibold text-[#64748B] shrink-0">
                              {item.scheduledTime}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#0F172A] mt-1.5 line-clamp-1">
                            {item.title}
                          </h4>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {item.durationMinutes || 60} mins • Mentor: {item.mentorName || "Assigned"}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">
                          {timing.isActive && joinUrl ? (
                            <>
                              <a
                                href={joinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-[#FF5500] hover:bg-[#E04818] text-white text-xs font-bold px-4 py-1.5 rounded-[8px] flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Video size={13} />
                                <span>Join Live Now</span>
                                <ExternalLink size={12} />
                              </a>
                              <button
                                onClick={() => copyCred(joinUrl, item.id)}
                                className="text-xs font-semibold text-[#475569] hover:text-[#0F172A] flex items-center gap-1 cursor-pointer"
                              >
                                {copiedId === item.id ? <Check size={12} className="text-[#10B981]" /> : <Copy size={12} />}
                                <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                              </button>
                            </>
                          ) : timing.isEnded ? (
                            <span className="text-xs text-slate-400 font-bold bg-slate-100 px-3 py-1 rounded-[6px]">
                              Concluded
                            </span>
                          ) : (
                            <span className="bg-slate-100 border border-slate-200 text-slate-500 text-xs font-bold px-3 py-1.5 rounded-[8px] flex items-center gap-1.5 cursor-not-allowed">
                              <Lock size={12} className="text-slate-400" />
                              <span>Opens at {item.scheduledTime}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-[#94A3B8] flex flex-col items-center justify-center gap-2">
                  <p>No classes scheduled for {formatReadableDate(selectedDateStr)}.</p>
                  <button
                    onClick={() => setFilterByDate(false)}
                    className="text-[#FF5500] font-bold hover:underline cursor-pointer"
                  >
                    View all upcoming classes
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM SECTION: ALL SCHEDULED CLASSES & FILTER (FULL WIDTH) */}
          <div className="w-full bg-white border border-[#E2E8F0] rounded-[20px] p-4 sm:p-7 shadow-sm flex flex-col gap-5 min-w-0">
            {/* Search & Course Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search live classes, topics, mentors..."
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#FF5500] transition-colors font-medium"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px] sm:flex-initial">
                  <select
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="w-full max-w-full sm:w-auto bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 pr-8 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#475569] cursor-pointer appearance-none outline-none focus:border-[#FF5500]"
                  >
                    <option value="ALL">All Enrolled Courses</option>
                    {distinctCourses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {filterByDate && (
                  <button
                    onClick={() => setFilterByDate(false)}
                    className="bg-[#FFF0EA] text-[#FF5500] hover:bg-[#FFE2D6] px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight min-w-0">
                {filterByDate
                  ? `Live Classes on ${formatReadableDate(selectedDateStr)}`
                  : "All Scheduled Live Classes"}
              </h2>
              <span className="text-xs font-bold text-[#FF5500] bg-[#FFF0EA] px-3 py-1 rounded-full shrink-0">
                {filteredClasses.length} Scheduled
              </span>
            </div>

            {filteredClasses.length > 0 ? (
              <div className="flex flex-col gap-4">
                {filteredClasses.map((item) => {
                  const joinUrl = item.meetingLink || "";
                  const timing = parseSessionTiming(item.scheduledDate, item.scheduledTime, item.durationMinutes || 60);

                  return (
                    <div
                      key={item.id}
                      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[18px] p-4 sm:p-6 shadow-2xs hover:border-[#FFB799] transition-all flex flex-col gap-4"
                    >
                      {/* Top Row: Course Tag & Status */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex-1">
                          <span className="inline-block text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2.5 py-0.5 rounded-full mb-1.5">
                            {item.courseTitle || "Enrolled Course"}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#475569] mt-1.5 flex items-center gap-2 flex-wrap font-medium">
                            <span className="flex items-center gap-1 text-[#0F172A] font-bold">
                              <CalendarIcon size={13} className="text-[#FF5500]" />
                              <span>{formatReadableDate(item.scheduledDate)}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-bold text-[#0F172A]">
                              <Clock size={13} className="text-[#FF5500]" />
                              <span>{item.scheduledTime}</span>
                            </span>
                            <span>•</span>
                            <span>{item.durationMinutes || 60} mins</span>
                            <span>•</span>
                            <span>Mentor: {item.mentorName || "Assigned Mentor"}</span>
                          </p>
                        </div>

                        {timing.isActive ? (
                          <span className="inline-flex items-center gap-1.5 text-[#10B981] font-bold text-xs bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-full w-fit shrink-0">
                            <span className="size-2 rounded-full bg-[#10B981] animate-ping" />
                            <span>Live Now</span>
                          </span>
                        ) : timing.isEnded ? (
                          <span className="inline-flex items-center gap-1.5 text-slate-600 font-bold text-xs bg-slate-100 border border-slate-200 px-3 py-1 rounded-full w-fit shrink-0">
                            <Clock size={12} className="text-slate-500" />
                            <span>Class Concluded</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-amber-700 font-bold text-xs bg-amber-50 border border-amber-200 px-3 py-1 rounded-full w-fit shrink-0">
                            <Lock size={12} className="text-amber-600" />
                            <span>Opens at {item.scheduledTime}</span>
                          </span>
                        )}
                      </div>

                      {/* Credentials Box */}
                      {timing.isActive ? (
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                            <div>
                              <span className="text-[#64748B] block text-[10px] uppercase font-bold">
                                Meeting ID
                              </span>
                              <span className="font-mono font-bold text-[#0F172A] text-xs sm:text-sm">
                                {item.meetingId || "Available in Link"}
                              </span>
                            </div>
                            {item.passcode && (
                              <div>
                                <span className="text-[#64748B] block text-[10px] uppercase font-bold">
                                  Passcode
                                </span>
                                <span className="font-mono font-bold text-[#0F172A] text-xs sm:text-sm">
                                  {item.passcode}
                                </span>
                              </div>
                            )}
                            {item.batch && (
                              <div>
                                <span className="text-[#64748B] block text-[10px] uppercase font-bold">
                                  Batch
                                </span>
                                <span className="font-semibold text-[#0F172A] text-xs sm:text-sm">
                                  {item.batch}
                                </span>
                              </div>
                            )}
                          </div>

                          {joinUrl && (
                            <button
                              onClick={() => copyCred(joinUrl, item.id)}
                              className="w-full sm:w-auto justify-center text-xs font-bold text-[#475569] hover:text-[#0F172A] flex items-center gap-1.5 bg-[#F8FAFC] border border-[#CBD5E1] px-3 py-2 sm:py-1.5 rounded-lg shadow-xs cursor-pointer"
                            >
                              {copiedId === item.id ? (
                                <Check size={13} className="text-[#10B981]" />
                              ) : (
                                <Copy size={13} />
                              )}
                              <span>{copiedId === item.id ? "Link Copied" : "Copy Meeting Link"}</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 text-slate-500 font-medium">
                            <Lock size={15} className="text-slate-400 shrink-0" />
                            <span>
                              {timing.isEnded
                                ? "This live class session has concluded. Meeting room is closed."
                                : `Meeting credentials & link unlock exactly at ${item.scheduledTime} on ${formatReadableDate(item.scheduledDate)}.`}
                            </span>
                          </div>
                          {item.batch && (
                            <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                              Batch: {item.batch}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Join Action Button */}
                      <div className="flex items-center gap-3 pt-1">
                        {timing.isActive && joinUrl ? (
                          <a
                            href={joinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto bg-[#FF5500] hover:bg-[#E04818] text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Video size={16} />
                            <span>Join Live Class Now</span>
                            <ExternalLink size={14} />
                          </a>
                        ) : timing.isEnded ? (
                          <button
                            disabled
                            className="w-full sm:w-auto bg-slate-100 border border-slate-200 text-slate-400 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed"
                          >
                            <Clock size={15} />
                            <span>Class Concluded</span>
                          </button>
                        ) : (
                          <button
                            disabled
                            className="w-full sm:w-auto bg-slate-100 border border-slate-200 text-slate-400 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed text-center whitespace-normal leading-snug"
                          >
                            <Lock size={15} className="shrink-0" />
                            <span>Locked: Opens on {formatReadableDate(item.scheduledDate)} at {item.scheduledTime}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[20px] p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3">
                <div className="size-14 rounded-full bg-[#FFF0EA] text-[#FF5500] flex items-center justify-center">
                  <CalendarIcon size={24} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  {filterByDate
                    ? `No Live Classes Scheduled for ${formatReadableDate(selectedDateStr)}`
                    : "No Live Classes Scheduled"}
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] max-w-md">
                  {filterByDate
                    ? "No live classes scheduled on this date. Pick another date or view all."
                    : "Live classes scheduled by mentors will appear here with instant join links."}
                </p>
                {filterByDate && (
                  <button
                    onClick={() => setFilterByDate(false)}
                    className="mt-2 bg-[#FF5500] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    View All Scheduled Classes
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
