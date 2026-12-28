"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  Bell, 
  Search, 
  Menu, 
  Lock, 
  PlayCircle, 
  CheckCircle2,
  BookOpen,
  X,
  Check
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MentorFolder } from "@/lib/server/types";

interface DynamicCourse {
  id: string;
  title: string;
  instructor: string;
  price: string;
  level: string;
  duration: string;
  category: string;
  badge?: string;
  thumbnail?: string;
  progress?: number;
  classes?: Array<{ title: string; duration: string }>;
  mentorFolders?: MentorFolder[];
}

interface RawExploreCourse {
  id?: string;
  _id?: { toString: () => string } | string;
  title?: string;
  name?: string;
  category?: string;
  instructor?: string;
  price?: string;
  level?: string;
  duration?: string;
  thumbnail?: string;
  classes?: Array<{ title: string; duration: string }>;
  mentorFolders?: MentorFolder[];
}

const DEFAULT_COURSE_IMAGES: Record<string, string> = {
  cloud: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
  web: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  ai: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  marketing: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  design: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80",
  default: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
};

function getCourseImage(title: string = "", category: string = "", index: number = 0): string {
  const t = (title + " " + category).toLowerCase();
  if (t.includes("cloud")) return DEFAULT_COURSE_IMAGES.cloud;
  if (t.includes("web") || t.includes("typescript") || t.includes("react") || t.includes("software")) return DEFAULT_COURSE_IMAGES.web;
  if (t.includes("ai") || t.includes("ml") || t.includes("machine") || t.includes("ds")) return DEFAULT_COURSE_IMAGES.ai;
  if (t.includes("market") || t.includes("digital")) return DEFAULT_COURSE_IMAGES.marketing;
  if (t.includes("design") || t.includes("ui") || t.includes("ux")) return DEFAULT_COURSE_IMAGES.design;

  const fallbacks = [
    DEFAULT_COURSE_IMAGES.cloud,
    DEFAULT_COURSE_IMAGES.web,
    DEFAULT_COURSE_IMAGES.ai,
    DEFAULT_COURSE_IMAGES.marketing,
    DEFAULT_COURSE_IMAGES.design
  ];
  return fallbacks[index % fallbacks.length];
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

export default function CourseDiscoveryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("All Topics");
  const [searchQuery, setSearchQuery] = useState("");
  const [courses, setCourses] = useState<DynamicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Access control state
  const [currentUserEmail, setCurrentUserEmail] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          return u.email ? u.email.toLowerCase().trim() : "";
        }
      } catch {}
    }
    return "";
  });
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          return String(u.id || u._id || "").trim();
        }
      } catch {}
    }
    return "";
  });
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const u = JSON.parse(storedUser);
          const initEnrolled: string[] = [];
          if (Array.isArray(u.enrolledCourses)) initEnrolled.push(...u.enrolledCourses);
          if (Array.isArray(u.assignedCourses)) initEnrolled.push(...u.assignedCourses);
          return initEnrolled;
        }
      } catch {}
    }
    return [];
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const topics = ["All Topics", "Cloud Computing", "Web Development", "Data Science & AI", "Digital Marketing", "UI/UX Design"];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    let active = true;

    // Clear legacy mock subscriptions if any
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("geonixa_subscribed_courses");
      } catch {}
    }

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    // 2. Fetch verified current user profile from DB
    fetch("/api/auth/me", { cache: "no-store", headers: authHeaders })
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (!active || !me) return;
        if (me.email) setCurrentUserEmail(me.email.toLowerCase().trim());
        if (me.id || me._id) setCurrentUserId(String(me.id || me._id).trim());
        const freshIds: string[] = [];
        if (Array.isArray(me.enrolledCourses)) freshIds.push(...me.enrolledCourses);
        if (Array.isArray(me.assignedCourses)) freshIds.push(...me.assignedCourses);
        if (Array.isArray(me.batches)) freshIds.push(...me.batches);
        if (Array.isArray(me.mainCourses)) freshIds.push(...me.mainCourses);
        if (me.batch) freshIds.push(me.batch);
        if (me.courseId) freshIds.push(me.courseId);
        setEnrolledCourseIds(freshIds);
      })
      .catch(() => {});

    // 3. Dynamic MongoDB Course query
    fetch("/api/courses", { cache: "no-store", headers: authHeaders })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          const mapped: DynamicCourse[] = data.map((c: RawExploreCourse, idx: number) => {
            const courseTitle = c.title || c.name || `Masterclass ${idx + 1}`;
            const folderClasses = Array.isArray(c.mentorFolders)
              ? c.mentorFolders.flatMap((f) =>
                  Array.isArray(f.classes)
                    ? f.classes.map((cls) => ({
                        title: cls.title || "Class",
                        duration: cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready",
                      }))
                    : []
                )
              : [];
            const realClasses = Array.isArray(c.classes) && c.classes.length > 0 ? c.classes : folderClasses;
            return {
              id: c.id || (typeof c._id === "string" ? c._id : c._id?.toString()) || `crs-${idx}`,
              title: courseTitle,
              instructor: c.instructor || "Assigned Mentor",
              price: c.price || "Free",
              level: c.level || "All Levels",
              duration: c.duration || `${realClasses.length} ${realClasses.length === 1 ? "class" : "classes"}`,
              category: c.category || "Software Development",
              thumbnail: c.thumbnail,
              badge: getCoursePill(courseTitle, c.category),
              progress: 0,
              mentorFolders: c.mentorFolders,
              classes: realClasses,
            };
          });
          setCourses(mapped);
        } else {
          setCourses([]);
        }
      })
      .catch((err) => {
        console.error("Failed to load courses:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Strict Access: student ONLY has access if admin explicitly enrolled or assigned them
  const hasAccess = (course: DynamicCourse): boolean => {
    const cId = (course.id || "").toLowerCase().trim();
    const cTitle = (course.title || "").toLowerCase().trim();

    // 1. Check direct enrollment in student DB record
    const isEnrolledDirectly = enrolledCourseIds.some((item) => {
      if (!item || typeof item !== "string") return false;
      const lower = item.toLowerCase().trim();
      return lower === cId || lower === cTitle;
    });
    if (isEnrolledDirectly) return true;

    // 2. Check assignment in mentor folders by admin
    if (Array.isArray(course.mentorFolders) && course.mentorFolders.length > 0) {
      return course.mentorFolders.some((f: MentorFolder) => {
        const assignedEmails = (Array.isArray(f.assignedStudentEmails) ? f.assignedStudentEmails : []).map((e: string) => String(e).toLowerCase().trim());
        const assignedIds = (Array.isArray(f.assignedStudentIds) ? f.assignedStudentIds : []).map((id: string) => String(id).trim());
        const enrolled = (Array.isArray((f as unknown as { enrolledStudents?: string[] }).enrolledStudents) 
          ? (f as unknown as { enrolledStudents: string[] }).enrolledStudents 
          : []).map((e: string) => String(e).toLowerCase().trim());

        if (currentUserEmail && (assignedEmails.includes(currentUserEmail) || enrolled.includes(currentUserEmail))) return true;
        if (currentUserId && assignedIds.includes(currentUserId)) return true;

        const fId = (f.id || "").toLowerCase().trim();
        const fName = (f.name || "").toLowerCase().trim();

        return enrolledCourseIds.some((sub) => {
          if (!sub || typeof sub !== "string") return false;
          const lower = sub.toLowerCase().trim();
          return (
            lower === fId ||
            lower === fName ||
            lower === `${cTitle} - ${fName}` ||
            lower === `${cId}:${fId}`
          );
        });
      });
    }

    return false;
  };

  const filteredCourses = courses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = activeTab === "All Topics" || 
                         c.category.toLowerCase().includes(activeTab.toLowerCase()) ||
                         c.title.toLowerCase().includes(activeTab.toLowerCase());
    return matchesSearch && matchesTopic;
  });

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 inset-x-4 sm:inset-x-auto sm:top-5 sm:right-5 sm:max-w-md z-50 bg-[#0F172A] text-white px-4 sm:px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 min-w-0">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-10">
        {/* Header */}
        <header className="px-4 lg:px-10 py-3.5 lg:py-6 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 bg-white lg:bg-[#F9FAFB] sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu size={22} />
              </button>
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] leading-[1.2] truncate">Explore Courses</h1>
                </div>
              </div>
            </div>
            <Link
              href="/student/settings"
              className="sm:hidden w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="bg-white border border-[#e9e9e9] rounded-xl px-3.5 py-2 flex items-center gap-2.5 flex-1 sm:w-[300px] lg:w-[320px] shadow-xs min-h-[42px]">
              <Search size={17} className="text-gray-400 shrink-0" />
              <input 
                type="text" 
                placeholder="Search courses, tags, mentors..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-[14px] leading-[1.45] text-[#575757] bg-transparent outline-none w-full min-w-0"
              />
            </div>
            <Link
              href="/student/settings"
              className="hidden sm:flex w-11 h-11 bg-white rounded-xl items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>
          </div>
        </header>

        <div className="px-4 lg:px-10 pt-4 lg:pt-0 pb-6 flex flex-col gap-6">
          {/* Topics filter hidden as requested */}

          {/* Dynamic Grid - 3 Columns matching Image 2 */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3">
              <div className="w-9 h-9 border-3 border-[#FF5500] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-bold text-[#64748B]">Loading courses...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center max-w-md mx-auto">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0F172A]">No courses found</h3>
              <p className="text-xs text-[#64748B] mt-1">Try selecting a different topic or searching for other keywords.</p>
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
                    <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
                      <Image
                        src={courseImg}
                        alt={course.title}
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
                            Subscribed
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
                          <Link 
                            href={`/student/courses/${encodeURIComponent(course.id)}`} 
                            className="w-full py-2.5 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <PlayCircle className="w-4 h-4" />
                            <span>Watch Classes</span>
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => triggerToast(`Course Locked: Access requires administrator assignment. Contact your admin to enroll in ${course.title}.`)}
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
        </div>
      </main>
    </div>
  );
}
