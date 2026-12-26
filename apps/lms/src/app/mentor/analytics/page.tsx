"use client";

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorAnalytics } from "@/lib/api";
import {
  Menu,
  ChevronDown,
  Search,
  Download,
  Star,
  GraduationCap,
  FolderDown,
  FileText,
  Sparkles,
  MessageSquareQuote,
  Lightbulb,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

interface StudentReviewItem {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  courseId: string;
  folderId?: string | null;
  rating: number;
  teachingRating: number;
  resourcesRating: number;
  notesRating: number;
  review: string;
  createdAt: number | string;
}

interface RatingDistributionItem {
  stars: number;
  count: number;
  percentage: number;
}

interface CourseBreakdownItem {
  title: string;
  reviewsCount: number;
  avgRating: number;
}

interface TeachingRecommendation {
  category: string;
  score: number;
  status: "excellent" | "good" | "needs_improvement";
  title: string;
  actionTip: string;
}

interface AnalyticsData {
  avgOverallRating: number;
  avgTeachingRating: number;
  avgResourcesRating: number;
  avgNotesRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistributionItem[];
  courseBreakdown: CourseBreakdownItem[];
  recommendations: TeachingRecommendation[];
  reviews: StudentReviewItem[];
}

export default function MentorAnalyticsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [selectedStarFilter, setSelectedStarFilter] = useState("ALL");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const loadAnalytics = () => {
    setLoading(true);
    getMentorAnalytics()
      .then((res) => {
        if (res) {
          setData({
            avgOverallRating: Number(res.avgOverallRating ?? res.avgSessionRating ?? 0),
            avgTeachingRating: Number(res.avgTeachingRating ?? res.avgOverallRating ?? 0),
            avgResourcesRating: Number(res.avgResourcesRating ?? res.avgOverallRating ?? 0),
            avgNotesRating: Number(res.avgNotesRating ?? res.avgOverallRating ?? 0),
            totalReviews: Number(res.totalReviews ?? res.reviewsCount ?? 0),
            ratingDistribution: Array.isArray(res.ratingDistribution) ? res.ratingDistribution : [],
            courseBreakdown: Array.isArray(res.courseBreakdown) ? res.courseBreakdown : [],
            recommendations: Array.isArray(res.recommendations) ? res.recommendations : [],
            reviews: Array.isArray(res.reviews) ? res.reviews : [],
          });
        }
      })
      .catch((err) => {
        console.warn("Analytics fetch error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) {
        loadAnalytics();
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const allReviews = useMemo(() => data?.reviews || [], [data?.reviews]);

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return allReviews.filter((rev) => {
      // Course filter
      if (selectedCourse !== "ALL" && rev.courseTitle !== selectedCourse) {
        return false;
      }
      // Star filter
      if (selectedStarFilter !== "ALL") {
        const starNum = parseInt(selectedStarFilter, 10);
        if (Math.round(rev.rating) !== starNum) return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = rev.studentName.toLowerCase().includes(q);
        const matchComment = rev.review.toLowerCase().includes(q);
        const matchCourse = rev.courseTitle.toLowerCase().includes(q);
        if (!matchName && !matchComment && !matchCourse) return false;
      }
      return true;
    });
  }, [allReviews, selectedCourse, selectedStarFilter, searchQuery]);

  const handleExport = () => {
    if (!data?.reviews || data.reviews.length === 0) {
      setExportNotice("No reviews to export yet.");
      setTimeout(() => setExportNotice(null), 2500);
      return;
    }

    const headers = [
      "Student Name",
      "Course",
      "Overall Rating",
      "Teaching Quality",
      "Resources Provided",
      "Notes & Code",
      "Review Comment",
      "Date",
    ];

    const rows = data.reviews.map((r) => [
      `"${r.studentName.replace(/"/g, '""')}"`,
      `"${r.courseTitle.replace(/"/g, '""')}"`,
      r.rating,
      r.teachingRating,
      r.resourcesRating,
      r.notesRating,
      `"${r.review.replace(/"/g, '""')}"`,
      `"${new Date(r.createdAt).toLocaleDateString()}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `teaching_reviews_report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setExportNotice("Exported student reviews report successfully!");
    setTimeout(() => setExportNotice(null), 3000);
  };

  const overallRating = data?.avgOverallRating || 0;
  const teachingRating = data?.avgTeachingRating || 0;
  const resourcesRating = data?.avgResourcesRating || 0;
  const notesRating = data?.avgNotesRating || 0;
  const totalReviews = data?.totalReviews || 0;

  const coursesList = useMemo(() => {
    const titles = Array.from(new Set(allReviews.map((r) => r.courseTitle).filter(Boolean)));
    return titles;
  }, [allReviews]);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Header */}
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
                  Teaching Quality & Reviews Analytics
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="bg-[#FF5500] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-[8px] transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>Export Report</span>
              </button>
              <button
                onClick={loadAnalytics}
                className="size-10 bg-white border border-[#E2E8F0] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-xs shrink-0 cursor-pointer"
                aria-label="Refresh Data"
                title="Refresh Analytics"
              >
                <RefreshCw size={16} className={loading ? "animate-spin text-[#FF5500]" : ""} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {exportNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3.5 rounded-xl flex items-center gap-2 shadow-xs animate-fadeIn">
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              <span>{exportNotice}</span>
            </div>
          )}

          {/* Top 4 KPI Metrics - 100% Grounded in Student Review Ratings */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Overall Rating Card */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Overall Teaching Rating
                  </span>
                  <div className="p-1.5 rounded-lg bg-amber-50 text-amber-500">
                    <Sparkles size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                    {overallRating > 0 ? overallRating.toFixed(1) : "0.0"}
                  </p>
                  <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
                </div>
                {/* Gold Stars */}
                <div className="flex items-center gap-1 mt-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      className={
                        star <= Math.round(overallRating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200 fill-slate-100"
                      }
                    />
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-semibold mt-3 pt-3 border-t border-slate-100">
                {totalReviews > 0
                  ? `From ${totalReviews} verified student review${totalReviews === 1 ? "" : "s"}`
                  : "No student reviews yet"}
              </p>
            </div>

            {/* Class Teaching Quality */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Class Teaching
                  </span>
                  <div className="p-1.5 rounded-lg bg-orange-50 text-[#FF5500]">
                    <GraduationCap size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                    {teachingRating > 0 ? teachingRating.toFixed(1) : "0.0"}
                  </p>
                  <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Delivery, pacing & clarity
                </p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-[#FF5500] h-full rounded-full transition-all duration-500"
                    style={{ width: `${(teachingRating / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Resources Provided Quality */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Resources Provided
                  </span>
                  <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                    <FolderDown size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                    {resourcesRating > 0 ? resourcesRating.toFixed(1) : "0.0"}
                  </p>
                  <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  PDFs, PPTs, videos & links
                </p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(resourcesRating / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Notes & Study Material */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between shadow-xs hover:border-slate-300 transition-all">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Notes & Materials
                  </span>
                  <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                    <FileText size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mt-2">
                  <p className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] leading-tight">
                    {notesRating > 0 ? notesRating.toFixed(1) : "0.0"}
                  </p>
                  <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Code notes & cheat-sheets
                </p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${(notesRating / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Middle Section: Rating Breakdown & Mentor Teaching Skill Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 5 Cols: Rating Distribution & Dimension Bars */}
            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-extrabold text-base text-[#0F172A]">Rating Distribution</h3>
                    <p className="text-xs text-slate-500">Student score breakdown across all batches</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {totalReviews} Total
                  </span>
                </div>

                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const distItem = data?.ratingDistribution?.find((d) => d.stars === stars);
                    const count = distItem?.count || 0;
                    const pct = distItem?.percentage || 0;

                    return (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1 w-12 font-bold text-slate-700 shrink-0">
                          <span>{stars}</span>
                          <Star size={12} className="fill-amber-400 text-amber-400" />
                        </div>
                        <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-16 text-right text-slate-500 font-semibold shrink-0">
                          {count} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dimensional Comparison */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  Core Evaluation Dimensions
                </h4>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600 flex items-center gap-1.5">
                      <GraduationCap size={14} className="text-[#FF5500]" /> Teaching Quality
                    </span>
                    <span className="font-extrabold text-slate-900">{teachingRating.toFixed(1)} / 5.0</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600 flex items-center gap-1.5">
                      <FolderDown size={14} className="text-blue-600" /> Resources Provided
                    </span>
                    <span className="font-extrabold text-slate-900">{resourcesRating.toFixed(1)} / 5.0</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600 flex items-center gap-1.5">
                      <FileText size={14} className="text-emerald-600" /> Notes & Code Quality
                    </span>
                    <span className="font-extrabold text-slate-900">{notesRating.toFixed(1)} / 5.0</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Mentor Teaching Skill Improvement Recommendations */}
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-orange-50 text-[#FF5500]">
                      <Lightbulb size={18} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-[#0F172A]">
                        Teaching Skill Updates & Recommendations
                      </h3>
                      <p className="text-xs text-slate-500">
                        Actionable pedagogical guidance dynamically computed from student feedback
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mt-4">
                  {data?.recommendations && data.recommendations.length > 0 ? (
                    data.recommendations.map((rec, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border transition-all ${
                          rec.status === "excellent"
                            ? "bg-emerald-50/60 border-emerald-200/80"
                            : rec.status === "needs_improvement"
                            ? "bg-amber-50/60 border-amber-200/80"
                            : "bg-blue-50/60 border-blue-200/80"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                              rec.status === "excellent"
                                ? "bg-emerald-100 text-emerald-800"
                                : rec.status === "needs_improvement"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {rec.category} • {rec.score > 0 ? `${rec.score.toFixed(1)}/5.0` : "Evaluation"}
                          </span>
                          <span className="text-xs font-bold text-slate-700">{rec.title}</span>
                        </div>
                        <p className="text-xs text-slate-700 mt-2 leading-relaxed font-medium">
                          {rec.actionTip}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-center text-slate-500 text-xs space-y-1">
                      <p className="font-bold text-slate-700">No Teaching Feedback Yet</p>
                      <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                        As enrolled students submit ratings for your class teaching, resources, and study notes, dynamic teaching skill recommendations will appear here.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions for Mentor */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500 font-medium">
                  Update curriculum files to continuously improve student satisfaction.
                </p>
                <div className="flex items-center gap-2">
                  <Link
                    href="/mentor/resources"
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
                  >
                    <FolderDown size={14} />
                    <span>Upload Resources</span>
                  </Link>
                  <Link
                    href="/mentor/courses"
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
                  >
                    <span>View Assigned Courses</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Search, Filter Toolbar & Reviews List */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#0F172A]">Student Reviews Feed</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified student reviews evaluating teaching delivery, study resources, and notes
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FFF4ED] text-[#FF5500] self-start md:self-center">
                {filteredReviews.length} Filtered Review{filteredReviews.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-xs">
                <Search size={16} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search reviews by student name, comment, or course..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs text-slate-900 placeholder-slate-400 outline-none"
                />
              </div>

              {/* Course Dropdown */}
              {coursesList.length > 0 && (
                <div className="relative shrink-0">
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="px-3 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs font-bold text-slate-700 outline-none appearance-none pr-8 cursor-pointer shadow-xs"
                  >
                    <option value="ALL">All Courses ({coursesList.length})</option>
                    {coursesList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              )}

              {/* Star Rating Dropdown */}
              <div className="relative shrink-0">
                <select
                  value={selectedStarFilter}
                  onChange={(e) => setSelectedStarFilter(e.target.value)}
                  className="px-3 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs font-bold text-slate-700 outline-none appearance-none pr-8 cursor-pointer shadow-xs"
                >
                  <option value="ALL">All Star Ratings</option>
                  <option value="5">★ 5 Stars Only</option>
                  <option value="4">★ 4 Stars Only</option>
                  <option value="3">★ 3 Stars Only</option>
                  <option value="2">★ 2 Stars Only</option>
                  <option value="1">★ 1 Star Only</option>
                </select>
                <ChevronDown
                  size={14}
                  className="text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </div>

            {/* Reviews List */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <RefreshCw size={24} className="animate-spin text-[#FF5500] mx-auto" />
                <p className="text-xs font-bold text-slate-500">Loading student reviews from MongoDB Atlas...</p>
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="py-16 text-center space-y-3 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <MessageSquareQuote size={24} />
                </div>
                <h4 className="text-sm font-bold text-slate-800">No Student Reviews Found</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {searchQuery || selectedCourse !== "ALL" || selectedStarFilter !== "ALL"
                    ? "No student reviews match your active search and filter settings. Try resetting filters."
                    : "When enrolled students rate your live teaching, uploaded resources, and study notes, their feedback and ratings will appear dynamically here."}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 pt-2">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-xl shadow-xs transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-tr from-orange-500 to-amber-500 text-white font-extrabold flex items-center justify-center text-xs shrink-0 shadow-xs">
                          {rev.studentName
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-sm text-[#0F172A]">{rev.studentName}</p>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {rev.courseTitle}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Submitted on {new Date(rev.createdAt).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Overall Rating Badge */}
                      <div className="flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg">
                        <Star size={14} className="fill-amber-400 text-amber-400" />
                        <span className="text-xs font-black text-slate-900">
                          {rev.rating.toFixed(1)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold">/ 5.0</span>
                      </div>
                    </div>

                    {/* 3 Dimensional Rating Chips */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-orange-50 text-orange-800 font-bold border border-orange-200/60">
                        <GraduationCap size={13} className="text-[#FF5500]" />
                        <span>Teaching: {rev.teachingRating.toFixed(1)} ★</span>
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 font-bold border border-blue-200/60">
                        <FolderDown size={13} className="text-blue-600" />
                        <span>Resources: {rev.resourcesRating.toFixed(1)} ★</span>
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/60">
                        <FileText size={13} className="text-emerald-600" />
                        <span>Notes: {rev.notesRating.toFixed(1)} ★</span>
                      </span>
                    </div>

                    {/* Review Text */}
                    {rev.review && rev.review.trim() && rev.review !== "No written comment left." ? (
                      <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/60 text-xs text-slate-800 leading-relaxed font-medium italic">
                        &quot;{rev.review}&quot;
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No additional written feedback provided.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
