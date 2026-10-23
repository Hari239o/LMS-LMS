"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorAttendance, saveMentorAttendance } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
} from "lucide-react";

interface AttendanceRecord {
  id: string;
  name: string;
  studentId: string;
  status: "present" | "absent" | "excused";
}

const INITIAL_ROSTER: AttendanceRecord[] = [
  { id: "1", name: "Linus W.", studentId: "GNX-STU-S101 · Sample ID", status: "present" },
  { id: "2", name: "Maria R.", studentId: "GNX-STU-S102 · Sample ID", status: "present" },
  { id: "3", name: "Priya K.", studentId: "GNX-STU-S103 · Sample ID", status: "excused" },
  { id: "4", name: "Noah D.", studentId: "GNX-STU-S104 · Sample ID", status: "absent" },
  { id: "5", name: "Ava L.", studentId: "GNX-STU-S105 · Sample ID", status: "present" },
];

export default function MentorAttendance() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [roster, setRoster] = useState<AttendanceRecord[]>(INITIAL_ROSTER);
  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");
  const [selectedSession] = useState("14 Oct · Generics live lab · 14:00–15:30 ET");
  const [selectedFilter] = useState("All learners · Cohort 2026-A");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [publishedNotice, setPublishedNotice] = useState(false);

  useEffect(() => {
    getMentorAttendance(selectedCourse, selectedMonth, selectedYear)
      .then((data) => {
        if (data && Array.isArray(data.roster) && data.roster.length > 0) {
          setRoster(data.roster);
        }
      })
      .catch((err) => console.warn("Attendance load failed:", err));
  }, [selectedCourse, selectedMonth, selectedYear]);

  const updateStatus = (id: string, status: "present" | "absent" | "excused") => {
    setRoster((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    setHasUnsavedChanges(true);
  };

  const markAllPresent = () => {
    setRoster((prev) => prev.map((r) => ({ ...r, status: "present" })));
    setHasUnsavedChanges(true);
  };

  const handlePublish = async () => {
    try {
      await saveMentorAttendance({
        courseName: selectedCourse,
        month: selectedMonth,
        year: selectedYear,
        sessionName: selectedSession,
        roster,
        published: true,
      });
      setHasUnsavedChanges(false);
      setPublishedNotice(true);
      setTimeout(() => setPublishedNotice(false), 3000);
    } catch {
      setHasUnsavedChanges(false);
      setPublishedNotice(true);
      setTimeout(() => setPublishedNotice(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Page Header */}
        <header className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-[#e9e9e9]">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1">
                MENTOR WORKSPACE / Attendance
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Course attendance register
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Mark assigned learners, review corrections and publish the session record.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePublish}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm whitespace-nowrap"
            >
              {publishedNotice ? "Published!" : "Save & publish attendance"}
            </button>
            <button
              className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Static Workflow Banner */}
          <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 text-xs text-[#575757]">
            <p className="font-bold text-[#1b1b1b]">Sample data • Static workflow design</p>
            <p className="mt-0.5">
              New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.
            </p>
          </div>

          {/* Selectors Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2 bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Course</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span className="truncate pr-2">{selectedCourse}</span>
                <ChevronDown size={14} className="text-[#888] shrink-0" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Month</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedMonth}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Year</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedYear}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>

            <div className="md:col-span-2 bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Session</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span className="truncate pr-2">{selectedSession}</span>
                <ChevronDown size={14} className="text-[#888] shrink-0" />
              </div>
            </div>

            <div className="md:col-span-2 bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Roster filter</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span className="truncate pr-2">{selectedFilter}</span>
                <ChevronDown size={14} className="text-[#888] shrink-0" />
              </div>
            </div>
          </div>

          {/* 4 Stats Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Session roster</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">24 learners</p>
              <p className="text-[11px] text-[#888]">Sample session subset</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Marked present</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">21</p>
              <p className="text-[11px] text-[#ff4d00]">Changes not yet published</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Absent / excused</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">2 / 1</p>
              <p className="text-[11px] text-[#888]">Labels maintained separately</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Correction queue</p>
              <p className="text-2xl font-bold text-[#1b1b1b] my-1 leading-tight">3</p>
              <p className="text-[11px] text-[#888]">Awaiting mentor review</p>
            </div>
          </section>

          {/* Main Layout Split */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Mark Attendance Table & Save History */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Mark Attendance Table Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#0f172a]">Mark attendance</h2>
                    <p className="text-xs text-[#575757]">Sample roster · Assigned course only</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-3 py-1.5 rounded-[6px] transition-colors">
                      Select all
                    </button>
                    <button
                      onClick={markAllPresent}
                      className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-3 py-1.5 rounded-[6px] transition-colors"
                    >
                      Bulk mark present
                    </button>
                    {hasUnsavedChanges && (
                      <span className="bg-[#fff0ea] text-[#ff4d00] text-[11px] font-semibold px-2 py-1 rounded-[6px]">
                        Unsaved changes
                      </span>
                    )}
                  </div>
                </div>

                {/* Roster List */}
                <div className="divide-y divide-[#e9e9e9]">
                  {roster.map((student) => (
                    <div
                      key={student.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#1b1b1b]">{student.name}</p>
                        <p className="text-xs text-[#888]">{student.studentId}</p>
                      </div>

                      {/* Status Toggle Pills */}
                      <div className="flex items-center gap-1.5 self-start sm:self-auto">
                        <button
                          onClick={() => updateStatus(student.id, "present")}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            student.status === "present"
                              ? "bg-[#fff0ea] border-2 border-[#ff4d00] text-[#ff4d00]"
                              : "bg-[#f8fafc] border border-[#e9e9e9] text-[#575757] hover:bg-gray-100"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full ${
                              student.status === "present" ? "bg-[#ff4d00]" : "border border-gray-400"
                            }`}
                          />
                          <span>Present</span>
                        </button>

                        <button
                          onClick={() => updateStatus(student.id, "absent")}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            student.status === "absent"
                              ? "bg-gray-100 border-2 border-gray-800 text-gray-900"
                              : "bg-[#f8fafc] border border-[#e9e9e9] text-[#575757] hover:bg-gray-100"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full ${
                              student.status === "absent" ? "bg-gray-900" : "border border-gray-400"
                            }`}
                          />
                          <span>Absent</span>
                        </button>

                        <button
                          onClick={() => updateStatus(student.id, "excused")}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                            student.status === "excused"
                              ? "bg-[#fff0ea] border-2 border-[#ff4d00] text-[#ff4d00]"
                              : "bg-[#f8fafc] border border-[#e9e9e9] text-[#575757] hover:bg-gray-100"
                          }`}
                        >
                          <span
                            className={`size-2 rounded-full ${
                              student.status === "excused" ? "bg-[#ff4d00]" : "border border-gray-400"
                            }`}
                          />
                          <span>Excused</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#e9e9e9] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#575757]">
                  <p>Showing 5 of 24 sample learners • Previous / Next</p>
                  <div className="flex items-center gap-3">
                    <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors">
                      Save draft
                    </button>
                    <button
                      onClick={handlePublish}
                      className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                    >
                      Publish to students
                    </button>
                  </div>
                </div>
              </div>

              {/* Save & Publish History Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Save &amp; publish history</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">Action</th>
                        <th className="py-2.5 px-3">Actor</th>
                        <th className="py-2.5 px-3">Timestamp</th>
                        <th className="py-2.5 px-3">Version</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      <tr className="bg-[#fff0ea]/40 font-semibold">
                        <td className="py-3 px-3 text-[#1b1b1b]">Session published</td>
                        <td className="py-3 px-3 text-[#575757]">Dr. Sarah Jenkins</td>
                        <td className="py-3 px-3 text-[#575757]">13 Oct, 16:10</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">v1.0</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Correction applied</td>
                        <td className="py-3 px-3 text-[#575757]">Dr. Sarah Jenkins</td>
                        <td className="py-3 px-3 text-[#575757]">12 Oct, 11:25</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">v1.1</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Draft saved</td>
                        <td className="py-3 px-3 text-[#575757]">Dr. Sarah Jenkins</td>
                        <td className="py-3 px-3 text-[#575757]">14 Oct, 15:35</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">v2 draft</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                  <span>Showing 3 sample records</span>
                  <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                    <span>← Previous</span>
                    <span>Page 1</span>
                    <span>Next →</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full lg:w-[360px] flex flex-col gap-6 shrink-0">
              {/* Correction Request Queue Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Correction request queue</h3>

                <div className="space-y-2.5 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <div className="flex items-center justify-between font-bold text-[#1b1b1b]">
                      <span>Noah D. • 08 October</span>
                      <span className="text-[#ff4d00] font-semibold text-[11px]">Open</span>
                    </div>
                    <p className="text-[11px] text-[#575757] mt-1">Says backup link was used • Under review</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <div className="flex items-center justify-between font-bold text-[#1b1b1b]">
                      <span>Priya K. • 10 October</span>
                      <span className="text-[#ff4d00] font-semibold text-[11px]">Open</span>
                    </div>
                    <p className="text-[11px] text-[#575757] mt-1">Medical excuse attachment provided</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <div className="flex items-center justify-between font-bold text-[#1b1b1b]">
                      <span>Ava L. • 07 October</span>
                      <span className="text-[#ff4d00] font-semibold text-[11px]">Open</span>
                    </div>
                    <p className="text-[11px] text-[#575757] mt-1">Session join time mismatch</p>
                  </div>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <p className="text-[10px] text-[#888] font-semibold uppercase mb-1">Review note</p>
                  <p className="text-[#1b1b1b]">Checking classroom participant log.</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button className="flex-1 bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2 rounded-[6px] transition-colors">
                    Accept
                  </button>
                  <button className="flex-1 bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[6px] transition-colors">
                    Decline
                  </button>
                </div>
              </div>

              {/* Publish Deliberately Card */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Publish deliberately</p>
                <p>
                  Saving a draft does not change the student&apos;s record. Publishing makes the selected session statuses visible and records your identity and timestamp.
                </p>
              </div>

              {/* Mentor Scope Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-2">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Mentor scope</h3>
                <p className="font-bold text-xs text-[#1b1b1b]">Dr. Sarah Jenkins</p>
                <p className="text-xs text-[#575757] leading-relaxed">
                  8 assigned courses · 2,847 students · 4.9 from 1.2k reviews · 28 pending code reviews
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace • Assigned-course access only • Existing identities and totals retained
          </p>
        </div>
      </main>
    </div>
  );
}
