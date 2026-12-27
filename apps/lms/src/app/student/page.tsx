"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  Bell, 
  Search, 
  BookOpen, 
  Clock, 
  Flame, 
  Menu, 
  RefreshCw, 
  Calendar as CalendarIcon, 
  Video, 
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface EnrolledCourse {
  id: string;
  title: string;
  lesson: string;
  progress: number;
  image: string;
}

interface UpcomingSession {
  id: string;
  title: string;
  courseName?: string;
  courseId?: string;
  instructor: string;
  scheduledDate?: string;
  time: string;
  durationMinutes?: number;
  status: string;
  meetingLink?: string;
  batch?: string;
}

interface StudentDashboardData {
  status: string;
  studentName: string;
  isProfileCompleted?: boolean;
  stats: {
    enrolledCourses: string;
    learningHours: string;
    studyStreak: string;
  };
  enrolledCourses: EnrolledCourse[];
  upcomingSessions: UpcomingSession[];
  recommendation?: string;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAY_NAMES = ["M", "T", "W", "T", "F", "S", "S"];

export default function StudentDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StudentDashboardData | null>(null);

  // Dynamic Calendar State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(() => new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);
  const [cachedName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const u = localStorage.getItem("user");
        if (u) {
          const parsed = JSON.parse(u);
          return parsed.name || parsed.fullName || "";
        }
      } catch {
        return "";
      }
    }
    return "";
  });

  const loadData = React.useCallback(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    fetch("/api/student/dashboard", { headers, cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json && !json.error) {
          setData(json);
        }
      })
      .catch((err) => {
        console.warn("Student dashboard fetch fallback:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadData();

    const handleLiveRefresh = () => {
      loadData();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadData();
    };

    const interval = setInterval(loadData, 15000);
    window.addEventListener("geonixa_progress_updated", handleLiveRefresh);
    window.addEventListener("geonixa_profile_updated", handleLiveRefresh);
    window.addEventListener("focus", handleLiveRefresh);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("geonixa_progress_updated", handleLiveRefresh);
      window.removeEventListener("geonixa_profile_updated", handleLiveRefresh);
      window.removeEventListener("focus", handleLiveRefresh);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadData]);

  // 3 Dynamic Stats Cards (Verified Certificates removed as requested in Image 4)
  const stats = [
    { 
      icon: BookOpen, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Enrolled Courses", 
      value: data?.stats?.enrolledCourses || "0 Courses" 
    },
    { 
      icon: Clock, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Learning Hours", 
      value: data?.stats?.learningHours || "0 Hours" 
    },
    { 
      icon: Flame, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Study Streak", 
      value: data?.stats?.studyStreak || "0 Days" 
    },
  ];

  // 100% Dynamic Courses - NO hardcoded dummy courses fallback
  const coursesList = data?.enrolledCourses || [];

  // Calendar calculations
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth(); // 0-11
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Get start day offset (Monday = 0 ... Sunday = 6)
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;

  // Helper to check if a session falls on day `d` in the displayed month/year
  const getDayHasSession = (d: number): boolean => {
    if (!data?.upcomingSessions || data.upcomingSessions.length === 0) return false;
    const monthShort = MONTH_NAMES[month].substring(0, 3).toLowerCase();

    return data.upcomingSessions.some((s) => {
      const raw = String(s.scheduledDate || "").toLowerCase().trim();
      if (!raw) return false;

      // Pattern: "YYYY-MM-DD"
      if (raw.includes("-")) {
        const parts = raw.split("-");
        if (parts.length >= 3) {
          const y = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          const dayNum = parseInt(parts[2], 10);
          if (y === year && m === month && dayNum === d) return true;
        }
      }

      // Pattern: "14 Oct" or "21 Oct" or "Oct 14" or "May 19, 2026"
      if (raw.includes(monthShort)) {
        const matches = raw.match(/\b\d{1,2}\b/);
        if (matches && parseInt(matches[0], 10) === d) {
          return true;
        }
      }

      return false;
    });
  };

  const handlePrevMonth = () => {
    setCurrentCalendarDate(new Date(year, month - 1, 1));
    setSelectedCalendarDay(null);
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(new Date(year, month + 1, 1));
    setSelectedCalendarDay(null);
  };

  // Filter sessions by selected day or show all
  const filteredSessions = (() => {
    if (!data?.upcomingSessions || data.upcomingSessions.length === 0) return [];
    if (selectedCalendarDay === null) return data.upcomingSessions;

    const curYear = currentCalendarDate.getFullYear();
    const curMonth = currentCalendarDate.getMonth();
    const monthShort = MONTH_NAMES[curMonth].substring(0, 3).toLowerCase();
    return data.upcomingSessions.filter((s) => {
      const raw = String(s.scheduledDate || "").toLowerCase().trim();
      if (!raw) return false;

      if (raw.includes("-")) {
        const parts = raw.split("-");
        if (parts.length >= 3) {
          const y = parseInt(parts[0], 10);
          const m = parseInt(parts[1], 10) - 1;
          const dayNum = parseInt(parts[2], 10);
          if (y === curYear && m === curMonth && dayNum === selectedCalendarDay) return true;
        }
      }

      if (raw.includes(monthShort)) {
        const matches = raw.match(/\b\d{1,2}\b/);
        if (matches && parseInt(matches[0], 10) === selectedCalendarDay) {
          return true;
        }
      }

      return false;
    });
  })();

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const currentDayNum = today.getDate();

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full bg-[#F9FAFB] font-outfit flex overflow-hidden">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-hidden min-w-0">
        {/* Top Fixed Header */}
        <header className="px-4 lg:px-8 py-4 lg:py-5 flex justify-between items-center bg-[#F9FAFB] shrink-0 z-10 border-b border-gray-200/80">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-touch-target flex items-center justify-center cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                  Welcome, {data?.studentName || cachedName || "Student"}!
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                  🟢 Dynamic Live Sync
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { setLoading(true); loadData(); }}
              className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 transition-colors flex items-center gap-1.5 cursor-pointer min-touch-target"
              title="Sync live dashboard data"
            >
              <RefreshCw size={14} className={`text-[#FF5500] ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <Link 
              href="/student/settings"
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors relative"
              title="Settings & Notifications"
            >
              <Bell size={18} />
              {data?.isProfileCompleted === false && (
                <span className="absolute top-1.5 right-1.5 size-2.5 bg-[#FF5A26] rounded-full ring-2 ring-white animate-pulse" />
              )}
            </Link>
            <Link
              href="/student/courses/explore"
              className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors"
              title="Search and Browse Courses"
            >
              <Search size={18} />
            </Link>
          </div>
        </header>

        {/* Scrollable Dashboard Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {/* Dashboard Main Grid Layout */}
        <div className="p-4 lg:p-8 flex flex-col xl:flex-row gap-6 lg:gap-8">
          
          {/* Main Left Content: Stats & Enrolled Courses */}
          <div className="flex-1 flex flex-col gap-6 lg:gap-8 w-full min-w-0">
            {/* PERSISTENT ALERT: Incomplete Profile Warning until filled */}
            {data?.isProfileCompleted === false && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="size-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                    <AlertTriangle size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-extrabold text-amber-950">
                        Action Required: Complete Your Student Profile
                      </h2>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200 text-amber-900 rounded-md uppercase">
                        Incomplete
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      Your profile details have not been completed. Update your contact and bio in Settings to activate your verified student identity card and receive course certificates.
                    </p>
                  </div>
                </div>

                <Link
                  href="/student/settings"
                  className="px-4 py-2 bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center gap-1.5 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <span>Complete Profile</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}

            {/* 3 Dynamic Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className={`w-12 h-12 ${stat.iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon size={22} className={stat.iconColor} />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{stat.label}</p>
                      <p className="text-xl lg:text-2xl font-black text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continue Learning - 100% Dynamic Bought / Enrolled Courses */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">Continue Learning</h2>
              </div>

              {coursesList.length === 0 ? (
                /* Dynamic real-time empty state when newly registered student awaits admin course assignment */
                <div className="bg-white p-8 sm:p-10 rounded-2xl border border-gray-100 shadow-xs text-center space-y-3">
                  <div className="w-14 h-14 bg-orange-50 text-[#FF5A26] rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
                    <BookOpen size={26} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-base">Awaiting Course Assignment</h3>
                  <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                    Welcome to Geonixa Academy! Your student account is active. Your course access is provisioned directly by the academy administrator. Once your cohort and batch are assigned in the Admin Portal, your courses will appear here in real time.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => { setLoading(true); loadData(); }}
                      className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors cursor-pointer"
                      title="Sync live enrollments"
                    >
                      <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                      <span>Check Live Assignment</span>
                    </button>
                    <Link
                      href="/student/courses/explore"
                      className="inline-flex items-center gap-2 bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold py-2.5 px-5 rounded-xl transition-colors shadow-xs"
                    >
                      <Search size={14} />
                      <span>Browse Course Catalog</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {coursesList.map((course, i) => (
                    <div 
                      key={course.id || i} 
                      className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 hover:border-orange-200 transition-colors"
                    >
                      <div className="w-full sm:w-[110px] h-[80px] sm:h-[90px] rounded-xl bg-gray-100 overflow-hidden relative shrink-0">
                        <Image 
                          src={course.image || "/images/course_machine_learning.png"} 
                          alt={course.title} 
                          fill 
                          className="object-cover" 
                          unoptimized={course.image?.startsWith("http")}
                        />
                      </div>
                      <div className="flex-1 w-full min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                          <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate">{course.title}</h3>
                          <span className="text-xs font-bold text-gray-700 shrink-0">{course.progress}% Complete</span>
                        </div>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full mb-3 overflow-hidden">
                          <div 
                            className="bg-[#FF5A26] h-full rounded-full transition-all duration-300" 
                            style={{ width: `${Math.max(course.progress, 5)}%` }} 
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-gray-500 truncate max-w-md">Next: {course.lesson}</p>
                          <Link
                            href={`/student/courses/${course.id}`}
                            className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                          >
                            <span>Resume Module</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Cohort Support Info */}
            <div className="bg-gradient-to-r from-orange-50/60 to-amber-50/60 border border-orange-100/80 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold text-[#FF5A26] uppercase tracking-wider block mb-1">
                  Mentor Cohort Support
                </span>
                <h4 className="text-sm font-bold text-gray-900">
                  Need assistance with your assignments or live classes?
                </h4>
                <p className="text-xs text-gray-600 mt-0.5">
                  Your assigned mentors and instructors are available during scheduled office hours.
                </p>
              </div>
              <Link
                href="/student/live-classes"
                className="shrink-0 bg-white border border-orange-200 text-[#FF5A26] hover:bg-orange-50 text-xs font-bold py-2 px-4 rounded-xl transition-colors inline-flex items-center gap-1.5"
              >
                <Video size={14} />
                <span>View Live Schedule</span>
              </Link>
            </div>
          </div>

          {/* Right Sidebar: Dynamic Interactive Calendar & Live Classes (Using Downside Space) */}
          <div className="w-full xl:w-[360px] flex flex-col gap-6 shrink-0">
            
            {/* Interactive Dynamic Calendar */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm">
                    {MONTH_NAMES[month]} {year}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    aria-label="Previous Month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    aria-label="Next Month"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Weekday Labels */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-gray-400 mb-2">
                {WEEKDAY_NAMES.map((d, idx) => (
                  <div key={idx} className="py-1">{d}</div>
                ))}
              </div>

              {/* Calendar Days Matrix */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-700">
                {/* Empty cells before month start */}
                {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="p-1 text-transparent select-none">-</div>
                ))}

                {/* Days of current month */}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const isToday = isCurrentMonth && dayNum === currentDayNum;
                  const isSelected = selectedCalendarDay === dayNum;
                  const hasSession = getDayHasSession(dayNum);

                  return (
                    <button
                      key={`day-${dayNum}`}
                      onClick={() => setSelectedCalendarDay(isSelected ? null : dayNum)}
                      className={`relative p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex flex-col items-center justify-center ${
                        isSelected
                          ? "bg-[#FF5A26] text-white shadow-xs font-bold"
                          : isToday
                          ? "border border-[#FF5A26] text-[#FF5A26] font-bold hover:bg-orange-50"
                          : hasSession
                          ? "bg-orange-50/70 text-gray-900 font-bold hover:bg-orange-100"
                          : "hover:bg-gray-100 text-gray-700"
                      }`}
                      title={`${dayNum} ${MONTH_NAMES[month]}${hasSession ? " · Live Class Scheduled" : ""}`}
                    >
                      <span>{dayNum}</span>
                      {hasSession && (
                        <span 
                          className={`size-1.5 rounded-full mt-0.5 ${
                            isSelected ? "bg-white" : "bg-[#FF5A26]"
                          }`} 
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Calendar Filter Badge & Clear */}
              {selectedCalendarDay !== null && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-medium">
                    Filter: <strong className="text-gray-900">{selectedCalendarDay} {MONTH_NAMES[month]}</strong>
                  </span>
                  <button
                    onClick={() => setSelectedCalendarDay(null)}
                    className="text-[#FF5A26] hover:underline font-bold text-xs"
                  >
                    Show All
                  </button>
                </div>
              )}
            </div>

            {/* LIVE CLASSES DISPLAY IN THE DOWNSIDE PLACE OF THE CALENDAR */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <Video size={16} className="text-[#FF5A26]" />
                  <h3 className="font-bold text-gray-900 text-sm">
                    {selectedCalendarDay !== null 
                      ? `Sessions for ${selectedCalendarDay} ${MONTH_NAMES[month]}`
                      : "Live Classes & Mentorship Labs"
                    }
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-50 text-[#FF5A26] rounded-full">
                  {filteredSessions.length} {filteredSessions.length === 1 ? "Session" : "Sessions"}
                </span>
              </div>

              {filteredSessions.length === 0 ? (
                /* Clean Empty State when no live sessions match */
                <div className="py-8 text-center space-y-2">
                  <CalendarIcon size={28} className="text-gray-300 mx-auto" />
                  <p className="text-xs font-bold text-gray-700">No Live Classes Scheduled</p>
                  <p className="text-[11px] text-gray-400 max-w-[240px] mx-auto leading-relaxed">
                    {selectedCalendarDay !== null
                      ? `No live sessions scheduled on ${selectedCalendarDay} ${MONTH_NAMES[month]}. Click 'Show All' to view full schedule.`
                      : "New live mentorship sessions and problem labs scheduled by mentors & admins will appear here."
                    }
                  </p>
                  {selectedCalendarDay !== null && (
                    <button
                      onClick={() => setSelectedCalendarDay(null)}
                      className="mt-2 text-xs font-bold text-[#FF5A26] hover:underline cursor-pointer"
                    >
                      View All Upcoming Sessions
                    </button>
                  )}
                </div>
              ) : (
                /* Dynamic Live Class Cards Scheduled by Mentor & Admin */
                <div className="flex flex-col gap-3.5 max-h-[460px] overflow-y-auto pr-1 custom-scrollbar">
                  {filteredSessions.map((session, idx) => (
                    <div 
                      key={session.id || idx}
                      className="p-3.5 rounded-xl border border-gray-100 bg-[#F8FAFC] hover:bg-white hover:border-orange-200 transition-all flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 bg-white border border-gray-200 text-gray-700 text-[10px] font-bold rounded-md">
                          {session.scheduledDate || "Scheduled"} · {session.time}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1">
                          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>{session.status || "Upcoming"}</span>
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2">
                          {session.title}
                        </h4>
                        <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                          {session.courseName ? `${session.courseName} · ` : ""}Mentor: {session.instructor}
                        </p>
                      </div>

                      {session.meetingLink ? (
                        <div className="pt-1">
                          <a
                            href={session.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                          >
                            <Video size={13} />
                            <span>Join Live Class</span>
                          </a>
                        </div>
                      ) : (
                        <div className="pt-1 text-[10px] text-gray-400 font-medium">
                          Meeting link will be activated by mentor before session
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-400">Live sync with mentor schedule</span>
                <Link
                  href="/student/live-classes"
                  className="text-xs font-bold text-[#FF5A26] hover:underline inline-flex items-center gap-1"
                >
                  <span>Full Live Hub</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>

          </div>

        </div>
        </div>
      </main>
    </div>
  );
}
