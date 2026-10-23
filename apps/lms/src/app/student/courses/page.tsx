"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  Bell, 
  Search, 
  PlayCircle, 
  Menu, 
  BookOpen,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface RawCourseCatalogItem {
  id?: string;
  _id?: { toString: () => string } | string;
  title?: string;
  name?: string;
  category?: string;
  instructor?: string;
  thumbnail?: string;
}

interface EnrolledCourseItem {
  id: string;
  title: string;
  category: string;
  badge: string;
  instructor?: string;
  progress: number;
  thumbnail: string;
}

const DEFAULT_MY_COURSES: EnrolledCourseItem[] = [
  {
    id: "cloud-sep",
    title: "CLOUD COMPUTING SEP",
    category: "Cloud Computing",
    badge: "CLOUD COMPUTING SEP",
    instructor: "Senior Cloud Architect",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "web-july",
    title: "Web development JULY",
    category: "Web Development",
    badge: "Web development JULY",
    instructor: "Lead Full-Stack Engineer",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "ai-june",
    title: "AI DS ML JUNE",
    category: "Data Science & AI",
    badge: "AI DS ML JUNE",
    instructor: "AI Research Scientist",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "ai-jan",
    title: "AI DS ML JANUARY",
    category: "Data Science & AI",
    badge: "AI DS ML JANUARY",
    instructor: "AI Research Scientist",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "ai-feb",
    title: "AI DS ML FEBRUARY",
    category: "Data Science & AI",
    badge: "AI DS ML FEBRUARY",
    instructor: "Machine Learning Specialist",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "digital-marketing",
    title: "DIGITAL MARKETING",
    category: "Digital Marketing",
    badge: "DIGITAL MARKETING",
    instructor: "Growth Marketing Director",
    progress: 0,
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  },
];

export default function MyCoursesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<EnrolledCourseItem[]>(DEFAULT_MY_COURSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    // Check subscribed courses from storage and backend
    if (typeof window !== "undefined") {
      try {
        let subscribedIds: string[] = [];
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          if (Array.isArray(u.enrolledCourses)) {
            subscribedIds = [...u.enrolledCourses];
          }
        }
        const persisted = localStorage.getItem("geonixa_subscribed_courses");
        if (persisted) {
          const parsed = JSON.parse(persisted);
          if (Array.isArray(parsed)) {
            subscribedIds = Array.from(new Set([...subscribedIds, ...parsed]));
          }
        }

        // If user has subscribed courses, fetch their catalog entries
        fetch("/api/courses")
          .then((res) => res.json())
          .then((catalog) => {
            if (Array.isArray(catalog) && catalog.length > 0) {
              const matched = catalog
                .filter((c: RawCourseCatalogItem) => {
                  const id = c.id || c._id?.toString();
                  const title = c.title || c.name || "";
                  return (
                    subscribedIds.includes(id || "") ||
                    subscribedIds.some((s) => s.toLowerCase() === title.toLowerCase()) ||
                    subscribedIds.length === 0 // default show catalog if newly initialized
                  );
                })
                .map((c: RawCourseCatalogItem, idx: number) => ({
                  id: c.id || (typeof c._id === "string" ? c._id : c._id?.toString()) || `course-enrolled-${idx}`,
                  title: (c.title || c.name || "Course").toUpperCase(),
                  category: c.category || "General",
                  badge: (c.category || "MASTERCLASS").toUpperCase(),
                  instructor: c.instructor || "Lead Mentor",
                  progress: 0,
                  thumbnail:
                    c.thumbnail ||
                    (c.category?.toLowerCase().includes("cloud")
                      ? DEFAULT_MY_COURSES[0].thumbnail
                      : c.category?.toLowerCase().includes("ai")
                      ? DEFAULT_MY_COURSES[2].thumbnail
                      : DEFAULT_MY_COURSES[1].thumbnail),
                }));

              if (matched.length > 0) {
                setCourses(matched);
              }
            }
          })
          .catch(() => {});
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
        {/* Header */}
        <header className="px-4 lg:px-10 py-6 flex justify-between items-start bg-white lg:bg-[#F9FAFB] lg:sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center">
                <BookOpen className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-[28px] font-extrabold text-[#0F172A] leading-tight">
                  My Courses
                </h1>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Pick up where you left off and keep your learning momentum.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/courses">
              <button className="px-4 py-2 text-xs font-bold text-[#FF5500] bg-[#FFF4ED] hover:bg-[#FFE5D6] rounded-xl transition-colors flex items-center gap-1.5">
                <span>Explore Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-10 pb-10 flex flex-col gap-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Enrolled Courses</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">{courses.length} Courses</p>
              <p className="text-[11px] font-bold text-[#FF5500]">Subscribed library</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Learning Hours</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">148 Hours</p>
              <p className="text-[11px] font-bold text-[#FF5500]">Time invested in growth</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Verified Certificates</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">5 Earned</p>
              <p className="text-[11px] font-bold text-emerald-600">Ready to share</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Study Streak</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">23 Days</p>
              <p className="text-[11px] font-bold text-amber-600">Active learner</p>
            </div>
          </div>

          {/* Search & Tabs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-6 overflow-x-auto w-full sm:w-auto scrollbar-none">
              <button 
                onClick={() => setActiveTab("all")}
                className={`pb-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                  activeTab === "all" ? "text-[#FF5500] border-b-2 border-[#FF5500]" : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                All Courses ({courses.length})
              </button>
              <button 
                onClick={() => setActiveTab("progress")}
                className={`pb-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                  activeTab === "progress" ? "text-[#FF5500] border-b-2 border-[#FF5500]" : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                In Progress
              </button>
              <button 
                onClick={() => setActiveTab("completed")}
                className={`pb-2 text-xs font-extrabold whitespace-nowrap transition-colors ${
                  activeTab === "completed" ? "text-[#FF5500] border-b-2 border-[#FF5500]" : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Completed
              </button>
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search your courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          {/* Course Grid - EXACT MATCH TO IMAGE 2 (3 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                {/* Top Image Thumbnail */}
                <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />

                  {/* Top Right Pill Badge - EXACT MATCH TO IMAGE 2 */}
                  <div className="absolute top-3.5 right-3.5 z-10">
                    <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-[#0F172A] shadow-md border border-white/60">
                      {course.badge}
                    </span>
                  </div>

                  {/* Top Left Status Badge */}
                  <div className="absolute top-3.5 left-3.5 z-10">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
                      <CheckCircle2 className="w-3 h-3" />
                      Subscribed
                    </span>
                  </div>
                </div>

                {/* Card Content - EXACT MATCH TO IMAGE 2 */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Bold Uppercase Course Title */}
                    <h3 className="font-extrabold text-base text-[#0F172A] tracking-wide uppercase line-clamp-1">
                      {course.title}
                    </h3>

                    {/* Progress Line - EXACT MATCH TO IMAGE 2 */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
                        <span>Progress</span>
                        <span className="font-bold text-[#0F172A]">{course.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#FF5500] rounded-full transition-all duration-300"
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-3 border-t border-[#F1F5F9]">
                    <Link href={`/student/courses/${course.id}`} className="block w-full">
                      <button className="w-full py-2.5 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2">
                        <PlayCircle className="w-4 h-4" />
                        <span>Watch Classes</span>
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
