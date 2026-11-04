"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  Eye, 
  X, 
  Check
} from "lucide-react";
import { getAdminAttendance } from "@/lib/api";

export interface StudentAttendanceRecord {
  id: string;
  submissionId?: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseName: string;
  sessionName: string;
  date: string;
  status: "present" | "absent" | "excused";
  markedByMentorId: string;
  markedByMentorName: string;
  markedByMentorEmail: string;
  markedAt: number;
}

export interface MentorAttendanceRecord {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorEmail: string;
  sessionTitle: string;
  date: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  notes?: string;
  markedByAdminEmail: string;
  createdAt: number;
}

export interface BarDataPoint {
  month: string;
  fullMonth: string;
  year?: string;
  presentCount: number;
  totalCount: number;
  rate: number;
}

interface AttendanceAnalyticsSectionProps {
  compact?: boolean;
  title?: string;
  subtitle?: string;
}

export default function AttendanceAnalyticsSection({
  title = "Platform Attendance & Learner Growth",
  subtitle = "Live bar graph analytics for live class attendance and mentor participation",
}: AttendanceAnalyticsSectionProps) {
  const [activeTab, setActiveTab] = useState<"students" | "mentors">("students");
  const [loading, setLoading] = useState(true);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // Data states
  const [studentBarData, setStudentBarData] = useState<BarDataPoint[]>([]);
  const [mentorBarData, setMentorBarData] = useState<BarDataPoint[]>([]);
  const [studentRecords, setStudentRecords] = useState<StudentAttendanceRecord[]>([]);
  const [mentorRecords, setMentorRecords] = useState<MentorAttendanceRecord[]>([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    presentCount: 0,
    absentCount: 0,
    excusedCount: 0,
    rate: 0,
  });

  // Modal inspection state for student
  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentAttendanceRecord | null>(null);

  // Search filter
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let ignore = false;
    getAdminAttendance(activeTab)
      .then((res) => {
        if (!ignore && res) {
          if (activeTab === "students") {
            setStudentBarData(res.barData || []);
            setStudentRecords(res.records || []);
          } else {
            setMentorBarData(res.barData || []);
            setMentorRecords(res.records || []);
          }
          if (res.summary) {
            setSummary(res.summary);
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(`Failed to load ${activeTab} attendance:`, err);
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [activeTab]);


  const activeBarData = activeTab === "students" ? studentBarData : mentorBarData;
  const maxRate = Math.max(...activeBarData.map((b) => b.rate), 100);

  const filteredStudentRecords = studentRecords.filter((s) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      s.studentName.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q) ||
      s.courseName.toLowerCase().includes(q) ||
      s.markedByMentorName.toLowerCase().includes(q)
    );
  });

  const filteredMentorRecords = mentorRecords.filter((m) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      m.mentorName.toLowerCase().includes(q) ||
      m.sessionTitle.toLowerCase().includes(q) ||
      m.mentorEmail.toLowerCase().includes(q)
    );
  });

  const handleInspectStudent = (student: StudentAttendanceRecord) => {
    setSelectedStudent(student);
    setInspectModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Main Bar Graph Card */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
        {/* Header with Title and Attendance Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500] animate-pulse" />
              <h3 className="text-base font-extrabold text-[#0F172A]">{title}</h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
          </div>

          {/* ATTENDANCE TOGGLE (Students Attendance vs Mentor Attendance) */}
          <div className="flex items-center bg-[#F1F5F9] p-1 rounded-xl self-start sm:self-auto border border-[#E2E8F0]">
            <button
              onClick={() => setActiveTab("students")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "students"
                  ? "bg-[#FF5500] text-white shadow-sm"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Students Attendance</span>
            </button>
            <button
              onClick={() => setActiveTab("mentors")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "mentors"
                  ? "bg-[#0F172A] text-white shadow-sm"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Mentor Attendance</span>
            </button>
          </div>
        </div>

        {/* Top Summary KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
              Overall Rate
            </span>
            <p className="text-xl font-extrabold text-[#0F172A] mt-1">
              {loading ? "..." : `${summary.rate}%`}
            </p>
            <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">
              Live session verified
            </p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
              Present
            </span>
            <p className="text-xl font-extrabold text-emerald-600 mt-1">
              {loading ? "..." : summary.presentCount}
            </p>
            <p className="text-[10px] text-[#64748B] mt-0.5">Attended sessions</p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
              Absent
            </span>
            <p className="text-xl font-extrabold text-red-500 mt-1">
              {loading ? "..." : summary.absentCount}
            </p>
            <p className="text-[10px] text-[#64748B] mt-0.5">Unexcused misses</p>
          </div>

          <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
              Total Logged
            </span>
            <p className="text-xl font-extrabold text-[#0F172A] mt-1">
              {loading ? "..." : summary.totalCount}
            </p>
            <p className="text-[10px] text-[#64748B] mt-0.5">Verified roster marks</p>
          </div>
        </div>

        {/* BAR GRAPH TYPE CHART (Replaces wavy line image) */}
        <div className="space-y-2 mt-6">
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>Monthly Attendance Performance Index</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-3 h-3 rounded ${
                    activeTab === "students"
                      ? "bg-gradient-to-t from-[#FF5500] to-[#FF772A]"
                      : "bg-gradient-to-t from-[#0F172A] to-[#334155]"
                  }`}
                />
                <span className="font-bold text-[#0F172A]">
                  {activeTab === "students" ? "Student Attendance Rate" : "Mentor Presence Rate"}
                </span>
              </span>
            </div>
          </div>

          <div className="h-56 w-full flex flex-col justify-end pt-6 pb-2 relative">
            {/* Background Grid Horizontal Guidelines */}
            <div className="absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-dashed border-slate-200/70 w-full flex items-center justify-end pr-1 text-[10px] text-slate-400 font-semibold">
                100%
              </div>
              <div className="border-b border-dashed border-slate-200/70 w-full flex items-center justify-end pr-1 text-[10px] text-slate-400 font-semibold">
                75%
              </div>
              <div className="border-b border-dashed border-slate-200/70 w-full flex items-center justify-end pr-1 text-[10px] text-slate-400 font-semibold">
                50%
              </div>
              <div className="border-b border-dashed border-slate-200/70 w-full flex items-center justify-end pr-1 text-[10px] text-slate-400 font-semibold">
                25%
              </div>
              <div className="border-b border-slate-200 w-full flex items-center justify-end pr-1 text-[10px] text-slate-400 font-semibold">
                0%
              </div>
            </div>

            {/* Bars Container */}
            <div
              className="relative z-10 grid gap-3 sm:gap-6 h-40 items-end px-2 sm:px-6"
              style={{
                gridTemplateColumns: `repeat(${Math.max(activeBarData.length, 1)}, minmax(0, 1fr))`,
              }}
            >
              {activeBarData.map((item, index) => {
                const heightPct = Math.min(100, Math.max(12, Math.round((item.rate / maxRate) * 100)));
                const isHovered = hoveredBarIndex === index;
                const isCurrent = index === activeBarData.length - 1;

                return (
                  <div
                    key={item.month}
                    className="group relative flex flex-col items-center justify-end h-full cursor-pointer"
                    onMouseEnter={() => setHoveredBarIndex(index)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Hover Tooltip */}
                    <div
                      className={`absolute bottom-[calc(100%+6px)] z-30 transition-all duration-200 pointer-events-none flex flex-col items-center ${
                        isHovered
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 translate-y-1"
                      }`}
                    >
                      <div className="bg-[#0F172A] text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/80 text-center whitespace-nowrap">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {item.fullMonth} {item.year || new Date().getFullYear()}
                        </p>
                        <p className="text-sm font-extrabold text-[#FF5500] mt-0.5">
                          {item.rate}% Attendance
                        </p>
                        <p className="text-[10px] text-slate-300 mt-0.5">
                          {item.presentCount} present · {item.totalCount} marked
                        </p>
                      </div>
                      <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-[#0F172A]" />
                    </div>

                    {/* Bar Item */}
                    <div className="w-full max-w-[54px] flex flex-col items-center justify-end h-full">
                      <span
                        className={`text-[10px] font-bold mb-1.5 transition-colors ${
                          isHovered
                            ? activeTab === "students"
                              ? "text-[#FF5500] font-black"
                              : "text-[#0F172A] font-black"
                            : isCurrent
                            ? "text-[#0F172A]"
                            : "text-[#64748B]"
                        }`}
                      >
                        {item.rate}%
                      </span>
                      <div
                        className="w-full rounded-t-xl transition-all duration-300 relative hover:brightness-110"
                        style={{
                          height: `${heightPct}%`,
                          minHeight: "16px",
                          background:
                            activeTab === "students"
                              ? isCurrent || isHovered
                                ? "linear-gradient(180deg, #FF661A 0%, #FF5500 100%)"
                                : "linear-gradient(180deg, #FFA166 0%, #FF661A 100%)"
                              : isCurrent || isHovered
                              ? "linear-gradient(180deg, #1E293B 0%, #0F172A 100%)"
                              : "linear-gradient(180deg, #475569 0%, #334155 100%)",
                          boxShadow: isHovered
                            ? activeTab === "students"
                              ? "0 8px 16px -2px rgba(255, 85, 0, 0.4)"
                              : "0 8px 16px -2px rgba(15, 23, 42, 0.4)"
                            : "none",
                        }}
                      >
                        <div className="absolute top-0 inset-x-0 h-1 bg-white/40 rounded-t-xl" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* X-Axis Month Labels */}
            <div
              className="grid gap-3 sm:gap-6 pt-2 border-t border-slate-100 text-center text-xs font-semibold text-[#64748B] px-2 sm:px-6"
              style={{
                gridTemplateColumns: `repeat(${Math.max(activeBarData.length, 1)}, minmax(0, 1fr))`,
              }}
            >
              {activeBarData.map((item) => (
                <span key={item.month} className="truncate">
                  {item.month}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DETAILED ATTENDANCE LOG TABLE */}
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-[#0F172A]">
              {activeTab === "students"
                ? "Live Session Student Attendance Records"
                : "Admin-Marked Mentor Attendance Log"}
            </h4>
            <p className="text-xs text-[#64748B]">
              {activeTab === "students"
                ? "Click any student row to inspect which mentor marked their attendance"
                : "Verified mentor attendance recorded in Mentor Access section"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder={
                activeTab === "students"
                  ? "Search learner, ID, course, or mentor..."
                  : "Search mentor, session, or email..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:border-[#FF5500] w-52 sm:w-64"
            />
          </div>
        </div>

        {/* Tab 1: STUDENTS ATTENDANCE TABLE */}
        {activeTab === "students" && (
          <div className="overflow-x-auto w-full text-xs">
            <table className="w-full text-left min-w-[750px]">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                  <th className="pb-3">Learner Name & ID</th>
                  <th className="pb-3">Course & Live Session</th>
                  <th className="pb-3">Session Date</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Marked By Mentor</th>
                  <th className="pb-3 text-right">Audit Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8FAFC]">
                {filteredStudentRecords.length > 0 ? (
                  filteredStudentRecords.map((record) => (
                    <tr
                      key={record.id}
                      onClick={() => handleInspectStudent(record)}
                      className="hover:bg-orange-50/40 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-[#0F172A] text-xs">
                            {record.studentName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[#0F172A] group-hover:text-[#FF5500] transition-colors">
                              {record.studentName}
                            </p>
                            <p className="text-[10px] text-[#64748B] font-mono">{record.studentId}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5">
                        <p className="font-semibold text-[#0F172A]">{record.courseName}</p>
                        <p className="text-[10px] text-[#64748B]">{record.sessionName}</p>
                      </td>

                      <td className="py-3.5 text-[#475569] font-medium">{record.date}</td>

                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            record.status === "present"
                              ? "bg-emerald-100 text-emerald-700"
                              : record.status === "absent"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {record.status === "present" && <CheckCircle2 className="w-3 h-3" />}
                          {record.status === "absent" && <XCircle className="w-3 h-3" />}
                          {record.status === "excused" && <Clock className="w-3 h-3" />}
                          {record.status}
                        </span>
                      </td>

                      {/* WHICH MENTOR MARKED THE ATTENDANCE */}
                      <td className="py-3.5">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 group-hover:bg-orange-100/60 rounded-lg text-slate-800 transition-colors border border-slate-200/60">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
                          <div className="text-left">
                            <span className="font-bold text-[11px] block leading-tight">
                              {record.markedByMentorName || "Certified Mentor"}
                            </span>
                            <span className="text-[9px] text-[#64748B] block leading-tight">
                              {record.markedByMentorEmail || "Live Class Mentor"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInspectStudent(record);
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-[#FF5500] bg-orange-50 hover:bg-[#FF5500] hover:text-white rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[#64748B]">
                      No student attendance records matching criteria. Live classroom submissions from mentors will appear here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: MENTORS ATTENDANCE TABLE */}
        {activeTab === "mentors" && (
          <div className="overflow-x-auto w-full text-xs">
            <table className="w-full text-left min-w-[700px]">
              <thead>
                <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                  <th className="pb-3">Mentor Name & ID</th>
                  <th className="pb-3">Session & Topic</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Marked By</th>
                  <th className="pb-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8FAFC]">
                {filteredMentorRecords.length > 0 ? (
                  filteredMentorRecords.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                            {m.mentorName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-[#0F172A]">{m.mentorName}</p>
                            <p className="text-[10px] text-[#64748B]">{m.mentorEmail}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5">
                        <p className="font-semibold text-[#0F172A]">{m.sessionTitle}</p>
                      </td>

                      <td className="py-3.5 text-[#475569] font-medium">{m.date}</td>

                      <td className="py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            m.status === "PRESENT"
                              ? "bg-emerald-100 text-emerald-700"
                              : m.status === "ABSENT"
                              ? "bg-red-100 text-red-700"
                              : m.status === "LATE"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {m.status === "PRESENT" && <Check className="w-3 h-3" />}
                          {m.status === "ABSENT" && <X className="w-3 h-3" />}
                          {m.status}
                        </span>
                      </td>

                      <td className="py-3.5">
                        <span className="text-[11px] font-semibold text-[#475569] bg-slate-100 px-2 py-0.5 rounded">
                          {m.markedByAdminEmail || "Super Admin"}
                        </span>
                      </td>

                      <td className="py-3.5 text-[#64748B] text-[11px]">
                        {m.notes || "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-[#64748B]">
                      No mentor attendance records recorded yet. Admin can mark mentor attendance in the Mentor Access section.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* STUDENT ATTENDANCE INSPECTOR MODAL */}
      {inspectModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200 font-['Outfit',sans-serif]">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-[#FF5500] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    Student Attendance Verification
                  </h3>
                  <p className="text-xs text-[#64748B]">Live session audit & mentor attribution</p>
                </div>
              </div>
              <button
                onClick={() => setInspectModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="py-5 space-y-4">
              {/* Student identity card */}
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Student Details
                  </span>
                  <p className="text-base font-extrabold text-[#0F172A] mt-0.5">
                    {selectedStudent.studentName}
                  </p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    {selectedStudent.studentId} · {selectedStudent.studentEmail}
                  </p>
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black uppercase ${
                      selectedStudent.status === "present"
                        ? "bg-emerald-100 text-emerald-800"
                        : selectedStudent.status === "absent"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedStudent.status === "present" && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {selectedStudent.status === "absent" && <XCircle className="w-3.5 h-3.5" />}
                    {selectedStudent.status === "excused" && <Clock className="w-3.5 h-3.5" />}
                    {selectedStudent.status}
                  </span>
                </div>
              </div>

              {/* Course & Session details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Course</span>
                  <p className="font-bold text-[#0F172A] mt-1">{selectedStudent.courseName}</p>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Session Date</span>
                  <p className="font-bold text-[#0F172A] mt-1">{selectedStudent.date}</p>
                </div>
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Class Topic</span>
                <p className="font-bold text-[#0F172A] mt-1">{selectedStudent.sessionName}</p>
              </div>

              {/* WHICH MENTOR MARKED THE ATTENDANCE (PRIMARY REQUIREMENT) */}
              <div className="p-4 bg-gradient-to-br from-orange-50 via-white to-amber-50 border border-orange-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#FF5500]" />
                  <span className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wide">
                    Marked & Verified By Mentor
                  </span>
                </div>

                <div className="pt-2 border-t border-orange-200/60 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-[#0F172A]">
                      {selectedStudent.markedByMentorName || "Certified Mentor"}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {selectedStudent.markedByMentorEmail || "Live Class Mentor"}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 bg-white border border-orange-200 rounded-lg text-[10px] font-bold text-[#FF5500]">
                    Live Workspace
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 pt-1">
                  Recorded at:{" "}
                  <strong className="text-slate-700">
                    {new Date(selectedStudent.markedAt).toLocaleString()}
                  </strong>
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setInspectModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors"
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
