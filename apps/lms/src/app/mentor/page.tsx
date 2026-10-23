"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorDashboardStats, getMentorProfileData } from "@/lib/api";
import {
  Search,
  Bell,
  TrendingUp,
  AlertTriangle,
  Code,
  AlertCircle,
  FileCheck,
  Star,
  BookOpen,
  ChevronDown,
  Users,
  Calendar,
  UploadCloud,
  ShieldCheck,
  Award,
  FileText,
  Video,
  ExternalLink,
  Upload,
  FileEdit,
  FolderGit2,
  StickyNote,
  Download,
  Eye,
  Send,
  WifiOff,
  Lock,
  MessageCircle,
  ClipboardList,
  Menu,
} from "lucide-react";
import Image from "next/image";

export default function MentorDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [remarks, setRemarks] = useState(
    "The cohort has shown strong engagement with the generics module this month. Average quiz score improved by 9 points vs September. Recommend that students revisit the conditional types exercise before the final assessment. Overall trajectory is positive — several students are on track for distinction grades."
  );
  const [selectedCourse, setSelectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth, setSelectedMonth] = useState("October 2026");
  const [stats, setStats] = useState({
    totalStudents: "2,847",
    activeCourses: "8 Courses",
    averageRating: "4.9 Rating",
    monthlyRevenue: "$12,450",
  });
  const [profileCompletion, setProfileCompletion] = useState<number | null>(null);
  const [mentorIdNumber, setMentorIdNumber] = useState<string>("GNX-MTR-8492");

  useEffect(() => {
    getMentorDashboardStats()
      .then((data) => {
        if (data) {
          setStats({
            totalStudents: data.activeStudents ? `${data.activeStudents}` : "2,847",
            activeCourses: data.totalCourses ? `${data.totalCourses} Courses` : "8 Courses",
            averageRating: data.averageRating ? `${data.averageRating} Rating` : "4.9 Rating",
            monthlyRevenue: data.monthlyEarnings || "$12,450",
          });
        }
      })
      .catch((err) => {
        console.warn("Backend mentor stats load failed, using local values:", err);
      });

    getMentorProfileData()
      .then((p) => {
        if (p) {
          setProfileCompletion(typeof p.profileCompletion === "number" ? p.profileCompletion : 10);
          if (p.mentorIdNumber) setMentorIdNumber(p.mentorIdNumber);
        }
      })
      .catch(() => {
        // Fallback default
        setProfileCompletion(40);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Header Bar */}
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
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#1b1b1b] tracking-tight leading-tight">
                Mentor Workspace
              </h1>
              <p className="text-xs sm:text-sm text-[#575757] mt-1">
                Monitor student progress, manage sessions, publish reports, and handle course operations.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex-1 md:w-[320px] bg-white border border-[#e9e9e9] rounded-[10px] px-3.5 py-2 flex items-center gap-2.5 shadow-sm">
              <Search size={18} className="text-[#888] shrink-0" />
              <input
                type="text"
                placeholder="Search courses, students, sessions..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#737373] bg-transparent outline-none"
              />
            </div>
            <button
              className="size-10 bg-white border border-[#e9e9e9] rounded-[10px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-7 max-w-[1400px]">
          {/* Profile Completion & Official ID Card Alert Banner */}
          {profileCompletion !== null && (
            <div
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
                profileCompletion >= 100
                  ? "bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-emerald-200"
                  : "bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-amber-200"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    profileCompletion >= 100
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {profileCompletion >= 100 ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        profileCompletion >= 100
                          ? "bg-emerald-200 text-emerald-900"
                          : "bg-amber-200 text-amber-900"
                      }`}
                    >
                      {profileCompletion >= 100 ? "100% Verified Profile" : `Profile Incomplete (${profileCompletion}%)`}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {mentorIdNumber}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#0F172A] mt-1">
                    {profileCompletion >= 100
                      ? "Official GEONIXA Mentor ID Card is Active"
                      : "Complete 100% of Your Profile to Unlock Your Official Mentor ID Card"}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5 max-w-xl">
                    {profileCompletion >= 100
                      ? "All KYC and payout details are verified. You can preview, print, or download your official digital educator credential."
                      : "Admin granted access to your email. You must manually complete your personal, expertise, KYC, and bank details to 100% to receive your ID card."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end shrink-0">
                <Link
                  href="/mentor/profile"
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 whitespace-nowrap ${
                    profileCompletion >= 100
                      ? "bg-[#2D5A43] hover:bg-[#1B3B2B] text-white"
                      : "bg-[#FF5500] hover:bg-[#E64D00] text-white"
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span>{profileCompletion >= 100 ? "View Official ID Card" : "Complete Profile (100%) →"}</span>
                </Link>
              </div>
            </div>
          )}

          {/* Stats Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Total Students</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.totalStudents}</p>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#10B981]">
                <TrendingUp size={14} />
                <span>+12% this month</span>
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Active Courses</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.activeCourses}</p>
              <p className="text-xs sm:text-sm text-[#575757]">1 pending review</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Average Rating</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.averageRating}</p>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#575757]">
                <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                <span>From 1.2k review votes</span>
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Monthly Revenue</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.monthlyRevenue}</p>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#10B981]">
                <TrendingUp size={14} />
                <span>+22% vs last month</span>
              </div>
            </div>
          </section>

          {/* Attention Queue */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="size-7 bg-[#FF5A26]/10 rounded-[6px] flex items-center justify-center text-[#FF5A26]">
                <AlertTriangle size={16} />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#1b1b1b]">Attention Queue</h2>
              <span className="bg-[#FF5A26] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                6 items
              </span>
              <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#888] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]">
                Sample Data
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: Pending Code Reviews */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex items-center justify-between gap-4 shadow-sm hover:border-[#FF5A26]/30 transition-all">
                <div className="flex items-center gap-3.5">
                  <div className="size-11 rounded-[10px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                    <Code size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1b1b1b]">Pending Code Reviews</h3>
                    <p className="text-xs text-[#575757] line-clamp-1 mt-0.5">
                      Required review before Friday · TypeScript Bootcamp
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="size-10 bg-[#FF5A26]/10 text-[#FF5A26] font-extrabold text-base rounded-[10px] flex items-center justify-center">
                    28
                  </span>
                  <Link
                    href="/mentor/assignments"
                    className="bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-2 rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    Review Now
                  </Link>
                </div>
              </div>

              {/* Card 2: Student LMS Issues */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex items-center justify-between gap-4 shadow-sm hover:border-[#FF5A26]/30 transition-all">
                <div className="flex items-center gap-3.5">
                  <div className="size-11 rounded-[10px] bg-[#f5f5f5] flex items-center justify-center text-[#575757] shrink-0">
                    <AlertCircle size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1b1b1b]">Student LMS Issues</h3>
                    <p className="text-xs text-[#575757] line-clamp-1 mt-0.5">
                      Access errors, video playback failures reported
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="size-10 bg-[#f5f5f5] text-[#3a3a3a] font-extrabold text-base rounded-[10px] flex items-center justify-center">
                    5
                  </span>
                  <Link
                    href="/mentor/student-issues"
                    className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs font-bold px-3 py-2 rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    View Issues
                  </Link>
                </div>
              </div>

              {/* Card 3: Exam Submissions */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex items-center justify-between gap-4 shadow-sm hover:border-[#FF5A26]/30 transition-all">
                <div className="flex items-center gap-3.5">
                  <div className="size-11 rounded-[10px] bg-[#f5f5f5] flex items-center justify-center text-[#575757] shrink-0">
                    <FileCheck size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1b1b1b]">Exam Submissions</h3>
                    <p className="text-xs text-[#575757] line-clamp-1 mt-0.5">
                      Mid-term · Rust Programming · due today
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="size-10 bg-[#f5f5f5] text-[#3a3a3a] font-extrabold text-base rounded-[10px] flex items-center justify-center">
                    14
                  </span>
                  <Link
                    href="/mentor/exams"
                    className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs font-bold px-3 py-2 rounded-[8px] transition-colors whitespace-nowrap"
                  >
                    Grade Exams
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Dashboard Split Layout */}
          <div className="flex flex-col xl:flex-row gap-7 items-start">
            {/* Left Main Column */}
            <div className="flex-1 flex flex-col gap-7 w-full">
              {/* Active Course Performance Table */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm">
                <div className="mb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-[#1b1b1b]">Active Course Performance</h2>
                  <p className="text-xs sm:text-sm text-[#575757] mt-1">
                    Track enrollment, revenue, and learner satisfaction across your active mentor-led courses.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-xs font-semibold text-[#575757]">
                        <th className="py-3 px-2">COURSE TITLE</th>
                        <th className="py-3 px-2">STUDENTS</th>
                        <th className="py-3 px-2">REVENUE</th>
                        <th className="py-3 px-2">RATING</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      <tr className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">Ultimate TypeScript 5 Bootcamp</td>
                        <td className="py-4 px-2 text-[#575757]">1,142</td>
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">$8,540</td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-1.5 font-semibold text-[#1b1b1b]">
                            <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                            <span>4.9</span>
                          </div>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-50/80 transition-colors bg-[#f8fafc]/50">
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">
                          Responsive UI Architectures with CSS
                        </td>
                        <td className="py-4 px-2 text-[#575757]">984</td>
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">$6,210</td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-1.5 font-semibold text-[#1b1b1b]">
                            <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                            <span>4.8</span>
                          </div>
                        </td>
                      </tr>
                      <tr className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">Rust Programming for Web Devs</td>
                        <td className="py-4 px-2 text-[#575757]">721</td>
                        <td className="py-4 px-2 font-semibold text-[#1b1b1b]">$12,450</td>
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-1.5 font-semibold text-[#1b1b1b]">
                            <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                            <span>4.9</span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Assigned Course Context Section */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="bg-[#FF5A26] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-[6px]">
                        COURSE CONTEXT
                      </span>
                      <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#888] text-[11px] font-semibold px-2 py-0.5 rounded-[6px]">
                        Sample Data
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1b1b1b]">{selectedCourse}</h2>
                  </div>
                  <button className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] hover:bg-gray-100 transition-colors self-start sm:self-auto">
                    <BookOpen size={14} className="text-[#575757]" />
                    <span>Switch Course</span>
                    <ChevronDown size={12} className="text-[#888]" />
                  </button>
                </div>

                {/* 2 Context Cards: Attendance & Materials */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Attendance Card */}
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26]">
                          <Users size={16} />
                        </div>
                        <h3 className="font-bold text-sm text-[#1b1b1b]">Attendance</h3>
                      </div>
                      <span className="bg-[#ededed] text-[#1b1b1b] text-[11px] font-bold px-2 py-0.5 rounded-[4px]">
                        ↑ High
                      </span>
                    </div>

                    <div className="flex items-baseline gap-4">
                      <div>
                        <p className="text-2xl sm:text-[28px] font-extrabold text-[#1b1b1b] leading-tight">91%</p>
                        <p className="text-[12px] text-[#888]">Class average</p>
                      </div>
                      <div className="text-xs text-[#575757] space-y-0.5 border-l border-[#e9e9e9] pl-3">
                        <p>Sessions held: 18 / 20</p>
                        <p className="text-[#FF5A26] font-medium">Low-attendance alerts: 4 students</p>
                      </div>
                    </div>

                    <div className="w-full bg-[#e9e9e9] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#FF5A26] h-full rounded-full w-[91%]" />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link
                        href="/mentor/attendance"
                        className="bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors"
                      >
                        <Calendar size={13} />
                        <span>Mark Attendance</span>
                      </Link>
                      <Link
                        href="/mentor/attendance"
                        className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs font-semibold px-3 py-2 rounded-[8px] transition-colors"
                      >
                        View Full Register
                      </Link>
                    </div>
                  </div>

                  {/* Course Materials Card */}
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26]">
                        <UploadCloud size={16} />
                      </div>
                      <h3 className="font-bold text-sm text-[#1b1b1b]">Course Materials</h3>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2 p-1.5 rounded bg-white border border-[#e9e9e9]/60">
                        <div className="flex items-center gap-2 truncate">
                          <FileText size={14} className="text-[#575757] shrink-0" />
                          <span className="truncate text-[#3a3a3a]">Module 12 — Generics Workbook.pdf</span>
                        </div>
                        <span className="bg-[#ededed] text-[#1f1f1f] text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0">
                          Live
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 p-1.5 rounded bg-white border border-[#e9e9e9]/60">
                        <div className="flex items-center gap-2 truncate">
                          <Video size={14} className="text-[#575757] shrink-0" />
                          <span className="truncate text-[#3a3a3a]">Lecture 13 — Advanced Patterns.mp4</span>
                        </div>
                        <span className="bg-[#fff0ea] text-[#FF5A26] text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0">
                          Draft
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 p-1.5 rounded bg-white border border-[#e9e9e9]/60">
                        <div className="flex items-center gap-2 truncate">
                          <ExternalLink size={14} className="text-[#575757] shrink-0" />
                          <span className="truncate text-[#3a3a3a]">Reference: TS Handbook v5.3</span>
                        </div>
                        <span className="bg-[#ededed] text-[#1f1f1f] text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0">
                          Live
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link
                        href="/mentor/course-content"
                        className="bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors"
                      >
                        <Upload size={13} />
                        <span>Upload New</span>
                      </Link>
                      <Link
                        href="/mentor/resources"
                        className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs font-semibold px-3 py-2 rounded-[8px] transition-colors"
                      >
                        Manage All
                      </Link>
                    </div>
                  </div>
                </div>

                {/* 3 Quick Ops Chips */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                        <FileEdit size={16} />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Exams</p>
                        <p className="text-[11px] text-[#888]">3 scheduled · 1 draft</p>
                      </div>
                    </div>
                    <Link
                      href="/mentor/exams"
                      className="bg-[#FF5A26]/10 hover:bg-[#FF5A26]/20 text-[#1b1b1b] text-xs font-bold px-2.5 py-1.5 rounded-[6px] transition-colors"
                    >
                      Manage
                    </Link>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                        <FolderGit2 size={16} />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Projects</p>
                        <p className="text-[11px] text-[#888]">12 submitted · 4 pending</p>
                      </div>
                    </div>
                    <Link
                      href="/mentor/projects"
                      className="bg-[#FF5A26]/10 hover:bg-[#FF5A26]/20 text-[#1b1b1b] text-xs font-bold px-2.5 py-1.5 rounded-[6px] transition-colors"
                    >
                      Review
                    </Link>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                        <StickyNote size={16} />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Course Notes</p>
                        <p className="text-[11px] text-[#888]">8 mentor notes · 2 pinned</p>
                      </div>
                    </div>
                    <Link
                      href="/mentor/resources"
                      className="bg-[#FF5A26]/10 hover:bg-[#FF5A26]/20 text-[#1b1b1b] text-xs font-bold px-2.5 py-1.5 rounded-[6px] transition-colors"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              </div>

              {/* Monthly Report Workflow Section */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="bg-[#FF5A26] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-[6px]">
                        MONTHLY REPORT
                      </span>
                      <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#888] text-[11px] font-semibold px-2 py-0.5 rounded-[6px]">
                        Sample Data
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1b1b1b]">Draft / Publish Monthly Reports</h2>
                  </div>
                  <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] rounded-[8px] px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-[#3a3a3a] transition-colors self-start sm:self-auto">
                    <Download size={14} />
                    <span>Export PDF</span>
                  </button>
                </div>

                {/* Course & Month Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} className="text-[#575757]" />
                      <span className="text-xs sm:text-sm font-semibold text-[#1b1b1b]">{selectedCourse}</span>
                    </div>
                    <ChevronDown size={14} className="text-[#888]" />
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-[#575757]" />
                      <span className="text-xs sm:text-sm font-semibold text-[#1b1b1b]">{selectedMonth}</span>
                    </div>
                    <ChevronDown size={14} className="text-[#888]" />
                  </div>
                </div>

                {/* Status Bar & Steps */}
                <div className="bg-[#fff0ea] border border-[#FF5A26]/20 rounded-[10px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-[8px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                      <FileEdit size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#1b1b1b]">Draft in Progress — October Report</h4>
                      <p className="text-xs text-[#575757]">3 of 5 sections completed · Last saved 2 hours ago</p>
                    </div>
                  </div>

                  {/* 5-Step Progress Indicator */}
                  <div className="flex items-center gap-1.5 self-center">
                    {[1, 2, 3].map((step) => (
                      <React.Fragment key={step}>
                        <div className="size-7 rounded-full bg-[#FF5A26] text-white font-bold text-xs flex items-center justify-center shadow-sm">
                          {step}
                        </div>
                        <div className="w-4 h-0.5 bg-[#FF5A26]" />
                      </React.Fragment>
                    ))}
                    {[4, 5].map((step, idx) => (
                      <React.Fragment key={step}>
                        <div className="size-7 rounded-full bg-[#e9e9e9] text-[#888] font-bold text-xs flex items-center justify-center">
                          {step}
                        </div>
                        {idx === 0 && <div className="w-4 h-0.5 bg-[#e9e9e9]" />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* 3 KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#888]">Attendance</span>
                      <span className="bg-[#ededed] text-[#1b1b1b] font-bold px-1.5 py-0.5 rounded text-[10px]">
                        ↑ Good
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-[#1b1b1b] leading-tight">90%</p>
                    <div className="w-full bg-[#e9e9e9] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#FF5A26] h-full rounded-full w-[90%]" />
                    </div>
                    <p className="text-[11px] text-[#888]">18 of 20 sessions attended</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#888]">Performance Score</span>
                      <span className="bg-[#fff0ea] text-[#FF5A26] font-bold px-1.5 py-0.5 rounded text-[10px]">
                        Improving
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-[#1b1b1b] leading-tight">83 / 100</p>
                    <div className="w-full bg-[#e9e9e9] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#FF5A26] h-full rounded-full w-[83%]" />
                    </div>
                    <p className="text-[11px] text-[#888]">Quizzes: 87 · Assignments: 79</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#888]">Module Progress</span>
                      <span className="bg-[#ededed] text-[#1b1b1b] font-bold px-1.5 py-0.5 rounded text-[10px]">
                        On Track
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-[#1b1b1b] leading-tight">68%</p>
                    <div className="w-full bg-[#e9e9e9] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#FF5A26] h-full rounded-full w-[68%]" />
                    </div>
                    <p className="text-[11px] text-[#888]">17 of 25 modules completed</p>
                  </div>
                </div>

                {/* Remarks Editor */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageCircle size={14} className="text-[#FF5A26]" />
                      <h4 className="font-bold text-xs sm:text-sm text-[#1b1b1b]">Mentor&apos;s Remarks — Draft</h4>
                    </div>
                    <span className="bg-[#ededed] text-[#1b1b1b] text-[10px] font-semibold px-2 py-0.5 rounded">
                      Auto-saved
                    </span>
                  </div>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[8px] p-3 text-xs sm:text-sm text-[#3a3a3a] leading-relaxed outline-none focus:border-[#FF5A26] transition-colors resize-y"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/mentor/monthly-reports"
                    className="bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] flex items-center gap-2 transition-colors"
                  >
                    <FileEdit size={14} />
                    <span>Continue Editing Draft</span>
                  </Link>
                  <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] flex items-center gap-2 transition-colors">
                    <Eye size={14} />
                    <span>Preview Report</span>
                  </button>
                  <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] flex items-center gap-2 transition-colors">
                    <Send size={14} />
                    <span>Publish to Students</span>
                  </button>
                  <button className="text-xs sm:text-sm text-[#888] hover:text-[#575757] px-3 py-2 transition-colors">
                    Discard Draft
                  </button>
                </div>

                {/* Previously Published Reports */}
                <div className="border-t border-[#e9e9e9] pt-4 space-y-2.5">
                  <h4 className="font-bold text-xs sm:text-sm text-[#1b1b1b]">Previously Published Reports</h4>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-2 rounded-full bg-[#888]" />
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">September 2026 Report</p>
                        <p className="text-[11px] text-[#888]">Published 05 Oct 2026 · 1,142 students notified</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="bg-[#FF5A26]/10 hover:bg-[#FF5A26]/20 text-[#1b1b1b] text-xs font-bold px-2.5 py-1 rounded-[6px] transition-colors">
                        View
                      </button>
                      <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#5c5c5c] text-xs font-semibold px-2.5 py-1 rounded-[6px] transition-colors">
                        Export
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-2 rounded-full bg-[#888]" />
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">August 2026 Report</p>
                        <p className="text-[11px] text-[#888]">Published 03 Sep 2026 · 1,091 students notified</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="bg-[#FF5A26]/10 hover:bg-[#FF5A26]/20 text-[#1b1b1b] text-xs font-bold px-2.5 py-1 rounded-[6px] transition-colors">
                        View
                      </button>
                      <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#5c5c5c] text-xs font-semibold px-2.5 py-1 rounded-[6px] transition-colors">
                        Export
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Activity Sidebar */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0">
              {/* Upcoming Live Classes Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base sm:text-lg text-[#1b1b1b]">Upcoming Live Classes</h3>
                  <span className="bg-[#FF5A26]/10 text-[#FF5A26] text-[11px] font-bold px-2 py-0.5 rounded-[4px]">
                    LIVE
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#f8f8f8] rounded-[6px] p-2 text-center w-[54px] shrink-0 border border-[#e9e9e9]">
                      <p className="text-[11px] font-bold text-[#FF5A26] uppercase">MAY</p>
                      <p className="text-lg font-extrabold text-[#1b1b1b] leading-tight">12</p>
                    </div>
                    <div className="flex-1 truncate">
                      <p className="font-semibold text-xs sm:text-sm text-[#1b1b1b] truncate">
                        TypeScript Generics Deep-Dive
                      </p>
                      <p className="text-xs text-[#575757] mt-0.5">14:00 PM EST · 120 enrolled</p>
                    </div>
                  </div>

                  <div className="border-t border-[#f0f0f0]" />

                  <div className="flex items-center gap-3">
                    <div className="bg-[#f8f8f8] rounded-[6px] p-2 text-center w-[54px] shrink-0 border border-[#e9e9e9]">
                      <p className="text-[11px] font-bold text-[#FF5A26] uppercase">MAY</p>
                      <p className="text-lg font-extrabold text-[#1b1b1b] leading-tight">15</p>
                    </div>
                    <div className="flex-1 truncate">
                      <p className="font-semibold text-xs sm:text-sm text-[#1b1b1b] truncate">
                        CSS Architecture Q&amp;A Office Hours
                      </p>
                      <p className="text-xs text-[#575757] mt-0.5">10:00 AM EST · 84 enrolled</p>
                    </div>
                  </div>
                </div>

                <Link
                  href="/mentor/live-classes"
                  className="bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold py-2.5 px-4 rounded-[8px] flex items-center justify-center gap-2 transition-colors mt-1"
                >
                  <Video size={14} />
                  <span>Schedule New Session</span>
                </Link>
              </div>

              {/* Pending Code Reviews Card */}
              <Link
                href="/mentor/assignments"
                className="bg-white border border-[#e9e9e9] hover:border-[#FF5A26]/40 rounded-[12px] p-5 flex items-center justify-between gap-3 shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-[10px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                    <ClipboardList size={20} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-[#1b1b1b]">Pending Code Reviews</h4>
                    <p className="text-xs text-[#575757]">Required review before Friday</p>
                  </div>
                </div>
                <span className="bg-[#FF5A26]/10 text-[#FF5A26] font-bold text-sm px-2.5 py-1 rounded-[12px]">
                  28
                </span>
              </Link>

              {/* Student Issues Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base sm:text-lg text-[#1b1b1b]">Student Issues</h3>
                  <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#888] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]">
                    Sample Data
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="size-8 rounded-[6px] bg-[#FF5A26]/10 flex items-center justify-center text-[#FF5A26] shrink-0">
                        <WifiOff size={16} />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-[#1b1b1b] truncate">Video playback failing</p>
                        <p className="text-[11px] text-[#888] truncate">Module 11 · 3 students affected</p>
                      </div>
                    </div>
                    <span className="bg-[#fff0ea] text-[#FF5A26] font-bold text-[10px] px-2 py-0.5 rounded shrink-0">
                      Open
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="size-8 rounded-[6px] bg-[#f5f5f5] flex items-center justify-center text-[#575757] shrink-0">
                        <Lock size={16} />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-[#1b1b1b] truncate">Access permission error</p>
                        <p className="text-[11px] text-[#888] truncate">Lecture 12 PDF · 1 student</p>
                      </div>
                    </div>
                    <span className="bg-[#fff0ea] text-[#FF5A26] font-bold text-[10px] px-2 py-0.5 rounded shrink-0">
                      Open
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="size-8 rounded-[6px] bg-[#f5f5f5] flex items-center justify-center text-[#575757] shrink-0">
                        <MessageCircle size={16} />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-[#1b1b1b] truncate">Quiz submission lost</p>
                        <p className="text-[11px] text-[#888] truncate">Module 10 · Escalated to LMS</p>
                      </div>
                    </div>
                    <span className="bg-[#ededed] text-[#1b1b1b] font-bold text-[10px] px-2 py-0.5 rounded shrink-0">
                      Resolved
                    </span>
                  </div>
                </div>

                <Link
                  href="/mentor/student-issues"
                  className="w-full bg-[#f5f5f5] hover:bg-[#ebebeb] border border-[#e9e9e9] text-[#3a3a3a] text-xs font-semibold py-2.5 px-3 rounded-[8px] text-center transition-colors mt-1"
                >
                  View All Issues (5)
                </Link>
              </div>

              {/* Top Performers Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base sm:text-lg text-[#1b1b1b]">Top Performers</h3>
                  <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#888] text-[11px] font-semibold px-2 py-0.5 rounded-[4px]">
                    Sample Data
                  </span>
                </div>
                <p className="text-xs text-[#888] -mt-1">TypeScript 5 Bootcamp · October 2026</p>

                <div className="space-y-2.5">
                  <div className="bg-[#FF5A26]/5 border border-[#FF5A26]/20 rounded-[10px] p-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="size-6 rounded-full bg-[#FF5A26] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        1
                      </span>
                      <div className="size-8 rounded-full bg-gray-200 overflow-hidden relative shrink-0">
                        <Image src="/images/sarah_jenkins.jpg" alt="Linus W." fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Linus W.</p>
                        <p className="text-[10px] text-[#888]">Score: 96 · Att: 100%</p>
                      </div>
                    </div>
                    <span className="bg-[#FF5A26] text-white font-bold text-[11px] px-2.5 py-1 rounded-full shrink-0">
                      2,140 XP
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="size-6 rounded-full bg-[#d9d9d9] text-[#5c5c5c] font-bold text-xs flex items-center justify-center shrink-0">
                        2
                      </span>
                      <div className="size-8 rounded-full bg-gray-200 overflow-hidden relative shrink-0">
                        <Image src="/images/sarah_jenkins.jpg" alt="Maria R." fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Maria R.</p>
                        <p className="text-[10px] text-[#888]">Score: 91 · Att: 93%</p>
                      </div>
                    </div>
                    <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#3a3a3a] font-bold text-[11px] px-2.5 py-1 rounded-full shrink-0">
                      1,970 XP
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-2.5 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="size-6 rounded-full bg-[#ededed] text-[#5c5c5c] font-bold text-xs flex items-center justify-center shrink-0">
                        3
                      </span>
                      <div className="size-8 rounded-full bg-gray-200 overflow-hidden relative shrink-0">
                        <Image src="/images/sarah_jenkins.jpg" alt="Priya K." fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1b1b1b]">Priya K.</p>
                        <p className="text-[10px] text-[#888]">Score: 88 · Att: 95%</p>
                      </div>
                    </div>
                    <span className="bg-[#f5f5f5] border border-[#e9e9e9] text-[#3a3a3a] font-bold text-[11px] px-2.5 py-1 rounded-full shrink-0">
                      1,820 XP
                    </span>
                  </div>
                </div>

                <Link
                  href="/mentor/analytics"
                  className="w-full bg-[#FF5A26] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 px-3 rounded-[8px] text-center transition-colors mt-1"
                >
                  Full Leaderboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
