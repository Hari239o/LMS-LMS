"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorDashboardStats, getMentorProfileData } from "@/lib/api";
import {
  Search,
  Bell,
  TrendingUp,
  Star,
  Award,
  Lock,
  Menu,
} from "lucide-react";

interface DynamicCourseItem {
  id: string;
  courseId: string;
  folderId?: string;
  title: string;
  subCourseName?: string;
  parentCourseTitle: string;
  category: string;
  status: string;
  students: number;
  rating: number;
}

export default function MentorDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<DynamicCourseItem[]>([]);

  const [stats, setStats] = useState({
    totalStudents: "0",
    activeCourses: "0 Courses",
    averageRating: "0.0 Rating",
  });

  const [profileCompletion, setProfileCompletion] = useState<number | null>(null);
  const [mentorIdNumber, setMentorIdNumber] = useState<string>("GNX-MN-001");

  useEffect(() => {
    getMentorDashboardStats()
      .then((data) => {
        if (data) {
          if (data.stats) {
            setStats({
              totalStudents: data.stats.totalStudents || "0",
              activeCourses: data.stats.activeCourses || "0 Courses",
              averageRating: data.stats.averageRating || "0.0 Rating",
            });
          }
          if (Array.isArray(data.courses)) {
            setCourses(data.courses);
          }
        }
      })
      .catch((err) => {
        console.warn("Backend mentor stats load failed:", err);
      });

    getMentorProfileData()
      .then((p) => {
        if (p) {
          setProfileCompletion(typeof p.profileCompletion === "number" ? p.profileCompletion : 10);
          if (p.mentorIdNumber) setMentorIdNumber(p.mentorIdNumber);
        }
      })
      .catch(() => {
        setProfileCompletion(40);
      });
  }, []);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full bg-[#F9FAFB] font-outfit flex overflow-hidden">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-hidden w-full min-w-0">
        {/* Fixed Header Bar */}
        <header className="relative z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-5 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
                Mentor Workspace
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex w-[240px] md:w-[320px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] px-3.5 py-2 items-center gap-2.5 shadow-xs">
                <Search size={16} className="text-[#888] shrink-0" />
                <input
                  type="text"
                  placeholder="Search courses, students, sessions..."
                  className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#94A3B8] bg-transparent outline-none"
                />
              </div>
              <button
                className="size-10 bg-white border border-[#E2E8F0] rounded-[10px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-xs shrink-0 cursor-pointer"
                aria-label="Notifications"
              >
                <Bell size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">
        <div className="p-5 sm:p-8 lg:p-10 flex flex-col gap-8 max-w-[1600px] w-full mx-auto">
          {/* Profile Completion / Official ID Card Banner */}
          {profileCompletion !== null && (
            <div
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm ${
                profileCompletion >= 100
                  ? "bg-gradient-to-r from-[#F0FDF4] to-[#DCFCE7] border-[#86EFAC]/60"
                  : "bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border-[#FDE68A]"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${
                    profileCompletion >= 100
                      ? "bg-[#16A34A] text-white shadow-xs"
                      : "bg-[#F59E0B]/20 text-[#D97706]"
                  }`}
                >
                  {profileCompletion >= 100 ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md tracking-wider ${
                        profileCompletion >= 100
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {profileCompletion >= 100 ? "Verified Official Mentor" : `Profile Incomplete (${profileCompletion}%)`}
                    </span>
                    <span className="text-[11px] font-mono text-[#94A3B8] font-bold">{mentorIdNumber}</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0F172A] mt-0.5">
                    {profileCompletion >= 100
                      ? "Official Geonixa Mentor Credential Active"
                      : "Complete 100% of Your Profile to Unlock Your Official Mentor ID Card"}
                  </h4>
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

          {/* Stats Row (3 Dynamic Cards: Total Students, Active Courses, Average Rating) */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Total Students</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.totalStudents}</p>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#10B981]">
                <TrendingUp size={14} />
                <span>Active Enrolled Cohorts</span>
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Active Courses</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.activeCourses}</p>
              <p className="text-xs sm:text-sm text-[#575757]">Assigned Curriculum</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-6 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#575757]">Average Rating</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#1b1b1b] my-2 leading-none">{stats.averageRating}</p>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#575757]">
                <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                <span>Verified Learner Feedback</span>
              </div>
            </div>
          </section>

          {/* Active Course Performance Section */}
          <div className="w-full flex flex-col gap-7">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm">
              <div className="mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-[#1b1b1b]">Active Course Performance</h2>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-sm min-w-[550px]">
                  <thead>
                    <tr className="border-b border-[#e9e9e9] text-xs font-semibold text-[#575757]">
                      <th className="py-3 px-2">COURSE TITLE</th>
                      <th className="py-3 px-2">STUDENTS</th>
                      <th className="py-3 px-2">STATUS</th>
                      <th className="py-3 px-2">RATING</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f0]">
                    {courses.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400 text-sm">
                          No courses currently assigned. Reach out to the admin portal team to assign courses to your mentor profile.
                        </td>
                      </tr>
                    ) : (
                      courses.map((course, idx) => (
                        <tr
                          key={`${course.id || 'course'}-${idx}`}
                          className={`hover:bg-gray-50/80 transition-colors ${idx % 2 === 1 ? "bg-[#f8fafc]/50" : ""}`}
                        >
                          <td className="py-4 px-2 font-semibold text-[#1b1b1b]">
                            <div className="flex flex-col">
                              <span>{course.title}</span>
                              <span className="text-[11px] text-slate-400 font-normal">{course.category}</span>
                            </div>
                          </td>
                          <td className="py-4 px-2 text-[#575757]">{course.students.toLocaleString()}</td>
                          <td className="py-4 px-2">
                            <span className="bg-[#EDEDED] text-[#1B1B1B] text-[11px] font-bold px-2.5 py-0.5 rounded-[6px]">
                              {course.status || "Active"}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <div className="flex items-center gap-1.5 font-semibold text-[#1b1b1b]">
                              <Star size={14} className="text-[#FF5A26] fill-[#FF5A26]" />
                              <span>{course.rating.toFixed(1)}</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}
