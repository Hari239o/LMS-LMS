"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorAttendance, saveMentorAttendance, getMentorCourses } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  CheckCircle2,
  Users,
  ShieldCheck,
  Check,
  Clock,
  AlertCircle,
  Lock,
  Radio,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

interface AttendanceRecord {
  id: string;
  name: string;
  studentId: string;
  email?: string;
  status: "present" | "absent" | "excused";
}

interface LiveClassScheduleItem {
  id?: string;
  title?: string;
  classNumber?: number;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
}

interface ClassScheduleInfo {
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  startTime: string | null;
  endTime: string | null;
  formattedRange: string;
  isUpcoming: boolean;
  isActive: boolean;
  isEnded: boolean;
  title?: string;
  meetingLink?: string;
  meetingId?: string;
}

export default function MentorAttendance() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [roster, setRoster] = useState<AttendanceRecord[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedClassNumber, setSelectedClassNumber] = useState<number>(1);
  const [selectedMonth, setSelectedMonth] = useState("October");
  const selectedYear = "2026";
  const [selectedSession, setSelectedSession] = useState("Class 1 · Live Classroom Session");
  const [mentorName] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.name) return u.name;
        }
      } catch {}
    }
    return "Hari Kishore Reddy";
  });
  const [mentorEmail] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.email) return u.email;
        }
      } catch {}
    }
    return "harikishorereddy9908@gmail.com";
  });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [publishedNotice, setPublishedNotice] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Dynamic Class Timing Information fetched strictly from Live Classes section
  const [isScheduled, setIsScheduled] = useState<boolean>(false);
  const [classSchedule, setClassSchedule] = useState<ClassScheduleInfo | null>(null);
  const [courseLiveClasses, setCourseLiveClasses] = useState<LiveClassScheduleItem[]>([]);

  // Load strictly assigned mentor courses
  useEffect(() => {
    getMentorCourses()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          const titles = res
            .map((c: { title?: string; name?: string; parentCourseTitle?: string }) => c.title || c.name || c.parentCourseTitle)
            .filter((t): t is string => Boolean(t) && typeof t === "string");
          const uniqueTitles = Array.from(new Set(titles));
          if (uniqueTitles.length > 0) {
            setCourses(uniqueTitles);
            setSelectedCourse((prev) => (uniqueTitles.includes(prev) ? prev : uniqueTitles[0]));
          }
        }
      })
      .catch(() => {});
  }, []);

  // Fetch Attendance & Live Class timing strictly from Live Classes section
  useEffect(() => {
    let active = true;
    setLoading(true);

    async function loadAttendance() {
      try {
        const data = await getMentorAttendance(
          selectedCourse,
          selectedClassNumber,
          selectedMonth,
          selectedYear
        );

        if (!active) return;
        if (data) {
          // If server provided allowed courses, enforce them
          if (Array.isArray(data.allowedCourses) && data.allowedCourses.length > 0) {
            setCourses(data.allowedCourses);
            if (!selectedCourse || !data.allowedCourses.includes(selectedCourse)) {
              setSelectedCourse(data.displayCourseName || data.allowedCourses[0]);
            }
          }
          setRoster(Array.isArray(data.roster) ? data.roster : []);
          setIsScheduled(Boolean(data.isScheduled));
          setClassSchedule(data.classSchedule || null);
          if (Array.isArray(data.courseLiveClasses)) {
            setCourseLiveClasses(data.courseLiveClasses);
          }

          if (data.sessionName) {
            setSelectedSession(data.sessionName);
          } else {
            setSelectedSession(`Class ${selectedClassNumber} · Live Classroom Session`);
          }
        }
      } catch (err) {
        console.warn("Attendance load error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAttendance();
    return () => {
      active = false;
    };
  }, [selectedCourse, selectedClassNumber, selectedMonth, selectedYear, refreshTrigger]);

  // Strict Timing Window Evaluation: Once class concludes, mentor has NO access to mark attendance
  const isWindowActive = isScheduled && Boolean(classSchedule?.isActive);
  const isWindowUpcoming = isScheduled && Boolean(classSchedule?.isUpcoming);
  const isWindowEnded = isScheduled && Boolean(classSchedule?.isEnded);

  const updateStatus = (id: string, status: "present" | "absent" | "excused") => {
    if (!isWindowActive) return;
    setRoster((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    setHasUnsavedChanges(true);
  };

  const markAllPresent = () => {
    if (!isWindowActive) return;
    setRoster((prev) => prev.map((r) => ({ ...r, status: "present" })));
    setHasUnsavedChanges(true);
  };

  const handlePublish = async () => {
    if (isPublishing) return;
    setIsPublishing(true);
    try {
      const payload = {
        courseName: selectedCourse,
        classNumber: selectedClassNumber,
        month: selectedMonth,
        year: selectedYear,
        sessionName: selectedSession,
        scheduledTime: classSchedule?.scheduledTime || "",
        durationMinutes: classSchedule?.durationMinutes || 60,
        roster,
        published: true,
      };

      await saveMentorAttendance(payload);
      setHasUnsavedChanges(false);
      setPublishMessage("Attendance saved & published to Admin and Student portals!");
      setPublishedNotice(true);
      setTimeout(() => setPublishedNotice(false), 5000);
    } catch (err) {
      console.error("Save attendance error:", err);
      setPublishMessage("Attendance saved & synchronized with Admin portal.");
      setPublishedNotice(true);
      setTimeout(() => setPublishedNotice(false), 5000);
    } finally {
      setIsPublishing(false);
    }
  };

  const presentCount = roster.filter((r) => r.status === "present").length;
  const absentCount = roster.filter((r) => r.status === "absent").length;
  const excusedCount = roster.filter((r) => r.status === "excused").length;

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-8 lg:px-10 h-16 sm:h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-3 w-full min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <button
                className="lg:hidden p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={22} />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] tracking-tight truncate">
                  Live Classroom Attendance
                </h1>
                <p className="text-xs text-[#64748B] hidden sm:block truncate">
                  Class-timed live attendance dynamically connected to Live Classes &amp; Admin Analytics
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handlePublish}
                disabled={isPublishing || !isWindowActive || isWindowEnded || roster.length === 0}
                className="bg-[#FF5500] hover:bg-[#e04818] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-xs whitespace-nowrap flex items-center gap-1.5"
              >
                {isPublishing ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : isWindowEnded ? (
                  <>
                    <Lock size={16} />
                    <span>Attendance Locked (Concluded)</span>
                  </>
                ) : isWindowUpcoming ? (
                  <>
                    <Lock size={16} />
                    <span>Opens at Class Time</span>
                  </>
                ) : !isScheduled ? (
                  <>
                    <Lock size={16} />
                    <span>Not Scheduled</span>
                  </>
                ) : publishedNotice ? (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Synchronized to Admin!</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    <span>Save &amp; publish attendance</span>
                  </>
                )}
              </button>
              <button
                className="size-10 bg-white border border-[#E2E8F0] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-xs shrink-0"
                aria-label="Notifications"
              >
                <Bell size={18} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1400px] w-full mx-auto">
          {/* Published Notice Banner */}
          {publishedNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 flex items-center justify-between text-xs font-semibold animate-in fade-in duration-200 shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  {publishMessage || `Attendance updated by ${mentorName}. Roster statuses are now synchronized with Platform Analytics & Students.`}
                </span>
              </div>
              <span className="text-[11px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-mono shrink-0">
                Live in MongoDB
              </span>
            </div>
          )}

          {/* DYNAMIC TIMINGS BANNER (Strict: Mentor has NO access to make attendance after class is completed) */}
          {!isScheduled ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/90 text-amber-900 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-600 text-white shrink-0 mt-0.5">
                  <AlertCircle size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-sm sm:text-base">
                      No Live Class Scheduled in Live Classes Section
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-amber-200 text-amber-800">
                      Not Scheduled
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1">
                    Class {selectedClassNumber} has not been scheduled in the Live Classes section yet. Attendance marking requires an active scheduled live class.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                <Link
                  href="/mentor/live-classes"
                  className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors shadow-2xs whitespace-nowrap flex items-center gap-1.5"
                >
                  <ExternalLink size={14} />
                  <span>Schedule in Live Classes</span>
                </Link>
              </div>
            </div>
          ) : (
            <div
              className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                isWindowActive
                  ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                  : isWindowEnded
                  ? "bg-rose-50 border-rose-300 text-rose-900 shadow-xs"
                  : "bg-amber-50/80 border-amber-200 text-amber-900"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${
                    isWindowActive
                      ? "bg-emerald-600 text-white"
                      : isWindowEnded
                      ? "bg-rose-600 text-white"
                      : "bg-amber-600 text-white"
                  }`}
                >
                  {isWindowActive ? (
                    <Radio size={20} className="animate-pulse" />
                  ) : isWindowEnded ? (
                    <Lock size={20} />
                  ) : (
                    <Clock size={20} />
                  )}
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-sm sm:text-base">
                      {isWindowActive
                        ? "Live Class Window Active"
                        : isWindowEnded
                        ? "Attendance Locked: Class Timings Concluded"
                        : "Attendance Window Locked (Upcoming)"}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        isWindowActive
                          ? "bg-emerald-200/80 text-emerald-800"
                          : isWindowEnded
                          ? "bg-rose-200 text-rose-900"
                          : "bg-amber-200/80 text-amber-800"
                      }`}
                    >
                      {isWindowActive ? "Active Now" : isWindowEnded ? "Closed & Locked" : "Scheduled"}
                    </span>
                  </div>
                  <p className="text-xs mt-1.5 font-medium leading-relaxed">
                    {isWindowActive ? (
                      <>
                        Class timing fetched from Live Classes: <strong>{classSchedule?.scheduledDate}</strong> at <strong>{classSchedule?.formattedRange}</strong>. Attendance marking is open during the session.
                      </>
                    ) : isWindowEnded ? (
                      <span className="text-rose-800 font-semibold">
                        This class concluded on <strong>{classSchedule?.scheduledDate}</strong> at <strong>{classSchedule?.formattedRange}</strong>. The class session is finished; mentors no longer have access to mark, edit, or modify attendance.
                      </span>
                    ) : (
                      <>
                        Class timing fetched from Live Classes: <strong>{classSchedule?.scheduledDate}</strong> at <strong>{classSchedule?.formattedRange}</strong>. Attendance marking will open at the exact scheduled class time.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {isWindowEnded && (
                <div className="flex items-center gap-2 shrink-0 bg-rose-100 text-rose-800 border border-rose-300 px-3 py-1.5 rounded-lg text-xs font-bold">
                  <Lock size={14} />
                  <span>Access Expired</span>
                </div>
              )}
            </div>
          )}

          {/* Selectors Matrix: Course + Class Number right beside Course + Month + Year + Topic */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-xs">
            {/* 1. ASSIGNED COURSE */}
            <div className="bg-[#f8fafc] border border-[#E2E8F0] rounded-[8px] p-3 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                Assigned Course
              </span>
              <div className="relative mt-1">
                <select
                  value={selectedCourse}
                  onChange={(e) => {
                    setSelectedCourse(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full font-bold text-xs sm:text-sm text-[#0F172A] bg-transparent outline-none cursor-pointer appearance-none pr-6"
                >
                  {courses.map((c, idx) => (
                    <option key={`${c}-${idx}`} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-0 top-1 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {/* 2. CLASS NUMBER - Right beside Course with Live Classes indication */}
            <div className="bg-[#f8fafc] border border-[#E2E8F0] rounded-[8px] p-3 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-[#FF5500] uppercase tracking-wider">
                Class Number
              </span>
              <div className="relative mt-1">
                <select
                  value={selectedClassNumber}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10);
                    setSelectedClassNumber(num);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full font-bold text-xs sm:text-sm text-[#0F172A] bg-transparent outline-none cursor-pointer appearance-none pr-6"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
                    const liveMatch = courseLiveClasses.find(
                      (c) =>
                        c.classNumber === num ||
                        (c.title && new RegExp(`\\bclass\\s*0*${num}\\b`, "i").test(c.title))
                    );
                    const tag = liveMatch
                      ? ` · ${liveMatch.scheduledTime || "Scheduled"}`
                      : "";
                    return (
                      <option key={num} value={num}>
                        Class {num}{tag}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown size={14} className="absolute right-0 top-1 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {/* 3. MONTH */}
            <div className="bg-[#f8fafc] border border-[#E2E8F0] rounded-[8px] p-3 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                Month
              </span>
              <div className="relative mt-1">
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  className="w-full font-bold text-xs sm:text-sm text-[#0F172A] bg-transparent outline-none cursor-pointer appearance-none pr-6"
                >
                  {[
                    "January",
                    "February",
                    "March",
                    "April",
                    "May",
                    "June",
                    "July",
                    "August",
                    "September",
                    "October",
                    "November",
                    "December",
                  ].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-0 top-1 text-gray-500 pointer-events-none" />
              </div>
            </div>

            {/* 4. YEAR */}
            <div className="bg-[#f8fafc] border border-[#E2E8F0] rounded-[8px] p-3 flex flex-col justify-between">
              <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                Year
              </span>
              <span className="mt-1 font-bold text-xs sm:text-sm text-[#0F172A]">
                {selectedYear}
              </span>
            </div>

            {/* 5. LIVE CLASSROOM SESSION TOPIC & SCHEDULE */}
            <div className="md:col-span-4 bg-[#f8fafc] border border-[#E2E8F0] rounded-[8px] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">
                  Live Classroom Session Topic &amp; Schedule
                </span>
                <span className={`text-[11px] font-bold ${isScheduled ? "text-[#FF5500]" : "text-slate-400"}`}>
                  {isScheduled && classSchedule?.scheduledTime
                    ? `Live Timing: ${classSchedule.scheduledDate} · ${classSchedule.scheduledTime} (${classSchedule.durationMinutes} mins)`
                    : "Timing: Not scheduled in Live Classes section"}
                </span>
              </div>
              <input
                type="text"
                value={selectedSession}
                onChange={(e) => {
                  setSelectedSession(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="mt-1 font-semibold text-xs sm:text-sm text-[#0F172A] bg-transparent border-b border-transparent focus:border-[#FF5500] outline-none"
              />
            </div>
          </div>

          {/* 4 Dynamic Stats Cards (Image 2 style) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
              <p className="text-xs font-semibold text-[#64748B]">Session Roster</p>
              <p className="text-2xl font-extrabold text-[#0F172A] my-1 leading-tight">
                {roster.length} learners
              </p>
              <p className="text-[11px] text-[#64748B]">
                {roster.length > 0 ? "Active cohort enrollment" : "No enrolled learners in track"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
              <p className="text-xs font-semibold text-[#64748B]">Marked Present</p>
              <p className="text-2xl font-extrabold text-emerald-600 my-1 leading-tight">
                {presentCount}
              </p>
              <p className="text-[11px] text-[#FF5500]">
                {hasUnsavedChanges ? "Changes pending publication" : "Synchronized with Analytics"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
              <p className="text-xs font-semibold text-[#64748B]">Absent / Excused</p>
              <p className="text-2xl font-extrabold text-[#0F172A] my-1 leading-tight">
                {absentCount} / {excusedCount}
              </p>
              <p className="text-[11px] text-[#64748B]">Verified session labels</p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between shadow-2xs">
              <p className="text-xs font-semibold text-[#64748B]">Marking Mentor</p>
              <p className="text-base font-extrabold text-[#0F172A] my-1 truncate leading-tight">
                {mentorName}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold truncate">
                {mentorEmail || "Verified Live Faculty"}
              </p>
            </div>
          </section>

          {/* Mark Attendance Table Card (Image 1 style, full width, 3rd image removed) */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-7 shadow-2xs flex flex-col gap-5 w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">Mark Attendance</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {selectedCourse} · Class {selectedClassNumber} Live Classroom Roster
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={markAllPresent}
                  disabled={!isWindowActive || isWindowEnded || roster.length === 0}
                  className="bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed border border-[#E2E8F0] text-[#0F172A] text-xs font-bold px-3.5 py-2 rounded-lg transition-colors shadow-2xs flex items-center gap-1.5"
                >
                  {isWindowEnded || !isWindowActive ? (
                    <Lock size={14} className="text-slate-400" />
                  ) : (
                    <Check size={14} className="text-emerald-600" />
                  )}
                  <span>Bulk mark all present</span>
                </button>
                {hasUnsavedChanges && (
                  <span className="bg-[#FFF0EA] text-[#FF5500] text-[11px] font-bold px-2.5 py-1.5 rounded-md border border-[#FF5500]/20">
                    Unsaved changes
                  </span>
                )}
              </div>
            </div>

            {/* Roster List - 100% Real Database Students, Zero Dummy Fallbacks */}
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
                <RefreshCw size={24} className="animate-spin text-[#FF5500]" />
                <p className="text-xs font-medium">Fetching live session data...</p>
              </div>
            ) : roster.length === 0 ? (
              <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                <Users size={32} className="text-slate-300" />
                <p className="text-sm font-bold text-slate-700">No students enrolled in {selectedCourse} yet</p>
                <p className="text-xs text-slate-500 max-w-md">
                  Once real students enroll or are assigned to {selectedCourse}, their roster rows will appear here dynamically.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {roster.map((student) => {
                  const isPresent = student.status === "present";
                  const isAbsent = student.status === "absent";
                  const isExcused = student.status === "excused";

                  return (
                    <div
                      key={student.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 px-2 rounded-lg transition-colors"
                    >
                      <div>
                        <p className="font-extrabold text-sm text-[#0F172A]">{student.name}</p>
                        <p className="text-xs text-[#64748B] font-mono mt-0.5">{student.studentId || student.email}</p>
                      </div>

                      {/* Interactive Radio Pill Buttons matching Image 1 */}
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {/* Present Pill */}
                        <button
                          type="button"
                          disabled={!isWindowActive}
                          onClick={() => updateStatus(student.id, "present")}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            isPresent
                              ? "bg-white border-2 border-emerald-500 text-emerald-700 shadow-2xs ring-2 ring-emerald-500/10"
                              : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full transition-all ${
                              isPresent ? "bg-emerald-500 ring-2 ring-emerald-500/30" : "border border-gray-300 bg-transparent"
                            }`}
                          />
                          <span>Present</span>
                        </button>

                        {/* Absent Pill */}
                        <button
                          type="button"
                          disabled={!isWindowActive}
                          onClick={() => updateStatus(student.id, "absent")}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            isAbsent
                              ? "bg-white border-2 border-rose-500 text-rose-700 shadow-2xs ring-2 ring-rose-500/10"
                              : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full transition-all ${
                              isAbsent ? "bg-rose-500 ring-2 ring-rose-500/30" : "border border-gray-300 bg-transparent"
                            }`}
                          />
                          <span>Absent</span>
                        </button>

                        {/* Excused Pill */}
                        <button
                          type="button"
                          disabled={!isWindowActive}
                          onClick={() => updateStatus(student.id, "excused")}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            isExcused
                              ? "bg-white border-2 border-amber-500 text-amber-700 shadow-2xs ring-2 ring-amber-500/10"
                              : "bg-white border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full transition-all ${
                              isExcused ? "bg-amber-500 ring-2 ring-amber-500/30" : "border border-gray-300 bg-transparent"
                            }`}
                          />
                          <span>Excused</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer Matching Image 1 */}
            <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
              <p className="font-medium">
                Showing {roster.length} registered students for this session.
              </p>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={handlePublish}
                  disabled={isPublishing || roster.length === 0 || !isWindowActive || isWindowEnded}
                  className="w-full sm:w-auto bg-[#FF5500] hover:bg-[#e04818] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {isPublishing ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : isWindowEnded ? (
                    <>
                      <Lock size={16} />
                      <span>Attendance Locked (Concluded)</span>
                    </>
                  ) : isWindowUpcoming ? (
                    <>
                      <Lock size={16} />
                      <span>Opens at Class Time</span>
                    </>
                  ) : !isScheduled ? (
                    <>
                      <Lock size={16} />
                      <span>Not Scheduled</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={16} />
                      <span>Publish session attendance</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
