"use client";

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorLiveClasses,
  scheduleMentorLiveClass,
  deleteMentorLiveClass,
  getMentorCourses,
} from "@/lib/api";
import {
  Menu,
  Search,
  ChevronDown,
  Video,
  Copy,
  Check,
  Calendar as CalendarIcon,
  Clock,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Share2,
  X,
  Plus,
  RefreshCw,
  Link2,
} from "lucide-react";

export interface LiveClassItem {
  id: string;
  title: string;
  courseId?: string | null;
  courseTitle?: string;
  mentorId?: string;
  mentorName?: string;
  scheduledDate: string; // YYYY-MM-DD or formatted string
  scheduledTime: string; // e.g. "12:00 PM"
  durationMinutes?: number;
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  batch?: string;
  status?: string;
  recordSession?: boolean;
  createdAt?: number;
}

export interface MentorCourseOption {
  id: string;
  courseId: string;
  title: string;
  subCourseName?: string;
  students?: number;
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

export default function MentorLiveClassesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<LiveClassItem[]>([]);
  const [courses, setCourses] = useState<MentorCourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>("ALL");

  // Calendar State
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => getTodayLocalDateString());
  const [filterBySelectedDate, setFilterBySelectedDate] = useState(false);

  // Modal Visibility: Schedule a Live Class (Image 2)
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  // Schedule Form State
  const [title, setTitle] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [sessionDate, setSessionDate] = useState<string>(() => getTodayLocalDateString());
  const [sessionTime, setSessionTime] = useState("11:00 AM");
  const [duration, setDuration] = useState("60");
  const [batch, setBatch] = useState("All Batches");
  const [meetingLink, setMeetingLink] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [passcode, setPasscode] = useState("");
  const [recordSession, setRecordSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Invitation Card Modal State (Image 4)
  const [activeInviteModal, setActiveInviteModal] = useState<LiveClassItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedPasscode, setCopiedPasscode] = useState(false);
  const [nextCardCopied, setNextCardCopied] = useState(false);

  // Initial load
  useEffect(() => {
    let ignore = false;
    async function loadData() {
      try {
        const [classesData, coursesData] = await Promise.all([
          getMentorLiveClasses().catch(() => []),
          getMentorCourses().catch(() => []),
        ]);
        if (!ignore) {
          if (Array.isArray(classesData)) {
            setSessions(classesData);
          }
          if (Array.isArray(coursesData)) {
            const mappedCourses: MentorCourseOption[] = coursesData.map(
              (c: { id?: string; courseId?: string; title?: string; name?: string; subCourseName?: string; students?: number }) => ({
                id: c.id || c.courseId || "",
                courseId: c.courseId || c.id || "",
                title: c.title || c.name || "Assigned Course",
                subCourseName: c.subCourseName,
                students: typeof c.students === "number" ? c.students : 0,
              })
            );
            setCourses(mappedCourses);
            if (mappedCourses.length > 0) {
              setSelectedCourseId((prev) => prev || mappedCourses[0].id);
            }
          }
          setLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Failed to load mentor live classes:", err);
          setLoading(false);
        }
      }
    }
    loadData();
    return () => {
      ignore = true;
    };
  }, []);

  const refreshData = async () => {
    setLoading(true);
    try {
      const [classesData, coursesData] = await Promise.all([
        getMentorLiveClasses().catch(() => []),
        getMentorCourses().catch(() => []),
      ]);
      if (Array.isArray(classesData)) setSessions(classesData);
      if (Array.isArray(coursesData)) {
        const mapped: MentorCourseOption[] = coursesData.map(
          (c: { id?: string; courseId?: string; title?: string; name?: string; subCourseName?: string; students?: number }) => ({
            id: c.id || c.courseId || "",
            courseId: c.courseId || c.id || "",
            title: c.title || c.name || "Assigned Course",
            subCourseName: c.subCourseName,
            students: typeof c.students === "number" ? c.students : 0,
          })
        );
        setCourses(mapped);
      }
    } catch (err) {
      console.error("Failed to refresh live classes:", err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Helper when mentor pastes the meeting link
  const handleMeetingLinkChange = (urlStr: string) => {
    setMeetingLink(urlStr);
    try {
      if (urlStr.includes("/meeting/")) {
        const parsed = new URL(urlStr);
        const segments = parsed.pathname.split("/meeting/");
        if (segments[1]) {
          const idCandidate = segments[1].split("/")[0].split("?")[0];
          if (idCandidate && !meetingId) setMeetingId(idCandidate);
        }
        const pwd = parsed.searchParams.get("pwd") || parsed.searchParams.get("passcode");
        if (pwd && !passcode) setPasscode(pwd);
      }
    } catch {
      // Raw string pasted
    }
  };

  // Open the schedule modal pre-configured for a date
  const handleOpenScheduleModal = (targetDate?: string) => {
    if (targetDate) {
      setSessionDate(targetDate);
    } else {
      setSessionDate(selectedDateStr || getTodayLocalDateString());
    }
    setIsScheduleModalOpen(true);
  };

  // Submit new session
  const handleScheduleSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Please enter a session title.");
      return;
    }
    if (!sessionDate) {
      showToast("Please select a session date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedCourse = courses.find((c) => c.id === selectedCourseId);
      const chosenCourseTitle = selectedCourse ? selectedCourse.title : "Allotted Course";

      const finalMeetingLink = meetingLink.trim();

      const payload = {
        title: title.trim(),
        courseId: selectedCourse?.courseId || selectedCourseId || null,
        courseTitle: chosenCourseTitle,
        scheduledDate: sessionDate,
        scheduledTime: sessionTime.trim() || "11:00 AM",
        durationMinutes: parseInt(duration, 10) || 60,
        meetingLink: finalMeetingLink,
        meetingId: meetingId.trim(),
        passcode: passcode.trim(),
        batch: batch.trim() || "All Batches",
        recordSession,
        status: "SCHEDULED",
      };

      const res = await scheduleMentorLiveClass(payload);

      const createdItem: LiveClassItem = {
        id: res.id || res._id || String(Date.now()),
        ...payload,
        createdAt: Date.now(),
      };

      setSessions((prev) => [createdItem, ...prev]);
      setTitle("");
      setMeetingLink("");
      setMeetingId("");
      setPasscode("");
      setIsScheduleModalOpen(false);
      showToast("Live class scheduled & broadcasted to students & admin!");

      // Open Image-4 modal immediately for easy link copying
      setActiveInviteModal(createdItem);
    } catch (err) {
      console.error("Scheduling error:", err);
      showToast("Failed to schedule session. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete / cancel session
  const handleDeleteSession = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm("Are you sure you want to cancel this scheduled live session?")) {
      return;
    }
    try {
      await deleteMentorLiveClass(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeInviteModal?.id === id) {
        setActiveInviteModal(null);
      }
      showToast("Live session cancelled and removed.");
    } catch (err) {
      console.error("Delete error:", err);
      showToast("Failed to cancel live session.");
    }
  };

  // Copy helper
  const copyToClipboard = (text: string, type: "link" | "id" | "passcode" | "next") => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    if (type === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else if (type === "id") {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else if (type === "passcode") {
      setCopiedPasscode(true);
      setTimeout(() => setCopiedPasscode(false), 2000);
    } else if (type === "next") {
      setNextCardCopied(true);
      setTimeout(() => setNextCardCopied(false), 2000);
    }
  };

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (selectedCourseFilter !== "ALL") {
        const matchesCourse =
          s.courseId === selectedCourseFilter ||
          s.courseTitle?.toLowerCase().includes(selectedCourseFilter.toLowerCase());
        if (!matchesCourse) return false;
      }
      if (filterBySelectedDate && selectedDateStr) {
        const sessionDateOnly = s.scheduledDate.split("T")[0];
        if (sessionDateOnly !== selectedDateStr) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          s.title.toLowerCase().includes(q) ||
          (s.courseTitle || "").toLowerCase().includes(q) ||
          (s.meetingId || "").includes(q) ||
          s.scheduledDate.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [sessions, selectedCourseFilter, filterBySelectedDate, selectedDateStr, searchQuery]);

  // Next upcoming session
  const nextSession = useMemo(() => {
    if (sessions.length === 0) return null;
    const sorted = [...sessions].sort((a, b) => {
      const aTime = new Date(`${a.scheduledDate} ${a.scheduledTime || "00:00"}`).getTime() || a.createdAt || 0;
      const bTime = new Date(`${b.scheduledDate} ${b.scheduledTime || "00:00"}`).getTime() || b.createdAt || 0;
      return aTime - bTime;
    });
    return sorted[0];
  }, [sessions]);

  // Calendar Calculation
  const currentYear = calendarDate.getFullYear();
  const currentMonth = calendarDate.getMonth();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1, 12, 0, 0);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0, 12, 0, 0);

    let startingDayIndex = firstDayOfMonth.getDay() - 1;
    if (startingDayIndex === -1) startingDayIndex = 6;

    const totalDaysInMonth = lastDayOfMonth.getDate();
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0, 12, 0, 0).getDate();

    const days: Array<{
      dayNumber: number;
      dateString: string;
      isCurrentMonth: boolean;
      hasSession: boolean;
      sessionCount: number;
    }> = [];

    // Leading days
    for (let i = startingDayIndex - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const prevDate = new Date(currentYear, currentMonth - 1, d, 12, 0, 0);
      const dateStr = toLocalDateString(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate());
      const count = sessions.filter((s) => s.scheduledDate.split("T")[0] === dateStr).length;
      days.push({
        dayNumber: d,
        dateString: dateStr,
        isCurrentMonth: false,
        hasSession: count > 0,
        sessionCount: count,
      });
    }

    // Days in current month
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const dateStr = toLocalDateString(currentYear, currentMonth, d);
      const count = sessions.filter((s) => s.scheduledDate.split("T")[0] === dateStr).length;
      days.push({
        dayNumber: d,
        dateString: dateStr,
        isCurrentMonth: true,
        hasSession: count > 0,
        sessionCount: count,
      });
    }

    // Trailing days
    const totalSlots = days.length <= 35 ? 35 : 42;
    const remainingSlots = totalSlots - days.length;
    for (let d = 1; d <= remainingSlots; d++) {
      const nextDate = new Date(currentYear, currentMonth + 1, d, 12, 0, 0);
      const dateStr = toLocalDateString(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate());
      const count = sessions.filter((s) => s.scheduledDate.split("T")[0] === dateStr).length;
      days.push({
        dayNumber: d,
        dateString: dateStr,
        isCurrentMonth: false,
        hasSession: count > 0,
        sessionCount: count,
      });
    }

    return days;
  }, [currentYear, currentMonth, sessions]);

  const handlePrevMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth - 1, 1, 12, 0, 0));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(currentYear, currentMonth + 1, 1, 12, 0, 0));
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setFilterBySelectedDate(true);
    handleOpenScheduleModal(dateStr);
  };

  // Sessions on currently selected date
  const selectedDateSessions = useMemo(() => {
    return sessions.filter((s) => s.scheduledDate.split("T")[0] === selectedDateStr);
  }, [sessions, selectedDateStr]);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F8FAFC] font-outfit flex text-[#0F172A]">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-gray-700 animate-in fade-in slide-in-from-top-4 duration-200">
            <Check size={18} className="text-[#FF5500]" />
            <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-5 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
                  Live Classes
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleOpenScheduleModal()}
                className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[10px] transition-all shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Plus size={16} />
                <span>Schedule Session</span>
              </button>
              <button
                onClick={refreshData}
                disabled={loading}
                title="Refresh sessions"
                className="size-10 bg-white border border-[#E2E8F0] rounded-[10px] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
              >
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Body - Utilizing Full Available Width (Left & Right Spaces) */}
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 w-full max-w-[1600px] mx-auto">
          {/* TOP ROW: CALENDAR (LEFT) & SESSIONS ON DATE (RIGHT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
            {/* LEFT: CALENDAR (Spans 7 cols on desktop) */}
            <div className="lg:col-span-7 xl:col-span-7 bg-white border border-[#E2E8F0] rounded-[20px] p-5 sm:p-7 shadow-sm flex flex-col justify-between">
              {/* Calendar Header */}
              <div className="flex items-center justify-between gap-3 pb-3">
                <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
                  {monthNames[currentMonth]} {currentYear}
                </h2>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handlePrevMonth}
                    className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-xl transition-colors cursor-pointer border border-[#E2E8F0]"
                    title="Previous month"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => {
                      const now = new Date();
                      setCalendarDate(now);
                      setSelectedDateStr(getTodayLocalDateString());
                    }}
                    className="text-xs font-bold text-[#FF5500] hover:bg-orange-50 border border-[#FFD8C9] px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    onClick={handleNextMonth}
                    className="p-2 text-gray-600 hover:text-black hover:bg-gray-100 rounded-xl transition-colors cursor-pointer border border-[#E2E8F0]"
                    title="Next month"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="w-full">
                {/* Weekday Names */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-[#94A3B8] pb-2 border-b border-gray-100">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, idx) => (
                    <span key={idx} className="py-1 tracking-wider uppercase text-[10px] sm:text-[11px]">
                      {d}
                    </span>
                  ))}
                </div>

                {/* Day Buttons */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2">
                  {calendarDays.map((item, idx) => {
                    const isSelected = item.dateString === selectedDateStr;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectDate(item.dateString)}
                        className={`relative aspect-square max-h-12 sm:max-h-14 w-full rounded-2xl flex flex-col items-center justify-center text-xs sm:text-sm font-bold transition-all cursor-pointer p-0.5 sm:p-1 ${
                          isSelected
                            ? "bg-[#FF5500] text-white shadow-md scale-[1.03]"
                            : item.isCurrentMonth
                            ? "text-[#0F172A] hover:bg-orange-50/80 hover:text-[#FF5500]"
                            : "text-[#CBD5E1] hover:bg-gray-50"
                        }`}
                        title={`${formatReadableDate(item.dateString)} - Click to schedule`}
                      >
                        <span>{item.dayNumber}</span>
                        {item.hasSession && (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            <span
                              className={`size-1.5 rounded-full ${
                                isSelected ? "bg-white" : "bg-[#FF5500]"
                              }`}
                            />
                            {item.sessionCount > 1 && (
                              <span
                                className={`text-[9px] sm:text-[10px] leading-none ${
                                  isSelected ? "text-white" : "text-[#FF5500]"
                                }`}
                              >
                                {item.sessionCount}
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
              <div className="border-t border-[#E2E8F0] mt-4 pt-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#64748B]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="size-2 rounded-full bg-[#FF5500]" />
                    <span>Scheduled live session</span>
                  </span>
                  <span className="text-[#94A3B8]">|</span>
                  <span className="font-semibold text-[#0F172A]">
                    Active: <span className="text-[#FF5500] font-bold">{formatReadableDate(selectedDateStr)}</span>
                  </span>
                </div>

                <button
                  onClick={() => handleOpenScheduleModal(selectedDateStr)}
                  className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer ml-auto sm:ml-0"
                >
                  <Plus size={15} />
                  <span>Schedule on {formatReadableDate(selectedDateStr)}</span>
                </button>
              </div>
            </div>

            {/* RIGHT: SESSIONS ON SELECTED DATE & NEXT SESSION (Spans 5 cols on desktop) */}
            <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-6">
              {/* SESSIONS ON SELECTED DATE */}
              <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between flex-wrap gap-2 pb-1 border-b border-gray-100">
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Sessions on {formatReadableDate(selectedDateStr)}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#FF5500] bg-[#FFF0EA] px-3 py-1 rounded-full">
                      {selectedDateSessions.length} Scheduled
                    </span>
                    <button
                      onClick={() => handleOpenScheduleModal(selectedDateStr)}
                      className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-1.5 rounded-[10px] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Add Class</span>
                    </button>
                  </div>
                </div>

                {selectedDateSessions.length > 0 ? (
                  <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
                    {selectedDateSessions.map((s) => (
                      <div
                        key={s.id}
                        className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[14px] flex flex-col justify-between gap-3 hover:bg-gray-50 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2 py-0.5 rounded-full line-clamp-1">
                              {s.courseTitle || "Allotted Course"}
                            </span>
                            <span className="text-xs font-semibold text-[#64748B] shrink-0">
                              {s.scheduledTime}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#0F172A] mt-1.5 line-clamp-1">
                            {s.title}
                          </h4>
                          <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                            {s.durationMinutes || 60} mins • {s.batch || "All Batches"}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                          {s.meetingLink && (
                            <a
                              href={s.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold px-3 py-1.5 rounded-[8px] flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Video size={13} />
                              <span>Join</span>
                            </a>
                          )}
                          <button
                            onClick={() => setActiveInviteModal(s)}
                            className="bg-white hover:bg-gray-100 border border-[#E2E8F0] text-[#0F172A] text-xs font-bold px-3 py-1.5 rounded-[8px] flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Share2 size={13} className="text-[#FF5500]" />
                            <span>Invite</span>
                          </button>
                          <button
                            onClick={(e) => handleDeleteSession(s.id, e)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-[8px] transition-colors ml-auto cursor-pointer"
                            title="Cancel this session"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-[#94A3B8] flex flex-col items-center justify-center gap-2">
                    <p>No sessions scheduled for {formatReadableDate(selectedDateStr)}.</p>
                    <button
                      onClick={() => handleOpenScheduleModal(selectedDateStr)}
                      className="text-[#FF5500] font-bold hover:underline cursor-pointer"
                    >
                      + Click to schedule a class for {formatReadableDate(selectedDateStr)}
                    </button>
                  </div>
                )}
              </div>

              {/* NEXT UPCOMING SESSION HIGHLIGHT */}
              {nextSession && (
                <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-5 sm:p-6 shadow-sm flex flex-col gap-3 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#0F172A]">Next upcoming session</h3>
                    <span className="bg-[#FFF0EA] text-[#FF5500] text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
                      <span className="size-1.5 rounded-full bg-[#FF5500] animate-pulse" />
                      <span>{nextSession.status || "Scheduled"}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-[#0F172A] tracking-tight line-clamp-1">
                      {nextSession.title}
                    </h4>
                    <p className="text-xs text-[#475569] mt-1 font-medium flex items-center gap-2 flex-wrap">
                      <span className="text-[#FF5500] font-bold">
                        {formatReadableDate(nextSession.scheduledDate)} · {nextSession.scheduledTime}
                      </span>
                      <span>•</span>
                      <span>{nextSession.durationMinutes || 60} mins</span>
                      {nextSession.batch && (
                        <>
                          <span>•</span>
                          <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-semibold">
                            {nextSession.batch}
                          </span>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      Course •{" "}
                      <span className="font-bold text-[#0F172A]">
                        {nextSession.courseTitle || "Allotted Course"}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {nextSession.meetingLink && (
                      <a
                        href={nextSession.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      >
                        <Video size={14} />
                        <span>Host</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                    <button
                      onClick={() => setActiveInviteModal(nextSession)}
                      className="bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#0F172A] text-xs font-bold px-3 py-2 rounded-[8px] flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Share2 size={14} className="text-[#FF5500]" />
                      <span>Invite</span>
                    </button>
                    {nextSession.meetingLink && (
                      <button
                        onClick={() => copyToClipboard(nextSession.meetingLink || "", "next")}
                        className="bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#475569] text-xs font-semibold px-3 py-2 rounded-[8px] flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        {nextCardCopied ? (
                          <Check size={14} className="text-[#10B981]" />
                        ) : (
                          <Copy size={14} />
                        )}
                        <span>{nextCardCopied ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteSession(nextSession.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-[8px] transition-colors ml-auto cursor-pointer"
                      title="Cancel this session"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM ROW: ALL SCHEDULED SESSIONS & FILTERS (FULL WIDTH) */}
          <div className="w-full bg-white border border-[#E2E8F0] rounded-[20px] p-5 sm:p-7 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              {/* Search Box */}
              <div className="flex-1 bg-white border border-[#E2E8F0] rounded-[10px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-xs">
                <Search size={16} className="text-[#94A3B8] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search live sessions by title, course, or date..."
                  className="w-full text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] bg-transparent outline-none font-medium"
                />
              </div>

              {/* Course Filter Dropdown */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="relative">
                  <select
                    value={selectedCourseFilter}
                    onChange={(e) => setSelectedCourseFilter(e.target.value)}
                    className="bg-white border border-[#E2E8F0] rounded-[10px] pl-3.5 pr-8 py-2.5 text-xs sm:text-sm font-semibold text-[#334155] shadow-xs cursor-pointer appearance-none outline-none focus:border-[#FF5500]"
                  >
                    <option value="ALL">All Courses ({courses.length})</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {filterBySelectedDate && (
                  <button
                    onClick={() => setFilterBySelectedDate(false)}
                    className="bg-[#FFF0EA] text-[#FF5500] hover:bg-[#FFE5DC] text-xs font-bold px-3 py-2.5 rounded-[10px] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Filtered: {selectedDateStr}</span>
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <h3 className="text-base font-bold text-[#0F172A]">Session management</h3>
              <span className="text-xs font-bold text-[#64748B] bg-gray-100 px-3 py-1 rounded-full">
                {filteredSessions.length} record{filteredSessions.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Sessions Table / Cards */}
            <div className="divide-y divide-[#E2E8F0]">
              {filteredSessions.length > 0 ? (
                filteredSessions.map((s) => (
                  <div
                    key={s.id}
                    className="py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/80 transition-colors rounded-lg"
                  >
                    <div className="flex-1 pr-2">
                      <h4 className="font-bold text-sm text-[#0F172A] leading-tight">
                        {s.title}
                      </h4>
                      <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                        {s.courseTitle || "Allotted Course"} • {s.batch || "All Batches"}
                      </p>
                    </div>

                    <div className="text-xs text-[#475569] leading-relaxed shrink-0 flex items-center sm:block gap-3">
                      <p className="font-semibold text-[#0F172A]">
                        {s.scheduledDate} · {s.scheduledTime}
                      </p>
                      <span className="inline-block sm:mt-0.5 text-[11px] font-bold text-[#FF5500] bg-[#FFF0EA] px-2 py-0.2 rounded-full">
                        {s.status || "Scheduled"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs self-end sm:self-auto shrink-0">
                      <button
                        onClick={() => setActiveInviteModal(s)}
                        title="Share Meeting Link &amp; Invitation"
                        className="p-2 text-[#0F172A] hover:text-[#FF5500] hover:bg-orange-50 rounded-[8px] transition-colors cursor-pointer"
                      >
                        <Share2 size={16} />
                      </button>
                      {s.meetingLink && (
                        <a
                          href={s.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Join / Host Session"
                          className="p-2 text-[#0284C7] hover:bg-sky-50 rounded-[8px] transition-colors cursor-pointer"
                        >
                          <Video size={16} />
                        </a>
                      )}
                      <button
                        onClick={(e) => handleDeleteSession(s.id, e)}
                        title="Cancel session"
                        className="p-2 text-red-500 hover:bg-red-50 rounded-[8px] transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-[#94A3B8]">
                  No live sessions match your current filter or search criteria.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* SCHEDULE A LIVE CLASS MODAL (MATCHING IMAGE 2 - VISIBLE ON BUTTON CLICK) */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-[20px] max-w-[850px] w-full shadow-2xl border border-gray-100 overflow-hidden max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-gray-100 flex items-start justify-between gap-3 bg-white shrink-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Schedule a Live Class</h2>
                  <span className="bg-[#FFF0EA] text-[#FF5500] text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#FFD8C9]">
                    <CalendarIcon size={12} />
                    <span>{formatReadableDate(sessionDate)} ({sessionDate})</span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                  Fast scheduling: Select quick topic chips, time, paste your meeting link, and broadcast to students &amp; admin.
                </p>
              </div>
              <button
                onClick={() => setIsScheduleModalOpen(false)}
                className="size-8 rounded-full hover:bg-gray-100 text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleScheduleSession} className="p-4 sm:p-6 overflow-y-auto space-y-4">
              {/* Row 1: Session Title & Linked Course */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#64748B] font-bold">Session title</label>
                    <span className="text-[10px] text-[#94A3B8]">1-click chips below</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Next.js Architecture & Microservices Lab"
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A] placeholder-[#94A3B8]"
                  />
                  {/* Fast Title Suggestions */}
                  <div className="flex items-center gap-1.5 flex-wrap mt-2">
                    {[
                      "Live Q&A & Doubts",
                      "Weekly Masterclass",
                      "Project Code Review",
                      "Hands-on Lab Session",
                      "Exam & Interview Prep",
                    ].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setTitle(chip)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                          title === chip
                            ? "bg-[#FF5500] text-white"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-[#FF5500]"
                        }`}
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <label className="text-[#64748B] font-bold block mb-1">
                    Linked course (Your Allotted Courses)
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A] cursor-pointer"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} {c.subCourseName ? `(${c.subCourseName})` : ""}
                      </option>
                    ))}
                    {courses.length === 0 && (
                      <option value="">General Track (No Specific Course)</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Row 2: Date, Time, Duration & Batch */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <label className="text-[#64748B] font-bold block mb-1">Session Date</label>
                  <input
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A] cursor-pointer"
                  />
                  <span className="block text-[10px] text-[#FF5500] font-semibold mt-1">
                    {formatReadableDate(sessionDate)}
                  </span>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <label className="text-[#64748B] font-bold block mb-1">Start Time</label>
                  <input
                    type="text"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    placeholder="e.g. 11:00 AM"
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A]"
                  />
                  {/* Quick Timing Chips */}
                  <div className="flex items-center gap-1 flex-wrap mt-2">
                    {["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "04:00 PM", "06:00 PM", "08:00 PM"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSessionTime(t)}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                          sessionTime === t
                            ? "bg-[#FF5500] text-white"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-[#FF5500]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <label className="text-[#64748B] font-bold block mb-1">Duration</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A] cursor-pointer"
                  >
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes (1 hour)</option>
                    <option value="90">90 minutes (1.5 hours)</option>
                    <option value="120">120 minutes (2 hours)</option>
                  </select>
                  <div className="flex items-center gap-1 flex-wrap mt-2">
                    {[
                      { l: "30m", v: "30" },
                      { l: "45m", v: "45" },
                      { l: "60m", v: "60" },
                      { l: "90m", v: "90" },
                      { l: "2h", v: "120" },
                    ].map((item) => (
                      <button
                        key={item.v}
                        type="button"
                        onClick={() => setDuration(item.v)}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                          duration === item.v
                            ? "bg-[#FF5500] text-white"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-[#FF5500]"
                        }`}
                      >
                        {item.l}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3 text-xs">
                  <label className="text-[#64748B] font-bold block mb-1">Target Batch</label>
                  <input
                    type="text"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. All Batches"
                    className="w-full bg-transparent outline-none font-bold text-sm text-[#0F172A]"
                  />
                  <div className="flex items-center gap-1 flex-wrap mt-2">
                    {["All Batches", "Batch 2026-A", "Batch 2026-B", "Weekend Track"].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBatch(b)}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors cursor-pointer ${
                          batch === b
                            ? "bg-[#FF5500] text-white"
                            : "bg-white text-gray-700 border border-gray-200 hover:border-[#FF5500]"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Meeting Link, ID & Password */}
              <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Link2 size={16} className="text-[#FF5500]" />
                    <span className="font-bold text-xs sm:text-sm text-[#0F172A]">
                      Meeting Credentials &amp; Access Link
                    </span>
                  </div>
                  <span className="text-[10px] text-[#64748B]">Auto-detects credentials on paste</span>
                </div>

                {/* Direct Meeting Link */}
                <div className="bg-white border border-[#E2E8F0] rounded-[8px] p-2.5 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#64748B] font-bold">
                      Meeting Link (Direct URL for students)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const clip = await navigator.clipboard?.readText();
                            if (clip) handleMeetingLinkChange(clip);
                          } catch {}
                        }}
                        className="text-[10px] font-bold text-[#FF5500] hover:underline cursor-pointer"
                      >
                        Paste from clipboard
                      </button>
                      {meetingLink && (
                        <button
                          type="button"
                          onClick={() => {
                            setMeetingLink("");
                            setMeetingId("");
                            setPasscode("");
                          }}
                          className="text-[10px] text-gray-400 hover:text-red-500 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => handleMeetingLinkChange(e.target.value)}
                    placeholder="e.g. https://meet.google.com/... or https://zoom.us/j/..."
                    className="w-full bg-transparent outline-none font-mono text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8]"
                  />
                </div>

                {/* Meeting ID & Passcode Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-white border border-[#E2E8F0] rounded-[8px] p-2.5 text-xs">
                    <label className="text-[#64748B] font-bold block mb-1">Meeting ID</label>
                    <input
                      type="text"
                      value={meetingId}
                      onChange={(e) => setMeetingId(e.target.value)}
                      placeholder="e.g. 67473904"
                      className="w-full bg-transparent outline-none font-mono font-bold text-sm text-[#0F172A] placeholder-[#94A3B8]"
                    />
                  </div>
                  <div className="bg-white border border-[#E2E8F0] rounded-[8px] p-2.5 text-xs">
                    <label className="text-[#64748B] font-bold block mb-1">Passcode / Password</label>
                    <input
                      type="text"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="e.g. 9RCVCKBQ"
                      className="w-full bg-transparent outline-none font-mono font-bold text-sm text-[#0F172A] placeholder-[#94A3B8]"
                    />
                  </div>
                </div>
              </div>

              {/* Record Toggle */}
              <div className="flex items-center justify-between text-xs pt-1 px-1">
                <div>
                  <p className="font-bold text-[#0F172A]">Record session</p>
                  <p className="text-[#64748B]">
                    Automatically archive video recording and share with enrolled learners.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRecordSession(!recordSession)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    recordSession ? "bg-[#FF5500]" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 ${
                      recordSession ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100 flex-wrap">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-6 py-3 rounded-[10px] transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      <span>Scheduling &amp; Broadcasting...</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={16} />
                      <span>Schedule &amp; Send to Students &amp; Admin</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTitle("");
                    setMeetingLink("");
                    setMeetingId("");
                    setPasscode("");
                    setSessionDate(getTodayLocalDateString());
                    setSessionTime("11:00 AM");
                    setDuration("60");
                    setBatch("All Batches");
                    setRecordSession(true);
                  }}
                  className="bg-white hover:bg-gray-50 border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] text-xs sm:text-sm font-bold px-5 py-3 rounded-[10px] transition-colors cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="bg-transparent hover:bg-gray-100 text-[#94A3B8] hover:text-[#0F172A] text-xs sm:text-sm font-semibold px-4 py-3 rounded-[10px] transition-colors cursor-pointer ml-auto"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MEETING LINK & INVITATION MODAL (EXACTLY MATCHING IMAGE 4) */}
      {activeInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-[20px] max-w-[560px] w-full shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-[12px] bg-[#EBF5FB] border border-[#154360]/20 flex items-center justify-center text-[#154360] shrink-0 shadow-xs">
                  <Share2 size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] leading-tight">
                    Meeting Link &amp; Invitation
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                    Share this link with students to let them join
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveInviteModal(null)}
                className="size-8 rounded-full hover:bg-gray-100 text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Card 1: Direct Meeting Link For Students */}
              <div className="bg-[#F0F7FF] border border-[#BAE6FD] rounded-[16px] p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#0284C7] font-bold text-xs uppercase tracking-wider">
                    <Link2 size={16} />
                    <span>Direct Meeting Link for Students</span>
                  </div>
                  <span className="bg-[#E0F2FE] text-[#0369A1] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    Auto-fills Passcode
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white border border-[#CBD5E1] rounded-[10px] px-3.5 py-2 font-mono text-xs text-[#0F172A] truncate shadow-xs">
                    {activeInviteModal.meetingLink ||
                      (activeInviteModal.meetingId ? `Meeting ID: ${activeInviteModal.meetingId}` : "No direct link provided")}
                  </div>

                  <button
                    onClick={() =>
                      copyToClipboard(
                        activeInviteModal.meetingLink || activeInviteModal.meetingId || "",
                        "link"
                      )
                    }
                    className="bg-[#154360] hover:bg-[#0E2F44] text-white text-xs font-bold px-3.5 py-2.5 rounded-[10px] flex items-center gap-1.5 transition-colors shrink-0 shadow-xs cursor-pointer"
                  >
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedLink ? "Copied" : "Copy Link"}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-[#64748B] pt-0.5">
                  <span>Students click this link to join directly without manual typing</span>
                  {activeInviteModal.meetingLink && (
                    <a
                      href={activeInviteModal.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0284C7] font-bold hover:underline flex items-center gap-1"
                    >
                      <span>Preview</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              {/* Card 2: Meeting ID & Passcode Card (Matching Image 4) */}
              <div className="bg-white border border-[#E2E8F0] rounded-[16px] p-5 space-y-4 shadow-sm">
                <div>
                  <h4 className="text-base font-black text-[#0F172A]">
                    {activeInviteModal.title}
                  </h4>
                  <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                    {activeInviteModal.courseTitle || "Allotted Course"} • {activeInviteModal.batch || "All Batches"}
                  </p>
                </div>

                {/* ID & Passcode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-3 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        Meeting ID
                      </p>
                      <p className="text-base font-black text-[#0F172A] tracking-wider font-mono mt-0.5">
                        {activeInviteModal.meetingId || "—"}
                      </p>
                    </div>
                    {activeInviteModal.meetingId && (
                      <button
                        onClick={() => copyToClipboard(activeInviteModal.meetingId || "", "id")}
                        className="bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#0F172A] text-xs font-bold px-3 py-1.5 rounded-[8px] flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        {copiedId ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedId ? "Copied" : "Copy ID"}</span>
                      </button>
                    )}
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-3 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        Passcode
                      </p>
                      <p className="text-base font-black text-[#0F172A] tracking-wider font-mono mt-0.5">
                        {activeInviteModal.passcode || "—"}
                      </p>
                    </div>
                    {activeInviteModal.passcode && (
                      <button
                        onClick={() => copyToClipboard(activeInviteModal.passcode || "", "passcode")}
                        className="bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#0F172A] text-xs font-bold px-3 py-1.5 rounded-[8px] flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        {copiedPasscode ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedPasscode ? "Copied" : "Copy Passcode"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Footer Time & Ready Badge */}
                <div className="border-t border-gray-100 pt-3 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock size={14} className="text-[#64748B]" />
                    <span>
                      {activeInviteModal.scheduledDate}, {activeInviteModal.scheduledTime} (
                      {activeInviteModal.durationMinutes || 60} min)
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-[#0284C7] font-bold text-xs">
                    <Check size={14} />
                    <span>Ready to Share</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] text-[#64748B]">
                Broadcast status: Enrolled students &amp; Admin notified
              </span>
              <button
                onClick={() => setActiveInviteModal(null)}
                className="bg-[#0F172A] hover:bg-gray-800 text-white text-xs font-bold px-5 py-2.5 rounded-[10px] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
