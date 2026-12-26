"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorCourses, getMentorAnalytics } from "@/lib/api";
import {
  Search,
  Menu,
  BookOpen,
  Users,
  CheckCircle2,
  Star,
} from "lucide-react";

interface CourseRecord {
  id: string;
  courseId: string;
  title: string;
  category: string;
  status: string;
  students: number;
  rating?: number;
  ratingsCount?: number;
  updated: string;
}

export default function MentorMyCourses() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [coursesList, setCoursesList] = useState<CourseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;
    getMentorCourses()
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          const mapped: CourseRecord[] = data.map((item: {
            id?: string;
            courseId?: string;
            title?: string;
            name?: string;
            category?: string;
            status?: string;
            students?: number | string;
            rating?: number;
            ratingsCount?: number;
            lastUpdated?: string;
          }, idx: number) => ({
            id: item.id || `${idx + 1}`,
            courseId: item.courseId || item.id || "",
            title: item.title || item.name || "Assigned Course",
            category: item.category || "General",
            status: item.status || "Active",
            students: typeof item.students === "number" ? item.students : parseInt(String(item.students || 0), 10) || 0,
            rating: typeof item.rating === "number" ? item.rating : 0,
            ratingsCount: typeof item.ratingsCount === "number" ? item.ratingsCount : 0,
            updated: item.lastUpdated || "Recently",
          }));
          setCoursesList(mapped);
        } else {
          setCoursesList([]);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend courses:", err);
        if (isMounted) setCoursesList([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const [mentorAvgRating, setMentorAvgRating] = useState<number | null>(null);
  const [totalReviewsCount, setTotalReviewsCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    getMentorAnalytics()
      .then((analytics) => {
        if (!isMounted || !analytics) return;
        if (typeof analytics.avgOverallRating === "number" && analytics.avgOverallRating > 0) {
          setMentorAvgRating(analytics.avgOverallRating);
        } else if (typeof analytics.avgSessionRating === "number" && analytics.avgSessionRating > 0) {
          setMentorAvgRating(analytics.avgSessionRating);
        }
        if (typeof analytics.totalReviews === "number") {
          setTotalReviewsCount(analytics.totalReviews);
        } else if (typeof analytics.reviewsCount === "number") {
          setTotalReviewsCount(analytics.reviewsCount);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const totalCourses = coursesList.length;
  const totalStudents = coursesList.reduce((sum, c) => sum + (c.students || 0), 0);

  const ratedCourses = coursesList.filter((c) => typeof c.rating === "number" && c.rating > 0);
  const averageRatingNum = mentorAvgRating !== null && mentorAvgRating > 0
    ? mentorAvgRating
    : (ratedCourses.length > 0
        ? (ratedCourses.reduce((sum, c) => sum + (c.rating || 0), 0) / ratedCourses.length)
        : 0);
  const averageRatingDisplay = averageRatingNum > 0 ? averageRatingNum.toFixed(1) : "0.0";

  const filteredCourses = coursesList.filter((c) => {
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Page Header */}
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
                  My Courses
                </h1>
                <p className="text-xs text-slate-500 font-medium hidden sm:block truncate">
                  Only courses assigned to you by administration
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Summary / Metric Cards - 100% Dynamic */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Courses</p>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {totalCourses}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {totalCourses > 0 ? "Assigned by administration" : "0 courses assigned"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Students</p>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {totalStudents.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {totalCourses > 0 ? "Across your assigned courses" : "0 enrolled"}
              </p>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between shadow-xs">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Rating</p>
              <p className="text-2xl sm:text-[32px] font-bold text-[#0F172A] my-1 leading-tight">
                {averageRatingDisplay}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                {averageRatingNum > 0
                  ? (totalReviewsCount > 0 ? `From ${totalReviewsCount} student review${totalReviewsCount === 1 ? '' : 's'}` : "From student reviews")
                  : "No ratings yet"}
              </p>
            </div>
          </section>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#E2E8F0] rounded-[10px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-xs">
              <Search size={16} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assigned course titles..."
                className="w-full text-xs sm:text-sm text-slate-800 placeholder-slate-400 bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Assigned Courses Table Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 sm:p-6 flex flex-col gap-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">Assigned Courses</h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Only courses assigned to you by the administrator appear here.
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {filteredCourses.length} Total
              </span>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[650px]">
                {/* Column Headings */}
                <div className="bg-[#f8fafc] rounded-[8px] p-3 flex text-xs font-semibold text-slate-500">
                  <div className="flex-1">COURSE TITLE</div>
                  <div className="w-[140px]">CATEGORY</div>
                  <div className="w-[120px]">STUDENTS</div>
                  <div className="w-[120px]">RATING</div>
                  <div className="w-[120px]">STATUS</div>
                  <div className="w-[120px] text-right">ACTIONS</div>
                </div>

                {/* Rows */}
                {loading ? (
                  <div className="py-16 text-center text-slate-500 text-sm">
                    Loading assigned courses...
                  </div>
                ) : filteredCourses.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-sm font-bold text-slate-700">No assigned courses found</p>
                    <p className="text-xs text-slate-500">
                      You currently do not have any courses assigned by the administrator.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {filteredCourses.map((c, idx) => (
                      <div
                        key={`${c.id}-${idx}`}
                        className="py-3.5 px-3 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex-1 font-semibold text-xs sm:text-[13px] text-slate-900 pr-4">
                          <p className="font-bold text-slate-900">{c.title}</p>
                          <p className="text-[11px] font-normal text-slate-400 mt-0.5">Updated: {c.updated}</p>
                        </div>
                        <div className="w-[140px] text-xs text-slate-600 font-medium">
                          {c.category}
                        </div>
                        <div className="w-[120px] text-xs text-slate-700 font-semibold flex items-center gap-1.5">
                          <Users size={14} className="text-slate-400" />
                          <span>{c.students} students</span>
                        </div>
                        <div className="w-[120px] text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <Star size={13} className="text-[#FF5A26] fill-[#FF5A26]" />
                          <span>{c.rating && c.rating > 0 ? c.rating.toFixed(1) : "0.0"}</span>
                          {c.ratingsCount && c.ratingsCount > 0 ? (
                            <span className="text-[10px] text-slate-400 font-normal">({c.ratingsCount})</span>
                          ) : null}
                        </div>
                        <div className="w-[120px]">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={12} />
                            {c.status}
                          </span>
                        </div>
                        <div className="w-[120px] text-right">
                          <Link
                            href="/mentor/students"
                            className="text-xs font-semibold text-[#FF5500] hover:text-[#e04818] transition-colors"
                          >
                            View Students →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] text-xs text-slate-500 flex items-center justify-between">
              <p>Showing {filteredCourses.length} assigned course{filteredCourses.length === 1 ? "" : "s"}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
