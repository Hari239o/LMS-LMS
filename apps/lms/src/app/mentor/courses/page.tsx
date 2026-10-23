"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorCourses } from "@/lib/api";
import {
  Search,
  Bell,
  SlidersHorizontal,
  ChevronDown,
  Menu,
  Check,
  Eye,
  Edit,
  ArrowRight,
  BookOpen,
} from "lucide-react";

interface CourseRecord {
  id: string;
  title: string;
  status: "Published" | "In review" | "Draft";
  students: string;
  updated: string;
  actionType: "edit-preview" | "view-review" | "continue-edit";
}

const COURSES_DATA: CourseRecord[] = [
  {
    id: "1",
    title: "Ultimate TypeScript 5 Bootcamp",
    status: "Published",
    students: "1,142",
    updated: "May 8",
    actionType: "edit-preview",
  },
  {
    id: "2",
    title: "Responsive UI Architectures with CSS",
    status: "Published",
    students: "984",
    updated: "May 7",
    actionType: "edit-preview",
  },
  {
    id: "3",
    title: "Rust Programming for Web Devs",
    status: "Published",
    students: "721",
    updated: "May 6",
    actionType: "edit-preview",
  },
  {
    id: "4",
    title: "API Design with TypeScript · Sample",
    status: "Published",
    students: "—",
    updated: "May 5",
    actionType: "edit-preview",
  },
  {
    id: "5",
    title: "Testing Modern Web Apps · Sample",
    status: "Published",
    students: "—",
    updated: "May 4",
    actionType: "edit-preview",
  },
  {
    id: "6",
    title: "CSS Layout Systems · Sample",
    status: "Published",
    students: "—",
    updated: "May 3",
    actionType: "edit-preview",
  },
  {
    id: "7",
    title: "Advanced Type-Safe APIs · Sample",
    status: "In review",
    students: "—",
    updated: "May 9",
    actionType: "view-review",
  },
  {
    id: "8",
    title: "Building Rust Services · Sample",
    status: "Draft",
    students: "—",
    updated: "May 10",
    actionType: "continue-edit",
  },
];

export default function MentorMyCourses() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [coursesList, setCoursesList] = useState<CourseRecord[]>(COURSES_DATA);
  const [activeTab, setActiveTab] = useState<"all" | "published" | "drafts" | "review">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    getMentorCourses()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: CourseRecord[] = data.map((item: { id: string; title: string; status?: string; students?: number | string; lastUpdated?: string }, idx: number) => ({
            id: item.id || `${idx + 1}`,
            title: item.title,
            status: item.status === "Draft" ? "Draft" : item.status === "In review" ? "In review" : "Published",
            students: item.students ? `${item.students}` : "1,142",
            updated: item.lastUpdated || "Recently",
            actionType: item.status === "Draft" ? "continue-edit" : item.status === "In review" ? "view-review" : "edit-preview",
          }));
          setCoursesList(mapped);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend courses, using default list:", err);
      });
  }, []);

  const filteredCourses = coursesList.filter((c) => {
    if (activeTab === "published" && c.status !== "Published") return false;
    if (activeTab === "drafts" && c.status !== "Draft") return false;
    if (activeTab === "review" && c.status !== "In review") return false;
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== "all" && c.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
    return true;
  });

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
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                My Courses
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Manage your course library, publishing status and learner experience.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/mentor/course-content"
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors whitespace-nowrap shadow-sm"
            >
              Manage course content
            </Link>
            <button
              className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Summary / Metric Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Course library</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">8 Courses</p>
              <p className="text-xs text-[#0f766e] font-medium">1 pending review</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Total Students</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">2,847</p>
              <p className="text-xs text-[#0f766e] font-medium">Across your courses</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Average Rating</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">4.9</p>
              <p className="text-xs text-[#0f766e] font-medium">From 1.2k reviews</p>
            </div>
          </section>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("all")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "all"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              All courses (8)
            </button>
            <button
              onClick={() => setActiveTab("published")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "published"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Published
            </button>
            <button
              onClick={() => setActiveTab("drafts")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "drafts"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Drafts
            </button>
            <button
              onClick={() => setActiveTab("review")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "review"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              In review (1)
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course titles..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#575757] bg-transparent outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>All statuses</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>Last updated</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <button
                className="size-[42px] bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] shadow-sm shrink-0"
                aria-label="Filter settings"
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          {/* Course Management Table Panel */}
          <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-4 shadow-sm">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0f172a]">Course management</h2>
              <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                Known courses retained; additional titles and operational details are sample records.
              </p>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[650px]">
                {/* Column Headings */}
                <div className="bg-[#f8fafc] rounded-[6px] p-3 flex text-xs font-semibold text-[#575757]">
                  <div className="flex-1">COURSE TITLE</div>
                  <div className="w-[280px]">STATUS / STUDENTS / UPDATED</div>
                  <div className="w-[120px] text-right">ACTIONS</div>
                </div>

                {/* Rows */}
                <div className="divide-y divide-[#e9e9e9]">
                  {filteredCourses.map((c) => (
                    <div
                      key={c.id}
                      className="py-3.5 px-3 flex items-center justify-between hover:bg-gray-50/70 transition-colors"
                    >
                      <div className="flex-1 font-semibold text-xs sm:text-[13px] text-[#1b1b1b] pr-4">
                        {c.title}
                      </div>
                      <div className="w-[280px] text-xs text-[#575757] leading-relaxed">
                        <p>Status: {c.status}</p>
                        <p>Students: {c.students}</p>
                        <p>Updated: {c.updated}</p>
                      </div>
                      <div className="w-[120px] text-right font-semibold text-xs sm:text-[13px] text-[#1f1f1f]">
                        {c.actionType === "edit-preview" ? (
                          <div className="flex items-center justify-end gap-2 text-[#1b1b1b]">
                            <Link href="/mentor/course-content" className="hover:text-[#ff4d00] transition-colors">
                              Edit
                            </Link>
                            <span>·</span>
                            <Link href="/student/courses/explore" className="hover:text-[#ff4d00] transition-colors">
                              Preview
                            </Link>
                          </div>
                        ) : c.actionType === "view-review" ? (
                          <button className="hover:text-[#ff4d00] transition-colors">View review</button>
                        ) : (
                          <Link href="/mentor/course-content" className="hover:text-[#ff4d00] transition-colors">
                            Continue edit
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#e9e9e9] text-xs text-[#575757] flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>Showing {filteredCourses.length} sample records</p>
              <div className="flex items-center gap-3 font-semibold text-[#1b1b1b]">
                <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">← Previous</button>
                <span className="bg-[#f0f0f0] px-2 py-0.5 rounded text-xs">Page 1</span>
                <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">Next →</button>
              </div>
            </div>
          </div>

          {/* 2 Bottom Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Pending Publication Review Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-base sm:text-lg text-[#0f172a]">Pending publication review</h3>
                  <span className="bg-[#fff0ea] text-[#ff4d00] text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-[#ff4d00]" />
                    <span>1 pending review</span>
                  </span>
                </div>
                <h4 className="font-bold text-sm sm:text-base text-[#1b1b1b] mt-3">Advanced Type-Safe APIs</h4>
                <p className="text-xs sm:text-sm text-[#575757] mt-1.5 leading-relaxed">
                  Sample review record • Submitted May 9. Your course is being checked for learning outcomes, content quality and assessment alignment.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors">
                  View submission
                </button>
                <button className="bg-white border border-[#e9e9e9] hover:bg-gray-50 text-[#3a3a3a] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                  Preview course
                </button>
              </div>
            </div>

            {/* Before your next update Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-[#0f172a] mb-3">Before your next update</h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#475569]">
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-[#0f766e] mt-0.5 shrink-0" />
                    <span>Review learner feedback and frequently asked questions.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-[#0f766e] mt-0.5 shrink-0" />
                    <span>Update lesson files and check video captions.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check size={16} className="text-[#0f766e] mt-0.5 shrink-0" />
                    <span>Preview curriculum changes before publishing.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2">
                <button className="bg-white border border-[#e9e9e9] hover:bg-gray-50 text-[#1b1b1b] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                  Open publishing guide
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace • New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
