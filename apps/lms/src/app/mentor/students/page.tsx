"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorStudents } from "@/lib/api";
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  X,
  Users,
  AlertCircle,
  Activity,
  CheckCircle2,
  Mail,
  FileText,
  Download,
} from "lucide-react";

interface StudentRecord {
  id: string;
  name: string;
  email?: string;
  course: string;
  progress: number;
  lastActive: string;
  lessonsCompleted: string;
  assignmentAvg: string;
  lastActiveDetail: string;
  note?: string;
  recentActivities: string[];
  status?: string;
}

export default function MentorStudents() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [studentList, setStudentList] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [progressFilter, setProgressFilter] = useState("all");
  const [stats, setStats] = useState({
    totalStudents: 0,
    needSupport: 0,
    activeThisWeek: 0,
  });

  useEffect(() => {
    let isMounted = true;
    getMentorStudents()
      .then((data) => {
        if (!isMounted) return;
        const list: StudentRecord[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.students)
          ? data.students
          : [];

        setStudentList(list);

        if (data?.stats) {
          setStats(data.stats);
        } else {
          setStats({
            totalStudents: list.length,
            needSupport: list.filter((s) => s.progress < 30).length,
            activeThisWeek: list.length,
          });
        }
      })
      .catch((err) => {
        console.warn("Students API fetch error:", err);
        if (isMounted) setStudentList([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedStudent = studentList.find((s) => s.id === selectedStudentId) || null;

  // Extract unique courses for filter dropdown
  const uniqueCourses = Array.from(new Set(studentList.map((s) => s.course).filter(Boolean)));

  const filteredStudents = studentList.filter((s) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchEmail = (s.email || "").toLowerCase().includes(q);
      const matchCourse = s.course.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchCourse) return false;
    }
    if (courseFilter !== "all" && s.course.toLowerCase() !== courseFilter.toLowerCase()) {
      return false;
    }
    if (progressFilter === "under50" && s.progress >= 50) return false;
    if (progressFilter === "50plus" && s.progress < 50) return false;
    if (progressFilter === "completed" && s.progress < 100) return false;
    return true;
  });

  const handleExportCSV = () => {
    if (studentList.length === 0) return;
    const headers = ["Name", "Email", "Course", "Progress (%)", "Lessons Completed", "Assignment Average", "Last Active", "Status"];
    const rows = studentList.map((s) => [
      `"${s.name.replace(/"/g, '""')}"`,
      `"${(s.email || '').replace(/"/g, '""')}"`,
      `"${s.course.replace(/"/g, '""')}"`,
      s.progress,
      `"${s.lessonsCompleted}"`,
      `"${s.assignmentAvg}"`,
      `"${s.lastActive}"`,
      `"${s.status || 'Active'}"`,
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `mentor_students_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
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
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
                Students
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExportCSV}
                disabled={studentList.length === 0}
                className="bg-[#FF5500] hover:bg-[#e04818] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-[8px] transition-colors shadow-xs flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download size={15} />
                <span>Export students</span>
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

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Top KPI Cards (100% Dynamic from real backend enrollment) */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total students</p>
                <Users size={16} className="text-[#FF5500]" />
              </div>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {stats.totalStudents.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {stats.totalStudents > 0 ? "Across your assigned courses" : "0 enrolled"}
              </p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Need support</p>
                <AlertCircle size={16} className="text-amber-500" />
              </div>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {stats.needSupport.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {stats.needSupport > 0 ? "Learners with progress < 30%" : "No learners at risk"}
              </p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active this week</p>
                <Activity size={16} className="text-emerald-500" />
              </div>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {stats.activeThisWeek.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {stats.activeThisWeek > 0 ? "Active cohort participants" : "0 active participants"}
              </p>
            </div>
          </section>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name, email, or course..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#888] bg-transparent outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Course Filter Dropdown */}
              <div className="relative">
                <select
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  className="appearance-none bg-white border border-[#e9e9e9] rounded-[8px] pl-3.5 pr-8 py-2.5 text-xs sm:text-sm text-[#575757] font-medium cursor-pointer shadow-sm outline-none hover:border-slate-300 transition-colors"
                >
                  <option value="all">All courses ({studentList.length})</option>
                  {uniqueCourses.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="text-[#888] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Progress Filter Dropdown */}
              <div className="relative">
                <select
                  value={progressFilter}
                  onChange={(e) => setProgressFilter(e.target.value)}
                  className="appearance-none bg-white border border-[#e9e9e9] rounded-[8px] pl-3.5 pr-8 py-2.5 text-xs sm:text-sm text-[#575757] font-medium cursor-pointer shadow-sm outline-none hover:border-slate-300 transition-colors"
                >
                  <option value="all">All progress</option>
                  <option value="under50">Progress &lt; 50%</option>
                  <option value="50plus">Progress 50%+</option>
                  <option value="completed">Completed (100%)</option>
                </select>
                <ChevronDown size={14} className="text-[#888] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Directory & Dynamic Detail View */}
          <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
            {/* Learner Directory Table Card */}
            <div className={`flex-1 w-full bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-4 shadow-sm transition-all`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a]">Learner directory</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {loading
                      ? "Loading enrolled students..."
                      : `Showing ${filteredStudents.length} student${filteredStudents.length === 1 ? "" : "s"} assigned by administration`}
                  </p>
                </div>
                {selectedStudentId && (
                  <span className="text-xs text-[#FF5500] font-semibold bg-[#fff0ea] px-2.5 py-1 rounded-full">
                    1 selected (click again or close to hide detail)
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[550px]">
                  {/* Table Header */}
                  <div className="bg-[#f8fafc] rounded-[6px] p-3 flex text-xs font-semibold text-[#575757]">
                    <div className="w-[200px]">STUDENT</div>
                    <div className="flex-1">COURSE / PROGRESS</div>
                    <div className="w-[120px] text-right">LAST ACTIVE</div>
                  </div>

                  {/* Table Rows */}
                  {loading ? (
                    <div className="py-16 text-center text-slate-400 text-sm">
                      Loading enrolled student records...
                    </div>
                  ) : filteredStudents.length === 0 ? (
                    <div className="py-16 text-center space-y-2.5">
                      <Users className="w-10 h-10 text-slate-300 mx-auto" />
                      <p className="text-sm font-bold text-slate-700">No students enrolled yet</p>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        {studentList.length === 0
                          ? "Students assigned to your courses by the administration will automatically appear here."
                          : "No students match your active search or filter criteria."}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#e9e9e9]">
                      {filteredStudents.map((s) => {
                        const isSelected = s.id === selectedStudentId;
                        return (
                          <div
                            key={s.id}
                            onClick={() => setSelectedStudentId((prev) => (prev === s.id ? null : s.id))}
                            className={`py-3.5 px-3 flex items-center justify-between cursor-pointer transition-all ${
                              isSelected
                                ? "bg-[#fff0ea]/80 border-l-4 border-l-[#ff5500]"
                                : "hover:bg-slate-50/70"
                            }`}
                          >
                            <div className="w-[200px] pr-2">
                              <p className="font-semibold text-xs sm:text-[13px] text-[#1b1b1b]">{s.name}</p>
                              {s.email && <p className="text-[11px] text-slate-400 truncate">{s.email}</p>}
                            </div>
                            <div className="flex-1 text-xs text-[#575757] pr-3">
                              <p className="font-medium text-slate-800">{s.course}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div
                                    className="bg-[#FF5500] h-full rounded-full transition-all"
                                    style={{ width: `${s.progress}%` }}
                                  />
                                </div>
                                <span className="text-[11px] font-semibold text-slate-600">{s.progress}%</span>
                              </div>
                            </div>
                            <div className="w-[120px] text-right font-medium text-xs text-slate-700">
                              <span className="inline-block px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-600">
                                {s.lastActive}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e9e9e9] text-xs text-[#575757] flex flex-col sm:flex-row items-center justify-between gap-2">
                <p>Showing {filteredStudents.length} registered student{filteredStudents.length === 1 ? "" : "s"}</p>
                <p className="text-[11px] text-slate-400">Click any student row to view full progress breakdown</p>
              </div>
            </div>

            {/* Right Sidebar: Learner progress (IMAGE 2) - ONLY SHOWS WHEN A STUDENT IS CLICKED, OTHERWISE HIDDEN */}
            {selectedStudent && (
              <div className="w-full lg:w-[380px] bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4 shrink-0 animate-in fade-in slide-in-from-right-4 duration-200">
                <div className="flex items-center justify-between border-b border-[#e9e9e9] pb-3">
                  <h3 className="font-bold text-base sm:text-lg text-[#0f172a]">Learner progress</h3>
                  <button
                    onClick={() => setSelectedStudentId(null)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Close student progress panel"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Student Identity */}
                <div className="flex items-center gap-3 border-b border-[#e9e9e9] pb-4">
                  <div className="size-12 rounded-full bg-[#FF5500]/10 text-[#FF5500] font-bold text-base flex items-center justify-center shrink-0">
                    {selectedStudent.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm sm:text-base text-[#1b1b1b] truncate">{selectedStudent.name}</h4>
                    {selectedStudent.email && (
                      <p className="text-[11px] text-slate-400 truncate">{selectedStudent.email}</p>
                    )}
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="size-1.5 rounded-full bg-[#10B981]" />
                      <span className="text-[11px] font-semibold text-[#1b1b1b]">{selectedStudent.status || "Active"}</span>
                    </div>
                  </div>
                </div>

                {/* Course Metrics */}
                <div>
                  <p className="font-bold text-xs sm:text-sm text-[#1b1b1b]">{selectedStudent.course}</p>
                  <div className="w-full bg-[#e9e9e9] h-2 rounded-full overflow-hidden my-2.5">
                    <div
                      className="bg-[#ff4d00] h-full rounded-full transition-all"
                      style={{ width: `${selectedStudent.progress}%` }}
                    />
                  </div>

                  <div className="space-y-2 text-xs text-[#575757] mt-3">
                    <div className="flex items-center justify-between">
                      <span>Course progress</span>
                      <span className="font-bold text-[#1b1b1b]">{selectedStudent.progress}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Lessons completed</span>
                      <span className="font-bold text-[#1b1b1b]">{selectedStudent.lessonsCompleted}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Assignment average</span>
                      <span className="font-bold text-[#1b1b1b]">{selectedStudent.assignmentAvg}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Last active</span>
                      <span className="font-bold text-[#1b1b1b]">{selectedStudent.lastActiveDetail}</span>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="border-t border-[#e9e9e9] pt-3">
                  <p className="font-bold text-xs text-[#1b1b1b] mb-2">Recent activity</p>
                  <ul className="space-y-1.5 text-xs text-[#575757]">
                    {selectedStudent.recentActivities.length > 0 ? (
                      selectedStudent.recentActivities.map((act, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-400 italic">No recent activity logged</li>
                    )}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 pt-2 border-t border-[#e9e9e9]">
                  {selectedStudent.email && (
                    <a
                      href={`mailto:${selectedStudent.email}?subject=${encodeURIComponent(`Update on ${selectedStudent.course}`)}`}
                      className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold py-2.5 rounded-[8px] transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Mail size={15} />
                      <span>Message student</span>
                    </a>
                  )}
                  <Link
                    href="/mentor/assignments"
                    className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs sm:text-sm font-semibold py-2 rounded-[8px] text-center transition-colors flex items-center justify-center gap-1.5"
                  >
                    <FileText size={15} />
                    <span>View submissions</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
