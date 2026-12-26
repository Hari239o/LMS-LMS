"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, ChevronDown, Bell, CheckCircle2, XCircle, Clock, Calendar, RefreshCw } from "lucide-react";
import { getStudentAttendance } from "@/lib/api";

interface SessionRecord {
  id: string;
  sessionName: string;
  courseName: string;
  classNumber: number;
  date: string;
  status: "Present" | "Absent" | "Excused";
  duration: string;
  mentorUpdate: string;
  markedByMentorName: string;
  markedAt: number;
}

export default function StudentAttendance() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("October");
  const [selectedYear, setSelectedYear] = useState("2026");

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalSessions: 0,
    presentCount: 0,
    absentCount: 0,
    excusedCount: 0,
    rate: 100,
  });
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [calendarDays, setCalendarDays] = useState<Record<number, { day: number; status: "P" | "A" | "E"; count: number }>>({});

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudentAttendance(selectedCourse, selectedMonth, selectedYear);
      if (data) {
        if (data.summary) setSummary(data.summary);
        if (Array.isArray(data.sessions)) setSessions(data.sessions);
        if (data.calendarDays) setCalendarDays(data.calendarDays);
        if (Array.isArray(data.enrolledCourses)) {
          const unique: string[] = Array.from(new Set<string>(data.enrolledCourses.map((c: string) => String(c || '').trim()).filter(Boolean)));
          setEnrolledCourses(unique);
          if (unique.length > 0 && !unique.includes(selectedCourse)) {
            setSelectedCourse(unique[0]);
          }
        }
      }
    } catch (err) {
      console.warn("Failed to fetch student attendance:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedCourse, selectedMonth, selectedYear]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Generate calendar days for October 2026 (or selected month)
  const daysInMonth = 31;
  const startOffset = 3; // Wednesday start for Oct 2026

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Top Header */}
        <header className="px-4 lg:px-8 py-4 lg:py-6 flex justify-between items-center bg-[#F9FAFB] sticky top-0 z-10 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2.5 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Attendance history
              </h1>
            </div>
          </div>
          <div className="flex gap-3 sm:gap-4 items-center">
            <button
              onClick={() => fetchAttendance()}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-sm font-bold py-2.5 px-3 sm:px-4 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs min-h-[44px]"
            >
              <RefreshCw size={16} className={loading ? "animate-spin text-[#FF5A26]" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              className="w-11 h-11 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1200px] mx-auto">
          {/* Dynamic Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center shadow-2xs">
              <span className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Course</span>
              <div className="relative">
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full text-sm font-bold text-gray-900 bg-transparent outline-none cursor-pointer appearance-none pr-6"
                >
                  {Array.from(new Set(enrolledCourses)).map((c, idx) => (
                    <option key={`${c}-${idx}`} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-0 top-1 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="w-full md:w-48 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center shadow-2xs">
              <span className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Month</span>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full text-sm font-bold text-gray-900 bg-transparent outline-none cursor-pointer appearance-none pr-6"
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
                <ChevronDown size={16} className="absolute right-0 top-1 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="w-full md:w-32 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center shadow-2xs">
              <span className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-wider">Year</span>
              <span className="text-sm font-bold text-gray-900">{selectedYear}</span>
            </div>
          </div>

          {/* 4 Dynamic Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/70 shadow-2xs flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-2">Attendance rate</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-1">{summary.rate}%</p>
              <p className="text-xs text-emerald-600 font-semibold">
                {summary.presentCount} of {summary.totalSessions} sessions attended
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200/70 shadow-2xs flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-2">Present</p>
              <p className="text-3xl font-extrabold text-emerald-600 mb-1">{summary.presentCount}</p>
              <p className="text-xs text-gray-400">Live verified sessions</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200/70 shadow-2xs flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-2">Absent</p>
              <p className="text-3xl font-extrabold text-rose-600 mb-1">{summary.absentCount}</p>
              <p className="text-xs text-gray-400">Unattended sessions</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200/70 shadow-2xs flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-2">Excused</p>
              <p className="text-3xl font-extrabold text-amber-600 mb-1">{summary.excusedCount}</p>
              <p className="text-xs text-gray-400">Approved by mentor</p>
            </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Left Column: Calendar & Session History */}
            <div className="flex-1 flex flex-col gap-6">
              {/* Dynamic Calendar */}
              <div className="bg-white rounded-2xl border border-gray-200/70 shadow-2xs p-4 sm:p-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    {selectedMonth} {selectedYear} calendar
                  </h2>
                  <span className="text-[11px] sm:text-xs text-gray-400 font-mono">Live Roster Sync</span>
                </div>
                <p className="text-xs text-gray-500 mb-6 flex items-center gap-2 sm:gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-emerald-500"></span>
                    <strong>P</strong> = Present
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-rose-500"></span>
                    <strong>A</strong> = Absent
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-full bg-amber-500"></span>
                    <strong>E</strong> = Excused
                  </span>
                  <span className="text-gray-400">— = No session scheduled</span>
                </p>

                <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-xs font-bold text-gray-400">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {/* Empty cells before start of month */}
                  {Array.from({ length: startOffset }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-12 sm:h-16 bg-gray-50/60 rounded-lg sm:rounded-xl" />
                  ))}

                  {/* Day cells 1..31 */}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const dayNum = idx + 1;
                    const dayData = calendarDays[dayNum];

                    let bgClass = "bg-gray-50/60";
                    let textClass = "text-gray-400";
                    let mark = "—";

                    if (dayData) {
                      if (dayData.status === "P") {
                        bgClass = "bg-emerald-50 border border-emerald-200";
                        textClass = "text-emerald-700 font-bold";
                        mark = "P";
                      } else if (dayData.status === "A") {
                        bgClass = "bg-rose-50 border border-rose-200";
                        textClass = "text-rose-700 font-bold";
                        mark = "A";
                      } else if (dayData.status === "E") {
                        bgClass = "bg-amber-50 border border-amber-200";
                        textClass = "text-amber-700 font-bold";
                        mark = "E";
                      }
                    }

                    return (
                      <div
                        key={dayNum}
                        className={`h-12 sm:h-16 rounded-lg sm:rounded-xl p-1.5 sm:p-2.5 flex flex-col justify-between transition-colors ${bgClass}`}
                      >
                        <span className="text-xs font-bold text-gray-800">{dayNum}</span>
                        <span className={`text-[11px] sm:text-xs ${textClass}`}>{mark}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Session History Table */}
              <div className="bg-white rounded-2xl border border-gray-200/70 shadow-2xs p-4 sm:p-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">Session history</h2>
                  <span className="text-xs text-gray-500 font-medium">
                    Showing {sessions.length} verified sessions
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-6">
                  Your personalized course attendance records marked by assigned mentors.
                </p>

                {sessions.length === 0 ? (
                  <div className="py-10 text-center text-gray-400 flex flex-col items-center justify-center gap-2">
                    <Clock size={28} className="text-gray-300" />
                    <p className="text-sm font-semibold text-gray-600">No session attendance published yet</p>
                    <p className="text-xs text-gray-400">
                      When your mentor conducts a live class and saves attendance, it will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto table-responsive-wrapper">
                    <table className="w-full min-w-[540px] text-sm text-left">
                      <thead className="bg-gray-50 text-xs text-gray-500 font-bold border-b border-gray-100">
                        <tr>
                          <th className="py-3 px-4 rounded-tl-lg">Date / Session</th>
                          <th className="py-3 px-4">Recorded Status</th>
                          <th className="py-3 px-4">Duration</th>
                          <th className="py-3 px-4 rounded-tr-lg">Faculty Attribution</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {sessions.map((s) => (
                          <tr key={s.id} className="hover:bg-gray-50/60 transition-colors">
                            <td className="py-3.5 px-4">
                              <p className="font-extrabold text-gray-900">{s.sessionName}</p>
                              <p className="text-xs text-gray-500">{s.date} · Class {s.classNumber}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                                  s.status === "Present"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : s.status === "Absent"
                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                              >
                                <span
                                  className={`size-1.5 rounded-full ${
                                    s.status === "Present"
                                      ? "bg-emerald-500"
                                      : s.status === "Absent"
                                      ? "bg-rose-500"
                                      : "bg-amber-500"
                                  }`}
                                />
                                {s.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs font-medium text-gray-600">
                              {s.duration}
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <p className="font-semibold text-gray-800">{s.markedByMentorName}</p>
                              <p className="text-[11px] text-gray-400">{s.mentorUpdate}</p>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Policy & Information */}
            <div className="w-full xl:w-[320px] flex flex-col gap-6 shrink-0">
              <div className="bg-white rounded-2xl border border-gray-200/70 shadow-2xs p-6 flex flex-col gap-3">
                <h3 className="text-base font-bold text-gray-900">Live Attendance Sync</h3>
                <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-md inline-block w-fit">
                  Connected to Faculty Portal
                </span>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Attendance is recorded during active live class sessions by certified mentors.
                </p>
                <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-600 border border-gray-200/60 flex flex-col gap-1">
                  <span className="font-bold text-gray-800">Automatic Timed Lock:</span>
                  <span>
                    When a live class window passes, unrecorded sessions default to Absent and synchronize directly with the administration control tower.
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/70 shadow-2xs p-6 flex flex-col gap-2">
                <h3 className="text-sm font-bold text-gray-900">Attendance Policies</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  A minimum of 75% attendance is required to qualify for course completion certification and capstone review.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
