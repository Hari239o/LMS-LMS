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
  CreditCard,
  Check
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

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
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [userRole, setUserRole] = useState<string>("STUDENT");
  const [subscribingCourse, setSubscribingCourse] = useState<DynamicCourse | null>(null);
  const [subscribingLoading, setSubscribingLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const topics = ["All Topics", "Cloud Computing", "Web Development", "Data Science & AI", "Digital Marketing", "UI/UX Design"];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  useEffect(() => {
    let active = true;

    // Load local subscriptions asynchronously to avoid cascading render lint warning
    if (typeof window !== "undefined") {
      queueMicrotask(() => {
        if (!active) return;
        try {
          const storedUser = localStorage.getItem("user");
          let initialEnrolled: string[] = [];
          if (storedUser) {
            const u = JSON.parse(storedUser);
            if (u.role) setUserRole(u.role);
            if (Array.isArray(u.enrolledCourses)) {
              initialEnrolled = [...u.enrolledCourses];
            }
          }
          const persistedSubs = localStorage.getItem("geonixa_subscribed_courses");
          if (persistedSubs) {
            const parsed = JSON.parse(persistedSubs);
            if (Array.isArray(parsed)) {
              initialEnrolled = Array.from(new Set([...initialEnrolled, ...parsed]));
            }
          }
          setEnrolledCourseIds(initialEnrolled);
        } catch (e) {
          console.error("Failed to load user session", e);
        }
      });
    }

    // Dynamic MongoDB Course query
    fetch("/api/courses")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          const mapped: DynamicCourse[] = data.map((c: RawExploreCourse, idx: number) => {
            const courseTitle = c.title || c.name || `Masterclass ${idx + 1}`;
            return {
              id: c.id || c._id?.toString() || `crs-${idx}`,
              title: courseTitle,
              instructor: c.instructor || "Lead Course Mentor",
              price: c.price || "₹4,999",
              level: c.level || "Intermediate",
              duration: c.duration || "48 hours",
              category: c.category || (idx % 3 === 0 ? "Cloud Computing" : idx % 3 === 1 ? "Web Development" : "Data Science & AI"),
              thumbnail: c.thumbnail,
              badge: getCoursePill(courseTitle, c.category),
              progress: 0,
              classes: c.classes || [
                { title: `Class 1: ${courseTitle} Architecture & Systems`, duration: "45m" },
                { title: `Class 2: Core Engineering & Live Patterns`, duration: "1h 10m" },
                { title: `Class 3: Advanced Hands-On Lab`, duration: "1h 25m" },
                { title: `Class 4: Evaluation & Capstone Deployment`, duration: "50m" }
              ]
            };
          });
          setCourses(mapped);
        } else {
          // Fallback matching Image 2
          setCourses([
            {
              id: "cloud-sep-2026",
              title: "CLOUD COMPUTING SEP",
              category: "Cloud Computing",
              badge: "CLOUD COMPUTING SEP",
              instructor: "Senior Cloud Architect",
              price: "₹4,999",
              duration: "48h",
              level: "Intermediate",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.cloud
            },
            {
              id: "web-july-2026",
              title: "Web development JULY",
              category: "Web Development",
              badge: "Web development JULY",
              instructor: "Lead Full-Stack Engineer",
              price: "₹4,999",
              duration: "52h",
              level: "Intermediate",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.web
            },
            {
              id: "ai-june-2026",
              title: "AI DS ML JUNE",
              category: "Data Science & AI",
              badge: "AI DS ML JUNE",
              instructor: "AI Research Scientist",
              price: "₹4,999",
              duration: "60h",
              level: "Advanced",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.ai
            },
            {
              id: "ai-jan-2026",
              title: "AI DS ML JANUARY",
              category: "Data Science & AI",
              badge: "AI DS ML JANUARY",
              instructor: "AI Research Scientist",
              price: "₹4,999",
              duration: "60h",
              level: "Advanced",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.ai
            },
            {
              id: "ai-feb-2026",
              title: "AI DS ML FEBRUARY",
              category: "Data Science & AI",
              badge: "AI DS ML FEBRUARY",
              instructor: "Machine Learning Specialist",
              price: "₹4,999",
              duration: "60h",
              level: "Advanced",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.ai
            },
            {
              id: "digital-marketing-2026",
              title: "DIGITAL MARKETING",
              category: "Digital Marketing",
              badge: "DIGITAL MARKETING",
              instructor: "Growth Marketing Director",
              price: "₹4,999",
              duration: "36h",
              level: "Beginner",
              progress: 0,
              thumbnail: DEFAULT_COURSE_IMAGES.marketing
            }
          ]);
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

  const hasAccess = (courseId: string, courseTitle?: string) => {
    if (userRole === "ADMIN") return true;
    if (enrolledCourseIds.includes(courseId)) return true;
    if (courseTitle && enrolledCourseIds.some(id => id.toLowerCase() === courseTitle.toLowerCase())) return true;
    return false;
  };

  const handleSubscribe = async () => {
    if (!subscribingCourse) return;
    try {
      setSubscribingLoading(true);
      const courseId = subscribingCourse.id;
      const updatedList = Array.from(new Set([...enrolledCourseIds, courseId, subscribingCourse.title || ""]));

      setEnrolledCourseIds(updatedList);

      if (typeof window !== "undefined") {
        localStorage.setItem("geonixa_subscribed_courses", JSON.stringify(updatedList));
        try {
          const userStr = localStorage.getItem("user");
          if (userStr) {
            const user = JSON.parse(userStr);
            user.enrolledCourses = updatedList;
            localStorage.setItem("user", JSON.stringify(user));
          }
        } catch (e) {
          console.error(e);
        }
      }

      fetch(`/api/courses/${encodeURIComponent(courseId)}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      }).catch(() => {});

      const name = subscribingCourse.title || "Course";
      setSubscribingCourse(null);
      triggerToast(`Subscribed! Classes for "${name}" are now unlocked.`);
    } catch {
      alert("Failed to subscribe. Please try again.");
    } finally {
      setSubscribingLoading(false);
    }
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
    <div className="min-h-screen bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
        {/* Header */}
        <header className="px-4 lg:px-10 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white lg:bg-[#F9FAFB] lg:sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center">
                <BookOpen className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-[#0F172A] leading-[1.2]">Explore Courses</h1>
                <p className="text-xs text-[#64748B] mt-0.5">Subscribe to courses to unlock full class streaming access</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="bg-white border border-[#e9e9e9] rounded-xl px-4 py-2 flex items-center gap-2.5 flex-1 sm:w-[320px] shadow-xs">
              <Search size={18} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Search courses, tags, mentors..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 text-[14px] leading-[1.45] text-[#575757] bg-transparent outline-none"
              />
            </div>
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-10 pb-10 flex flex-col gap-6">
          {/* Topics filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {topics.map(topic => (
              <button
                key={topic}
                onClick={() => setActiveTab(topic)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === topic
                    ? "bg-[#FF5500] text-white shadow-xs"
                    : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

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
                const access = hasAccess(course.id, course.title);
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
                          <Link href={`/student/courses/${course.id}`} className="block w-full">
                            <button className="w-full py-2.5 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2">
                              <PlayCircle className="w-4 h-4" />
                              <span>Watch Classes</span>
                            </button>
                          </Link>
                        ) : (
                          <button
                            onClick={() => setSubscribingCourse(course)}
                            className="w-full py-2.5 px-4 bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
                          >
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                            <span>Subscribe to Watch Classes</span>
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

      {/* Subscription Modal */}
      {subscribingCourse && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Subscribe to Course</h3>
                  <p className="text-[11px] text-[#64748B]">Instant access to watch all classes</p>
                </div>
              </div>
              <button
                onClick={() => setSubscribingCourse(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider">Course Title</p>
                  <p className="text-sm font-extrabold text-[#0F172A] mt-0.5 uppercase">{subscribingCourse.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider">Plan</p>
                  <p className="text-sm font-extrabold text-[#FF5500]">{String(subscribingCourse.price || "₹4,999")}</p>
                </div>
              </div>

              <div className="space-y-2 text-[#334155]">
                <p className="font-bold text-[#0F172A]">Subscription Includes:</p>
                <div className="space-y-1.5 pl-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Immediate access to watch all recorded & live classes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Mentor folder tracking and production resources</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Interactive video streaming player & lecture notes</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSubscribingCourse(null)}
                className="px-4 py-2 text-xs font-bold text-[#64748B] hover:text-[#0F172A]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={subscribingLoading}
                onClick={handleSubscribe}
                className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-sm transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <span>{subscribingLoading ? "Subscribing..." : "Confirm & Unlock Classes"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
