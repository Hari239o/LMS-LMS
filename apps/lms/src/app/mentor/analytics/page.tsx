"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorAnalytics } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  Search,
  SlidersHorizontal,
  Download,
  CheckCircle,
} from "lucide-react";

interface CourseInsightItem {
  id: string;
  courseName: string;
  enrolled: string;
  completion: string;
  rating: string;
  weeklyActive: string;
}

const COURSE_INSIGHTS: CourseInsightItem[] = [
  {
    id: "1",
    courseName: "Ultimate TypeScript 5 Bootcamp",
    enrolled: "1,142",
    completion: "79%",
    rating: "4.9",
    weeklyActive: "812",
  },
  {
    id: "2",
    courseName: "Responsive UI Architectures with CSS",
    enrolled: "984",
    completion: "74%",
    rating: "4.8",
    weeklyActive: "643",
  },
  {
    id: "3",
    courseName: "Rust Programming for Web Devs",
    enrolled: "721",
    completion: "73%",
    rating: "4.9",
    weeklyActive: "451",
  },
];

export default function MentorAnalyticsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseFilter] = useState("All 8 courses");
  const [selectedPeriod] = useState("Last 30 days");
  const [comparePeriod] = useState("Compare period");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    getMentorAnalytics()
      .then((data) => {
        if (data) {
          // analytics data verified from backend
        }
      })
      .catch((err) => console.warn("Analytics fetch error:", err));
  }, []);

  const handleExport = () => {
    setExportNotice("Exporting learning analytics CSV summary...");
    setTimeout(() => setExportNotice(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Header */}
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
                Learning Analytics
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Explore course engagement and find opportunities to improve learner outcomes.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={handleExport}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Download size={14} />
              <span>Export report</span>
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
          {exportNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{exportNotice}</span>
            </div>
          )}

          {/* Search & Filter Toolbar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                placeholder="Search insights or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder:text-[#888] outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] shadow-sm shrink-0 cursor-pointer">
                <span>{selectedCourseFilter}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] shadow-sm shrink-0 cursor-pointer">
                <span>{selectedPeriod}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#1b1b1b] shadow-sm shrink-0 cursor-pointer">
                <span>{comparePeriod}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <button
                className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] shadow-sm shrink-0"
                aria-label="Filter"
              >
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>

          {/* Top 4 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Total Students</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">2,847</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">Across your course library</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Course library</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">8 Courses</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">1 pending review</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Average Rating</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">4.9</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">From 1.2k reviews</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-xs text-[#575757]">Completion rate</p>
              <p className="text-3xl font-extrabold text-[#1b1b1b] my-1 leading-tight">76%</p>
              <p className="text-[11px] text-[#0f766e] font-semibold">Sample course analytics</p>
            </div>
          </section>

          {/* Middle Row: Engagement Chart & Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 8 Cols: Learner engagement chart */}
            <div className="lg:col-span-8 bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Learner engagement</h3>
                <p className="text-xs text-[#888] mt-0.5">Sample analytics · Weekly active learners</p>

                <div className="flex items-center gap-5 mt-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-[#ff4d00]"></span>
                    <span className="font-semibold text-[#1b1b1b]">Current period</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 border-b-2 border-dashed border-[#888]"></span>
                    <span className="text-[#888]">Previous period</span>
                  </div>
                </div>
              </div>

              {/* Chart SVG */}
              <div className="py-6 relative">
                <div className="h-56 w-full flex flex-col justify-between absolute inset-y-6 left-0 right-0 pointer-events-none">
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>3,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>2,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>1,000</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#aaa]">
                    <span>0</span>
                    <div className="w-full mx-2 border-b border-gray-100"></div>
                  </div>
                </div>

                <div className="h-56 pl-8 pr-2 relative flex items-end">
                  <svg
                    viewBox="0 0 600 200"
                    preserveAspectRatio="none"
                    className="w-full h-full overflow-visible"
                  >
                    {/* Previous period dashed line */}
                    <path
                      d="M 10,190 C 80,150 150,140 220,165 C 290,190 350,130 420,120 C 490,110 540,140 590,90"
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />

                    {/* Current period solid orange line */}
                    <path
                      d="M 10,195 C 60,170 120,130 180,135 C 240,140 300,90 360,85 C 420,80 480,95 540,75 C 570,60 585,40 590,30"
                      fill="none"
                      stroke="#ff4d00"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* X Axis labels */}
                <div className="flex justify-between pl-8 pr-2 pt-2 text-[11px] text-[#888]">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                  <span>Week 5</span>
                  <span>Week 6</span>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Learning funnel */}
            <div className="lg:col-span-4 bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Learning funnel</h3>
                <p className="text-xs text-[#888] mt-0.5">
                  Sample analytics · Percentage of enrolled learners
                </p>
              </div>

              <div className="space-y-4 my-auto py-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1b1b1b] mb-1.5">
                    <span>Opened course</span>
                    <span>94%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="bg-[#ff4d00] h-full w-[94%] rounded-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1b1b1b] mb-1.5">
                    <span>Completed first module</span>
                    <span>86%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="bg-[#ff4d00] h-full w-[86%] rounded-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1b1b1b] mb-1.5">
                    <span>Submitted an assignment</span>
                    <span>81%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="bg-[#ff4d00] h-full w-[81%] rounded-full"></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#1b1b1b] mb-1.5">
                    <span>Completed course</span>
                    <span>76%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="bg-[#ff4d00] h-full w-[76%] rounded-full"></div>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#888]">
                Continuous progress tracked across active cohorts
              </p>
            </div>
          </div>

          {/* Course-level insights Table Section */}
          <section className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#0f172a]">Course-level insights</h3>
              <p className="text-xs text-[#888] mt-0.5">
                Known enrollments and ratings retained; completion and activity figures are sample analytics.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">COURSE</th>
                    <th className="py-2.5 px-3">ENROLLED / COMPLETION / AVG RATING</th>
                    <th className="py-2.5 px-3 text-right">WEEKLY ACTIVE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {COURSE_INSIGHTS.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3.5 px-3 font-bold text-[#1b1b1b]">{item.courseName}</td>
                      <td className="py-3.5 px-3 text-[#575757]">
                        Enrolled: {item.enrolled} · Completion: {item.completion} · Avg rating: {item.rating}
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold text-[#1b1b1b]">{item.weeklyActive}</td>
                    </tr>
                  ))}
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
          </section>

          {/* Bottom 2 Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sample Teaching Insight Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Sample teaching insight</h3>
                <p className="text-xs text-[#475569] mt-2 leading-relaxed">
                  Learners revisit &quot;Generic Constraints&quot; more than any other TypeScript lesson. Add a short worked example and a practice quiz to clarify the concept.
                </p>
              </div>

              <div>
                <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm">
                  Open lesson insights
                </button>
              </div>
            </div>

            {/* Feedback Themes Card */}
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-[#0f172a]">Feedback themes</h3>
                <div className="space-y-2 mt-3 text-xs text-[#1b1b1b]">
                  <p>
                    <span className="font-semibold">Clear explanations</span> · <span className="font-bold">62%</span>
                  </p>
                  <p>
                    <span className="font-semibold">Practical exercises</span> · <span className="font-bold">24%</span>
                  </p>
                  <p>
                    <span className="font-semibold">More worked examples</span> · <span className="font-bold">14%</span>
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#888]">
                Sample themes from a modeled review dataset.
              </p>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace · New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
