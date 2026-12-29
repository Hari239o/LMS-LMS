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
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import SecureAppGateCard from "@/components/SecureAppGateCard";
import { isRunningInSecureApp } from "@/lib/secure-client";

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
    enrolledCount?: number;
    totalMinutes?: number;
    completedClassesCount?: number;
    totalClassesCount?: number;
    avgProgress?: number;
    activeDaysCount?: number;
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
  const [secureAppChecked, setSecureAppChecked] = useState(false);
  const [isSecureApp, setIsSecureApp] = useState(false);

  useEffect(() => {
    setIsSecureApp(isRunningInSecureApp());
    setSecureAppChecked(true);
  }, []);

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

  // 3 Interactive Dynamic KPI Stats Cards synced live from DB
  const enrolledCountNum = data?.enrolledCourses?.length ?? data?.stats?.enrolledCount ?? 0;
  const completedCls = data?.stats?.completedClassesCount ?? 0;
  const totalCls = data?.stats?.totalClassesCount ?? 0;
  const avgPct = data?.stats?.avgProgress ?? 0;
  const activeDaysNum = data?.stats?.activeDaysCount ?? 1;

  const stats = [
    { 
      icon: BookOpen, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Enrolled Courses", 
      value: loading ? "..." : (data?.stats?.enrolledCourses || "0 Courses"),
      subtext: enrolledCountNum > 0 ? `${avgPct}% avg progress` : "Browse catalog →",
      href: enrolledCountNum > 0 ? "/student/courses" : "/student/courses/explore",
    },
    { 
      icon: Clock, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Learning Hours", 
      value: loading ? "..." : (data?.stats?.learningHours || "0 Hours"),
      subtext: totalCls > 0 ? `${completedCls}/${totalCls} classes done` : "Resume watching →",
      href: enrolledCountNum > 0 ? `/student/courses/${data?.enrolledCourses?.[0]?.id || ""}` : "/student/courses",
    },
    { 
      icon: Flame, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Study Streak", 
      value: loading ? "..." : (data?.stats?.studyStreak || "1 Day"),
      subtext: `${activeDaysNum} active ${activeDaysNum === 1 ? "day" : "days"} · Today active`,
      href: "/student/live-classes",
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
        <header className="px-3 sm:px-6 lg:px-8 py-3 lg:py-5 flex justify-between items-center gap-2 bg-[#F9FAFB] shrink-0 z-10 border-b border-gray-200/80">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              className="lg:hidden p-2 -ml-1.5 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-base sm:text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                  Welcome, {data?.studentName || cachedName || "Student"}!
                </h1>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              onClick={() => { setLoading(true); loadData(); }}
              className="p-2 sm:px-3.5 sm:py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer min-w-[38px] min-h-[38px] sm:min-w-[40px] sm:min-h-[40px]"
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={15} className={`text-[#FF5500] ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link 
              href="/student/settings"
              className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors relative shrink-0"
              title="Settings & Notifications"
              aria-label="Settings & Notifications"
            >
              <Bell size={17} />
            </Link>
            <Link
              href="/student/courses/explore"
              className="w-9 h-9 sm:w-10 sm:h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              title="Search and Browse Courses"
              aria-label="Search and Browse Courses"
            >
              <Search size={17} />
            </Link>
          </div>
        </header>

        {/* Scrollable Dashboard Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar pb-24 lg:pb-8">
        {/* Dashboard Main Grid Layout */}
        <div className="p-4 lg:p-8 flex flex-col xl:flex-row gap-5 lg:gap-8">
          
          {/* Main Left Content: Stats & Enrolled Courses */}
          <div className="flex-1 flex flex-col gap-5 lg:gap-8 w-full min-w-0">
            {/* 3 Interactive Dynamic Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <Link
                    key={i}
                    href={stat.href}
                    className="bg-white p-3.5 sm:p-5 rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all shadow-xs flex items-center justify-between gap-3 min-w-0 group"
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 ${stat.iconBg} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                        <Icon size={20} className={stat.iconColor} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-0.5 truncate">{stat.label}</p>
                        <p className="text-base sm:text-xl lg:text-2xl font-black text-gray-900 truncate">{stat.value}</p>
                        <p className="text-[11px] font-semibold text-[#FF5500] truncate mt-0.5">{stat.subtext}</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-[#FF5500] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                );
              })}
            </div>

            {secureAppChecked && !isSecureApp && (
              <SecureAppGateCard
                variant="banner"
                deepLinkPath="/student"
              />
            )}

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
                      title="Refresh enrollments"
                    >
                      <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                      <span>Refresh Courses</span>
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
                      <div className="w-full sm:w-[110px] h-[160px] sm:h-[90px] rounded-xl bg-gray-100 overflow-hidden relative shrink-0">
                        <Image 
                          src={course.image || "/images/course_machine_learning.png"} 
                          alt={course.title} 
                          fill 
                          sizes="(max-width: 640px) 100vw, 110px"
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
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                          <p className="text-xs text-gray-500 truncate max-w-full sm:max-w-md">Next: {course.lesson}</p>
                          <Link
                            href={`/student/courses/${course.id}`}
                            className="w-full sm:w-auto bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold py-2.5 px-4 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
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
            <div className="bg-white border border-orange-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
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
                className="w-full sm:w-auto shrink-0 bg-white border border-orange-200 text-[#FF5A26] hover:bg-orange-50 text-xs font-bold py-2.5 px-4 rounded-xl transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Video size={14} />
                <span>View Live Schedule</span>
              </Link>
            </div>
          </div>

          {/* Right Sidebar: Dynamic Interactive Calendar & Live Classes (Using Downside Space) */}
          <div className="w-full xl:w-[360px] flex flex-col gap-6 shrink-0">
            
            {/* Interactive Dynamic Calendar */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm">
                    {MONTH_NAMES[month]} {year}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={handlePrevMonth}
                    className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    aria-label="Previous Month"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button 
                    onClick={handleNextMonth}
                    className="p-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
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
                      className={`relative aspect-square w-full min-h-[36px] sm:min-h-[40px] p-1 rounded-xl text-xs font-semibold transition-all cursor-pointer flex flex-col items-center justify-center ${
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
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Video size={16} className="text-[#FF5A26] shrink-0" />
                  <h3 className="font-bold text-gray-900 text-sm truncate">
                    {selectedCalendarDay !== null 
                      ? `Sessions for ${selectedCalendarDay} ${MONTH_NAMES[month]}`
                      : "Live Classes & Mentorship Labs"
                    }
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-orange-50 text-[#FF5A26] rounded-full shrink-0">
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
                      <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                        <span className="px-2 py-0.5 bg-white border border-gray-200 text-gray-700 text-[10px] font-bold rounded-md">
                          {session.scheduledDate || "Scheduled"} · {session.time}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md flex items-center gap-1 shrink-0">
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

              <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-gray-400">Upcoming mentor sessions</span>
                <Link
                  href="/student/live-classes"
                  className="text-xs font-bold text-[#FF5A26] hover:underline inline-flex items-center gap-1 shrink-0"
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
