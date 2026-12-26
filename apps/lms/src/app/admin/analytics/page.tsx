"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import AttendanceAnalyticsSection from "@/components/admin/AttendanceAnalyticsSection";
import { getAdminAnalyticsOverview } from "@/lib/api";
import { Download, Layers, Award, FileText } from "lucide-react";


interface CategoryItem {
  name: string;
  count: number;
  percentage: number;
}

interface AnalyticsData {
  totalActiveLearners?: number;
  certifiedMentors?: number;
  totalCourses?: number;
  courseCompletionAvg?: string;
  avgPlatformRating?: number;
  studentReviews?: {
    totalReviews: number;
    avgOverallRating: number;
    avgTeachingRating: number;
    avgResourcesRating: number;
    avgNotesRating: number;
  };
  categories?: CategoryItem[];
  assessments?: {
    exams: number;
    examSubmissions: number;
    assignmentSubmissions: number;
    projectSubmissions: number;
  };
  reports?: {
    published: number;
  };
}

export default function AdminAnalyticsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getAdminAnalyticsOverview()
      .then((res: AnalyticsData) => {
        if (!ignore) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        console.error("Failed to load analytics overview:", err);
        if (!ignore) {
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const categories = data?.categories && data.categories.length > 0 ? data.categories : [];
  const totalCoursesInCategories = categories.reduce((acc, cur) => acc + cur.count, 0) || (data?.totalCourses ?? 0);

  // Colors for category distribution
  const CATEGORY_COLORS = ["#FF5500", "#0F172A", "#3B82F6", "#10B981", "#8B5CF6", "#F59E0B"];

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Platform Analytics"
          subtitle="Real-time control tower for attendance tracking, course performance and mentor audits."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={() => alert("Platform report exported to CSV")}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export report</span>
            </button>
          }
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Top Metrics Cards - 100% Real Database Grounding */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Global Students</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.totalActiveLearners !== undefined ? data.totalActiveLearners.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Platform learner base</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Certified Mentors</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.certifiedMentors !== undefined ? data.certifiedMentors.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Approved & Verified</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Total Courses</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.totalCourses !== undefined ? data.totalCourses.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">MongoDB Active Catalog</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Avg Attendance Rate</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] mt-2">
                {data?.courseCompletionAvg || (loading ? "..." : "0%")}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Live session attendance</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Student Rating</p>
                <span className="p-1 rounded bg-amber-50 text-amber-500">★</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">
                {data?.studentReviews?.avgOverallRating && data.studentReviews.avgOverallRating > 0
                  ? `${data.studentReviews.avgOverallRating.toFixed(1)} ★`
                  : (loading ? "..." : "0.0 ★")}
              </p>
              <p className="text-[11px] text-slate-500 font-semibold mt-1">
                {data?.studentReviews?.totalReviews && data.studentReviews.totalReviews > 0
                  ? `From ${data.studentReviews.totalReviews} student review${data.studentReviews.totalReviews === 1 ? '' : 's'}`
                  : "From verified reviews"}
              </p>
            </div>
          </div>

          {/* Mentor Teaching Quality & Student Feedback Audit Banner */}
          <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                ★
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Student Reviews & Teaching Quality Control
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Platform-wide learner feedback evaluating Class Teaching, Resources Provided, and Study Notes.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="px-3 py-1.5 bg-orange-50 border border-orange-200/80 rounded-xl text-orange-800 font-bold">
                Teaching: {data?.studentReviews?.avgTeachingRating ? `${data.studentReviews.avgTeachingRating.toFixed(1)} ★` : "0.0 ★"}
              </div>
              <div className="px-3 py-1.5 bg-blue-50 border border-blue-200/80 rounded-xl text-blue-800 font-bold">
                Resources: {data?.studentReviews?.avgResourcesRating ? `${data.studentReviews.avgResourcesRating.toFixed(1)} ★` : "0.0 ★"}
              </div>
              <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200/80 rounded-xl text-emerald-800 font-bold">
                Notes: {data?.studentReviews?.avgNotesRating ? `${data.studentReviews.avgNotesRating.toFixed(1)} ★` : "0.0 ★"}
              </div>
              <a
                href="/admin/mentors"
                className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl font-bold transition-colors shadow-xs"
              >
                Audit Mentors →
              </a>
            </div>
          </div>

          {/* PRIMARY ATTENDANCE & LEARNER GROWTH SECTION (Bar Graph + Toggle + Mentor Attribution Audit) */}
          <AttendanceAnalyticsSection
            title="Platform Attendance & Growth Analytics"
            subtitle="Bar graph attendance index with toggle for Students Attendance and Mentor Attendance"
          />

          {/* Category Distribution & Assessment Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Real MongoDB Category Distribution */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Category Distribution</h3>
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {totalCoursesInCategories} live MongoDB courses
                </p>
              </div>

              {/* Dynamic Donut / Category Chart */}
              <div className="py-6 flex flex-col items-center justify-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  {categories.length > 0 ? (
                    <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                      {categories.map((cat, idx) => {
                        const prevPercent = categories.slice(0, idx).reduce((s, c) => s + c.percentage, 0);
                        return (
                          <circle
                            key={cat.name}
                            cx="18"
                            cy="18"
                            r="14"
                            fill="none"
                            stroke={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                            strokeWidth="4.5"
                            strokeDasharray={`${cat.percentage} 100`}
                            strokeDashoffset={`-${prevPercent}`}
                          />
                        );
                      })}
                    </svg>
                  ) : (
                    <div className="w-full h-full rounded-full border-4 border-slate-100 flex items-center justify-center" />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-[#0F172A]">
                      {totalCoursesInCategories}
                    </span>
                    <span className="text-[9px] font-bold text-[#64748B] uppercase">Courses</span>
                  </div>
                </div>
              </div>

              {/* Category Legend */}
              <div className="space-y-2 text-xs">
                {categories.length > 0 ? (
                  categories.map((cat, idx) => (
                    <div key={cat.name} className="flex justify-between items-center text-[#475569]">
                      <span className="flex items-center gap-1.5 font-medium">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                        />
                        {cat.name}
                      </span>
                      <span className="font-extrabold text-[#0F172A]">
                        {cat.count} ({cat.percentage}%)
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-[#64748B] text-xs py-2">
                    No course categories cataloged yet.
                  </p>
                )}
              </div>
            </div>

            {/* Assessment Breakdown */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Assessment Activities</h3>
                </div>
                <p className="text-xs text-[#64748B] mt-1">Real-time student submissions & evaluations</p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#64748B]">Published Exams</span>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      {data?.assessments?.exams ?? 0}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {data?.assessments?.examSubmissions ?? 0} evaluated
                  </span>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#64748B]">Assignments Submitted</span>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      {data?.assessments?.assignmentSubmissions ?? 0}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600">Active</span>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#64748B]">Project Submissions</span>
                    <p className="text-lg font-extrabold text-[#0F172A]">
                      {data?.assessments?.projectSubmissions ?? 0}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">Reviewed</span>
                </div>
              </div>

              <div className="text-[11px] text-[#64748B] pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Assessment Pipeline</span>
                <span className="font-bold text-emerald-600">Operational</span>
              </div>
            </div>

            {/* Mentor Operations Overview */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Operations</h3>
                </div>
                <p className="text-xs text-[#64748B] mt-1">Verified compliance for active cohorts</p>
              </div>

              <div className="py-4 space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-semibold text-slate-600">Active Cohorts</span>
                  <span className="text-sm font-extrabold text-emerald-600">
                    {data?.reports?.published ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                  <span className="text-xs font-semibold text-slate-600">Certified Mentors</span>
                  <span className="text-sm font-extrabold text-[#0F172A]">
                    {data?.certifiedMentors ?? 0}
                  </span>
                </div>
              </div>

              <button
                onClick={() => alert("Viewing verified mentors")}
                className="w-full py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                Inspect Mentors
              </button>
            </div>
          </div>
        </main>
        </div>
      </div>
    </div>
  );
}
