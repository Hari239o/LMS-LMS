"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Search, 
  Lock, 
  PlayCircle, 
  BookOpen, 
  CheckCircle2, 
  X
} from "lucide-react";
import PublicNavbar from "@/components/PublicNavbar";

interface CourseItem {
  id: string;
  _id?: string;
  name?: string;
  title?: string;
  category?: string;
  level?: string;
  instructor?: string;
  price?: number | string;
  enrolledCount?: number;
  duration?: string;
  description?: string;
  thumbnail?: string;
  badge?: string;
  progress?: number;
  hasAccess?: boolean;
  classes?: Array<{ title: string; duration: string; isLive?: boolean }>;
}

const DEFAULT_COURSE_IMAGES: Record<string, string> = {
  cloud: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
  web: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  ai: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  ml: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  data: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  marketing: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  design: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80",
  security: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
  default: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
};

function getCourseImage(title: string = "", category: string = "", index: number = 0): string {
  const t = (title + " " + category).toLowerCase();
  if (t.includes("cloud")) return DEFAULT_COURSE_IMAGES.cloud;
  if (t.includes("web") || t.includes("typescript") || t.includes("react") || t.includes("software")) return DEFAULT_COURSE_IMAGES.web;
  if (t.includes("ai") || t.includes("ml") || t.includes("machine") || t.includes("ds")) return DEFAULT_COURSE_IMAGES.ai;
  if (t.includes("market") || t.includes("digital")) return DEFAULT_COURSE_IMAGES.marketing;
  if (t.includes("design") || t.includes("ui") || t.includes("ux")) return DEFAULT_COURSE_IMAGES.design;
  if (t.includes("security") || t.includes("cyber")) return DEFAULT_COURSE_IMAGES.security;
  
  const fallbackList = [
    DEFAULT_COURSE_IMAGES.cloud,
    DEFAULT_COURSE_IMAGES.web,
    DEFAULT_COURSE_IMAGES.ai,
    DEFAULT_COURSE_IMAGES.marketing,
    DEFAULT_COURSE_IMAGES.design,
  ];
  return fallbackList[index % fallbackList.length];
}

function getCoursePill(title: string = "", category: string = ""): string {
  const upperTitle = title.toUpperCase().trim();
  if (upperTitle.includes("CLOUD COMPUTING")) return "CLOUD COMPUTING SEP";
  if (upperTitle.includes("WEB DEVELOPMENT")) return "Web development JULY";
  if (upperTitle.includes("AI") || upperTitle.includes("MACHINE LEARNING")) return "AI DS ML JUNE";
  if (upperTitle.includes("MARKETING")) return "DIGITAL MARKETING";
  if (upperTitle.includes("DESIGN") || upperTitle.includes("UI")) return "UI UX STUDIO";
  
  return category ? category.toUpperCase() : "MASTERCLASS";
}

export default function ExploreCoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All Topics");

  // Strict admin-verified access state (never from localStorage self-subscription)
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const topics = [
    "All Topics",
    "Cloud Computing",
    "Web Development",
    "Data Science & AI",
    "Digital Marketing",
    "UI/UX Design"
  ];

  // Helper to show temporary toast
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  // Load courses with server-verified access state
  useEffect(() => {
    let active = true;

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("geonixa_subscribed_courses");
      } catch {}
    }

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    // Fetch dynamic catalog courses (backend strictly computes hasAccess per authenticated user)
    fetch("/api/courses", { cache: "no-store", headers: authHeaders })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          const normalized = data.map((c: any, idx: number) => {
            const courseTitle = c.title || c.name || `Masterclass Module ${idx + 1}`;
            return {
              id: c.id || c._id?.toString() || `course-${idx}`,
              title: courseTitle,
              category: c.category || (idx % 3 === 0 ? "Cloud Computing" : idx % 3 === 1 ? "Web Development" : "Data Science & AI"),
              level: c.level || "Intermediate",
              instructor: c.instructor || "Industry Lead Mentor",
              price: c.price || "₹4,999",
              duration: c.duration || "48 hours",
              enrolledCount: c.enrolledCount || 0,
              description: c.description || "In-depth masterclass curriculum structured across hands-on mentor subfolders and live code sessions.",
              thumbnail: c.thumbnail,
              badge: getCoursePill(courseTitle, c.category),
              progress: 0,
              hasAccess: Boolean(c.hasAccess),
              classes: Array.isArray(c.classes) ? c.classes : [],
            };
          });
          setCourses(normalized);
        } else {
          setCourses([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch courses:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const hasAccess = (course: CourseItem) => Boolean(course.hasAccess);

  const filteredCourses = courses.filter((c) => {
    const titleMatch = (c.title || "").toLowerCase().includes(searchQuery.toLowerCase());
    const categoryMatch = 
      selectedTopic === "All Topics" || 
      c.category?.toLowerCase().includes(selectedTopic.toLowerCase()) ||
      c.title?.toLowerCase().includes(selectedTopic.toLowerCase());
    return titleMatch && categoryMatch;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-['Outfit',sans-serif]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 sm:top-20 inset-x-4 sm:inset-x-auto sm:right-5 sm:max-w-md z-50 bg-[#0F172A] text-white px-4 sm:px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <Lock className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 min-w-0">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white shrink-0 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Responsive Navigation Bar */}
      <PublicNavbar />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 py-6 sm:py-10 space-y-6 sm:space-y-8 min-w-0">
        {/* Header Title with Orange Book Icon matching Image 2 */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center">
              <BookOpen className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                Explore Courses
              </h1>
              <p className="text-xs md:text-sm text-[#64748B] mt-0.5">
                Browse available courses. Access to classes is granted exclusively by an administrator.
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="w-full md:w-80 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search courses or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
            />
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedTopic === topic
                  ? "bg-[#FF5500] text-white shadow-sm"
                  : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Course Cards Grid - 3 Columns matching Image 2 */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-4 border-[#FF5500] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold text-[#64748B]">Loading courses...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center max-w-md mx-auto">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-[#0F172A]">No courses found</h3>
            <p className="text-xs text-[#64748B] mt-1">Try clearing your search query or choosing another topic.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course, idx) => {
              const access = hasAccess(course);
              const courseImg = course.thumbnail || getCourseImage(course.title, course.category, idx);
              const pillLabel = course.badge || getCoursePill(course.title, course.category);

              return (
                <div
                  key={course.id}
                  className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Top Image Thumbnail */}
                  <div className="relative h-48 sm:h-52 w-full bg-slate-900 overflow-hidden">
                    <Image
                      src={courseImg}
                      alt={course.title || "Course"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* Top Right Pill Badge - EXACT MATCH TO IMAGE 2 */}
                    <div className="absolute top-3.5 right-3.5 z-10">
                      <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-[#0F172A] shadow-md border border-white/60">
                        {pillLabel}
                      </span>
                    </div>

                    {/* Top Left Lock / Unlock Status Badge */}
                    <div className="absolute top-3.5 left-3.5 z-10">
                      {access ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
                          <CheckCircle2 className="w-3 h-3" />
                          Access Granted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-950/80 text-amber-300 backdrop-blur-md border border-white/10 shadow-sm">
                          <Lock className="w-3 h-3 text-amber-400" />
                          Locked
                        </span>
                      )}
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
                          <span className="font-bold text-[#0F172A]">{access ? `${course.progress || 0}%` : "0%"}</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${access ? "bg-[#FF5500]" : "bg-slate-300"}`}
                            style={{ width: access ? `${course.progress || 0}%` : "0%" }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-5 pt-3 border-t border-[#F1F5F9]">
                      {access ? (
                        <Link href={`/student/courses/${encodeURIComponent(course.id)}`} className="block w-full">
                          <button className="w-full py-2.5 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer">
                            <PlayCircle className="w-4 h-4" />
                            <span>Watch Classes</span>
                          </button>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => triggerToast(`Course Locked: Self-enrollment is disabled. Only an administrator can grant access to "${course.title}".`)}
                          className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl border border-slate-200 shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Locked · Admin Assignment Required</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
