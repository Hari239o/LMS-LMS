"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  Bell, 
  Search, 
  PlayCircle, 
  Menu, 
  BookOpen,
  ArrowRight,
  Lock,
  Folder,
  UserCheck,
  Star,
  CheckCircle2,
  X,
  ChevronLeft
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MentorFolder } from "@/lib/server/types";
import CourseRatingModal from "@/components/student/CourseRatingModal";

interface RawCourseCatalogItem {
  id?: string;
  _id?: { toString: () => string } | string;
  title?: string;
  name?: string;
  category?: string;
  instructor?: string;
  assignedMentorName?: string;
  thumbnail?: string;
  mentorFolders?: MentorFolder[];
}

interface EnrolledCourseItem {
  id: string; // courseId or `${courseId}?folderId=${folderId}`
  courseId: string;
  folderId?: string;
  title: string;
  folderName?: string;
  parentCourseTitle: string;
  category: string;
  badge: string;
  instructor: string;
  classesCount: number;
  progress: number;
  thumbnail: string;
}

interface ExploreCourseItem {
  id: string;
  title: string;
  instructor: string;
  category: string;
  badge: string;
  thumbnail: string;
  hasAccess: boolean;
  progress: number;
}

const DEFAULT_COURSE_IMAGES: Record<string, string> = {
  python: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
  java: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
  cloud: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
  web: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
  ai: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
  marketing: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
  design: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80",
};

function getCourseImage(title: string = "", category: string = "", index: number = 0): string {
  const t = (title + " " + category).toLowerCase();
  if (t.includes("python") || t.includes("pyhton")) return DEFAULT_COURSE_IMAGES.python;
  if (t.includes("java")) return DEFAULT_COURSE_IMAGES.java;
  if (t.includes("cloud")) return DEFAULT_COURSE_IMAGES.cloud;
  if (t.includes("web") || t.includes("typescript") || t.includes("react") || t.includes("software")) return DEFAULT_COURSE_IMAGES.web;
  if (t.includes("ai") || t.includes("ml") || t.includes("machine") || t.includes("ds")) return DEFAULT_COURSE_IMAGES.ai;
  if (t.includes("market") || t.includes("digital")) return DEFAULT_COURSE_IMAGES.marketing;
  if (t.includes("design") || t.includes("ui") || t.includes("ux")) return DEFAULT_COURSE_IMAGES.design;

  const fallbacks = [
    DEFAULT_COURSE_IMAGES.python,
    DEFAULT_COURSE_IMAGES.java,
    DEFAULT_COURSE_IMAGES.cloud,
    DEFAULT_COURSE_IMAGES.web,
    DEFAULT_COURSE_IMAGES.ai
  ];
  return fallbacks[index % fallbacks.length];
}

function getCoursePill(title: string = "", category: string = ""): string {
  const upperTitle = title.toUpperCase().trim();
  if (upperTitle.includes("PYTHON") || upperTitle.includes("PYHTON")) return "PYTHON";
  if (upperTitle.includes("JAVA")) return "JAVA";
  if (upperTitle.includes("CLOUD COMPUTING")) return "CLOUD COMPUTING SEP";
  if (upperTitle.includes("WEB DEVELOPMENT")) return "Web development JULY";
  if (upperTitle.includes("AI") || upperTitle.includes("MACHINE LEARNING")) return "AI DS ML JUNE";
  if (upperTitle.includes("MARKETING")) return "DIGITAL MARKETING";
  if (upperTitle.includes("DESIGN") || upperTitle.includes("UI")) return "UI UX STUDIO";
  
  return category ? category.toUpperCase() : "MASTERCLASS";
}

const TOPICS = [
  "All Topics", 
  "Cloud Computing", 
  "Web Development", 
  "Data Science & AI", 
  "Digital Marketing", 
  "UI/UX Design"
];

export default function MyCoursesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<EnrolledCourseItem[]>([]);
  const [exploreCourses, setExploreCourses] = useState<ExploreCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "explore">(() => {
    if (typeof window !== "undefined" && window.location.search.includes("tab=explore")) {
      return "explore";
    }
    return "all";
  });
  const [selectedTopic, setSelectedTopic] = useState("All Topics");
  const [ratingModalCourse, setRatingModalCourse] = useState<EnrolledCourseItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [learningHours, setLearningHours] = useState<number>(0);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleTabChange = (tab: "all" | "explore") => {
    setActiveTab(tab);
    setSearchQuery("");
    if (typeof window !== "undefined") {
      const newUrl = tab === "explore" ? "/student/courses?tab=explore" : "/student/courses";
      window.history.replaceState(null, "", newUrl);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadStudentCourses(showLoader = true) {
      try {
        if (showLoader) setLoading(true);

        // 1. Identify enrolled identifiers from current session
        let subscribedIds: string[] = [];
        let userEmail = "";
        let userId = "";

        if (typeof window !== "undefined") {
          try {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
              const u = JSON.parse(storedUser);
              userEmail = (u.email || "").toLowerCase().trim();
              userId = String(u.id || u._id || "").trim();
              if (Array.isArray(u.enrolledCourses)) subscribedIds.push(...u.enrolledCourses);
              if (Array.isArray(u.assignedCourses)) subscribedIds.push(...u.assignedCourses);
              if (Array.isArray(u.batches)) subscribedIds.push(...u.batches);
              if (Array.isArray(u.mainCourses)) subscribedIds.push(...u.mainCourses);
              if (u.batch) subscribedIds.push(u.batch);
            }
            localStorage.removeItem("geonixa_subscribed_courses");
          } catch (e) {
            console.error("Error reading localStorage:", e);
          }
        }

        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

        // Try getting fresh user profile from API
        try {
          const meRes = await fetch("/api/auth/me", { cache: "no-store", headers: authHeaders });
          if (meRes.ok) {
            const me = await meRes.json();
            if (me && me.email) userEmail = String(me.email).toLowerCase().trim();
            if (me && (me.id || me._id)) userId = String(me.id || me._id).trim();
            if (isMounted && typeof me.learningHours === "number") {
              setLearningHours(me.learningHours);
            }
            const freshIds: string[] = [];
            if (Array.isArray(me.enrolledCourses)) freshIds.push(...me.enrolledCourses);
            if (Array.isArray(me.assignedCourses)) freshIds.push(...me.assignedCourses);
            if (Array.isArray(me.batches)) freshIds.push(...me.batches);
            if (Array.isArray(me.mainCourses)) freshIds.push(...me.mainCourses);
            if (me.batch) freshIds.push(me.batch);
            if (me.courseId) freshIds.push(me.courseId);
            subscribedIds = freshIds;
          }
        } catch {
          // fallback to localStorage
        }

        // Normalize subscribed strings for case-insensitive and format-agnostic matching
        const normalizedSubscribed = subscribedIds.map((s) => (typeof s === "string" ? s.trim().toLowerCase() : ""));

        // 2. Fetch all live courses from backend and student progress in parallel
        let completedClassSet = new Set<string>();
        let userProgressMap: Record<string, number> = {};

        const [res, progRes] = await Promise.all([
          fetch("/api/courses", { cache: "no-store", headers: authHeaders }),
          fetch("/api/student/progress", {
            cache: "no-store",
            headers: authHeaders
          }).catch(() => null)
        ]);

        if (progRes && progRes.ok) {
          try {
            const pData = await progRes.json();
            if (Array.isArray(pData.completedClasses)) {
              completedClassSet = new Set(pData.completedClasses.map(String));
            }
            if (pData.courseProgress && typeof pData.courseProgress === 'object') {
              userProgressMap = pData.courseProgress;
            }
          } catch {
            // ignore
          }
        }

        if (!res.ok) throw new Error("Failed to fetch courses");
        const catalog: RawCourseCatalogItem[] = await res.json();

        if (!Array.isArray(catalog) || catalog.length === 0) {
          if (isMounted) {
            setCourses([]);
            setExploreCourses([]);
            setLoading(false);
          }
          return;
        }

        // 3. Transform Sub-folders into student courses (My Courses View)
        const studentCourseCards: EnrolledCourseItem[] = [];
        const catalogCards: ExploreCourseItem[] = [];

        catalog.forEach((courseDoc, cIdx) => {
          const cId = courseDoc.id || (typeof courseDoc._id === "string" ? courseDoc._id : courseDoc._id?.toString()) || `c-${cIdx}`;
          const cTitle = courseDoc.title || courseDoc.name || "Masterclass";
          const cCategory = courseDoc.category || "Software Development";
          const cThumbnail = courseDoc.thumbnail || getCourseImage(cTitle, cCategory, cIdx);
          const cInstructor = courseDoc.assignedMentorName || courseDoc.instructor || "Assigned Mentor";

          // Explore Access check
          const hasDirectEnroll = normalizedSubscribed.some((sub) => {
            if (!sub) return false;
            return sub === cId.toLowerCase() || sub === cTitle.toLowerCase();
          });

          let hasFolderAccess = false;
          const folders = Array.isArray(courseDoc.mentorFolders) && courseDoc.mentorFolders.length > 0 
            ? courseDoc.mentorFolders 
            : [];

          if (folders.length > 0) {
            folders.forEach((folder) => {
              const fName = folder.name || "Batch";
              const fId = folder.id || `f-${fName}`;
              const fMentor = folder.mentorName || cInstructor;
              const folderClasses = Array.isArray(folder.classes) ? folder.classes : [];
              const fClassesCount = folderClasses.length;

              const completedCount = folderClasses.filter((cls: any) => {
                const cid = String(cls.id || cls._id?.toString() || "");
                return (
                  completedClassSet.has(cid) ||
                  completedClassSet.has(`${fId}:${cid}`) ||
                  completedClassSet.has(`${cId}:${fId}:${cid}`)
                );
              }).length;

              const calculatedProgress = fClassesCount > 0
                ? Math.min(100, Math.round((completedCount / fClassesCount) * 100))
                : 0;
              const savedProgress = userProgressMap[fId] ?? userProgressMap[cId];
              const realProgress = typeof savedProgress === "number" ? Math.max(calculatedProgress, savedProgress) : calculatedProgress;

              // Check if student has access to this subfolder course
              const isAssignedByEmail = userEmail && (
                (Array.isArray(folder.assignedStudentEmails) && folder.assignedStudentEmails.map((e) => e.toLowerCase().trim()).includes(userEmail)) ||
                (Array.isArray(folder.enrolledStudents) && folder.enrolledStudents.map((e) => e.toLowerCase().trim()).includes(userEmail))
              );
              const isAssignedById = userId && Array.isArray(folder.assignedStudentIds) && 
                folder.assignedStudentIds.includes(userId);

              const hasEnrolledSub = normalizedSubscribed.some((sub) => {
                if (!sub) return false;
                return (
                  sub === fId.toLowerCase() ||
                  sub === fName.toLowerCase() ||
                  sub === `${cTitle.toLowerCase()} - ${fName.toLowerCase()}` ||
                  sub === `${cId.toLowerCase()}:${fId.toLowerCase()}` ||
                  sub === `${cId.toLowerCase()}:${fName.toLowerCase()}` ||
                  sub === cId.toLowerCase() ||
                  sub === cTitle.toLowerCase()
                );
              });

              if (isAssignedByEmail || isAssignedById || hasEnrolledSub) {
                hasFolderAccess = true;
                studentCourseCards.push({
                  id: `${cId}?folderId=${encodeURIComponent(fId)}`,
                  courseId: cId,
                  folderId: fId,
                  title: `${cTitle}: ${fName}`,
                  folderName: fName,
                  parentCourseTitle: cTitle,
                  category: cCategory,
                  badge: folder.month || cCategory.toUpperCase(),
                  instructor: fMentor,
                  classesCount: fClassesCount,
                  progress: realProgress,
                  thumbnail: folder.thumbnail || cThumbnail,
                });
              }
            });
          }

          const hasAccess = hasDirectEnroll || hasFolderAccess;

          const courseClasses = Array.isArray((courseDoc as any).classes) ? (courseDoc as any).classes : [];
          const cTotalClasses = courseClasses.length;
          const cCompletedCount = courseClasses.filter((cls: any) => {
            const cid = String(cls.id || cls._id?.toString() || "");
            return completedClassSet.has(cid) || completedClassSet.has(`${cId}:${cid}`);
          }).length;
          const cCalcProgress = cTotalClasses > 0 ? Math.min(100, Math.round((cCompletedCount / cTotalClasses) * 100)) : 0;
          const cSaved = userProgressMap[cId];
          const courseRealProgress = typeof cSaved === "number" ? Math.max(cCalcProgress, cSaved) : cCalcProgress;

          catalogCards.push({
            id: cId,
            title: cTitle,
            instructor: cInstructor,
            category: cCategory,
            badge: getCoursePill(cTitle, cCategory),
            thumbnail: cThumbnail,
            hasAccess,
            progress: courseRealProgress,
          });
        });

        if (isMounted) {
          setCourses(studentCourseCards);
          setExploreCourses(catalogCards);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error loading student courses:", err);
        if (isMounted) {
          setCourses([]);
          setExploreCourses([]);
          setLoading(false);
        }
      }
    }

    loadStudentCourses(true);

    const handleProgressUpdate = () => {
      loadStudentCourses(false);
    };
    const interval = setInterval(() => loadStudentCourses(false), 15000);
    window.addEventListener("geonixa_progress_updated", handleProgressUpdate);
    window.addEventListener("focus", handleProgressUpdate);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("geonixa_progress_updated", handleProgressUpdate);
      window.removeEventListener("focus", handleProgressUpdate);
    };
  }, []);

  const filteredEnrolledCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.parentCourseTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredExploreCourses = exploreCourses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTopic = selectedTopic === "All Topics" || 
                         c.category.toLowerCase().includes(selectedTopic.toLowerCase()) ||
                         c.title.toLowerCase().includes(selectedTopic.toLowerCase());
    return matchesSearch && matchesTopic;
  });

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 inset-x-4 sm:inset-x-auto sm:top-5 sm:right-5 sm:max-w-md z-50 bg-white text-[#0F172A] px-4 sm:px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold border border-amber-200 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-6 h-6 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Lock className="w-3.5 h-3.5" />
          </div>
          <span className="flex-1 min-w-0">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-10">
        {/* Header */}
        <header className="px-4 lg:px-10 py-3.5 lg:py-6 flex gap-2.5 sm:gap-3 justify-between items-center bg-white lg:bg-[#F9FAFB] sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0 flex-1">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl lg:text-[28px] font-extrabold text-[#0F172A] leading-tight truncate">
                  {activeTab === "explore" ? "Explore Courses" : "My Courses"}
                </h1>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeTab === "all" ? (
              <button 
                type="button"
                onClick={() => handleTabChange("explore")}
                className="px-3 sm:px-3.5 py-2 min-h-[40px] text-xs font-bold text-[#FF5500] bg-[#FFF4ED] hover:bg-[#FFE5D6] rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Explore</span>
                <span className="hidden sm:inline">Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button 
                type="button"
                onClick={() => handleTabChange("all")}
                className="px-3 sm:px-3.5 py-2 min-h-[40px] text-xs font-bold text-[#64748B] hover:text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>My Courses</span>
              </button>
            )}
            <Link
              href="/student/settings"
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>
          </div>
        </header>

        <div className="px-4 lg:px-10 pt-4 lg:pt-0 pb-6 flex flex-col gap-5 sm:gap-6">
          {/* Summary Cards (Only shown on "My Courses" tab) */}
          {activeTab === "all" && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              <div className="bg-white border border-[#E2E8F0] p-3 sm:p-5 rounded-2xl flex flex-col shadow-xs min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-[#64748B] mb-1 truncate">Enrolled Batches</p>
                <p className="text-base sm:text-2xl font-extrabold text-[#0F172A] leading-tight mb-1 truncate">{courses.length} Courses</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#FF5500] truncate">Assigned mentor cohorts</p>
              </div>
              <div className="bg-white border border-[#E2E8F0] p-3 sm:p-5 rounded-2xl flex flex-col shadow-xs min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-[#64748B] mb-1 truncate">Learning Hours</p>
                <p className="text-base sm:text-2xl font-extrabold text-[#0F172A] leading-tight mb-1 truncate">{learningHours} Hours</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#FF5500] truncate">Time invested</p>
              </div>
              <div className="bg-white border border-[#E2E8F0] p-3 sm:p-5 rounded-2xl flex flex-col shadow-xs min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-[#64748B] mb-1 truncate">Certificates</p>
                <p className="text-base sm:text-2xl font-extrabold text-[#0F172A] leading-tight mb-1 truncate">
                  {(() => {
                    const earned = courses.filter((c) => c.progress >= 100).length;
                    return earned > 0 ? `${earned} Earned` : "0 Earned";
                  })()}
                </p>
                <p className="text-[10px] sm:text-[11px] font-bold text-emerald-600 truncate">Upon 100% completion</p>
              </div>
              <div className="bg-white border border-[#E2E8F0] p-3 sm:p-5 rounded-2xl flex flex-col shadow-xs min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-[#64748B] mb-1 truncate">Study Status</p>
                <p className="text-base sm:text-2xl font-extrabold text-[#0F172A] leading-tight mb-1 truncate">{courses.length > 0 ? "Active" : "Pending"}</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-amber-600 truncate">Access verified</p>
              </div>
            </div>
          )}

          {/* Search & Filter Tabs */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-6 overflow-x-auto w-full sm:w-auto scrollbar-none">
              <button 
                type="button"
                onClick={() => handleTabChange("all")}
                className={`pb-2 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === "all" ? "text-[#FF5500] border-b-2 border-[#FF5500]" : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                All Courses ({courses.length})
              </button>
              <button 
                type="button"
                onClick={() => handleTabChange("explore")}
                className={`pb-2 text-xs font-extrabold whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "explore" ? "text-[#FF5500] border-b-2 border-[#FF5500]" : "text-[#64748B] hover:text-[#FF5500]"
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Browse Course Catalog</span>
              </button>
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={activeTab === "explore" ? "Search courses, tags, mentors..." : "Search your assigned courses..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          {/* Topics filter hidden as requested */}

          {/* Loading State */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#FF5500] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">Checking course access permissions...</p>
            </div>
          ) : activeTab === "explore" ? (
            /* =========================================================================
               TAB: EXPLORE COURSES CATALOG (IMAGE 2 MATCH)
               ========================================================================= */
            filteredExploreCourses.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center max-w-md mx-auto my-8">
                <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-[#0F172A]">No courses found</h3>
                <p className="text-xs text-[#64748B] mt-1">Try selecting a different topic or searching for other keywords.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredExploreCourses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                  >
                    {/* Top Image Thumbnail */}
                    <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />

                      {/* Top Right Pill Badge */}
                      <div className="absolute top-3.5 right-3.5 z-10">
                        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-[#0F172A] shadow-md border border-white/60">
                          {course.badge}
                        </span>
                      </div>

                      {/* Top Left Lock / Unlock Status Badge */}
                      <div className="absolute top-3.5 left-3.5 z-10">
                        {course.hasAccess ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600/95 text-white backdrop-blur-md shadow-sm">
                            <CheckCircle2 className="w-3 h-3" />
                            Subscribed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-white/95 text-amber-700 backdrop-blur-md border border-amber-200 shadow-sm">
                            <Lock className="w-3 h-3 text-amber-600" />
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
                            <span className="font-bold text-[#0F172A]">{course.hasAccess ? `${course.progress}%` : "0%"}</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-300 ${course.hasAccess ? "bg-[#FF5500]" : "bg-slate-300"}`}
                              style={{ width: course.hasAccess ? `${course.progress}%` : "0%" }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="mt-5 pt-3 border-t border-[#F1F5F9]">
                        {course.hasAccess ? (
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
                ))}
              </div>
            )
          ) : filteredEnrolledCourses.length === 0 ? (
            /* =========================================================================
               TAB: MY COURSES - ZERO STATE (IMAGE 1 MATCH)
               ========================================================================= */
            <div className="py-16 px-6 text-center bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-4 max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">No Assigned Course Batches Found</h3>
              <p className="text-xs text-[#64748B] max-w-md mx-auto leading-relaxed">
                You have not been granted access to any mentor course batches yet. Your administrator must assign you to a course subfolder batch before you can access classes.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button 
                  type="button"
                  onClick={() => handleTabChange("explore")}
                  className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse Course Catalog</span>
                </button>
              </div>
            </div>
          ) : (
            /* =========================================================================
               TAB: MY COURSES - ENROLLED BATCHES GRID
               ========================================================================= */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEnrolledCourses.map((course, idx) => (
                <div
                  key={`${course.id}-${idx}`}
                  className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Top Image Thumbnail */}
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    <Image
                      src={course.thumbnail}
                      alt={course.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* Top Right Pill Badge */}
                    <div className="absolute top-3.5 right-3.5 z-10">
                      <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-[#0F172A] shadow-md border border-white/60">
                        {course.badge}
                      </span>
                    </div>

                    {/* Top Left Status Badge */}
                    <div className="absolute top-3.5 left-3.5 z-10">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600/90 text-white backdrop-blur-md shadow-sm">
                        <UserCheck className="w-3 h-3" />
                        Access Granted
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      {/* Subfolder & Track Indicator */}
                      <div className="flex items-center gap-2 text-[11px] text-[#FF5500] font-bold mb-1.5 min-w-0">
                        <Folder className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{course.parentCourseTitle}</span>
                      </div>

                      {/* Course Title (Subfolder Batch) */}
                      <h3 className="font-extrabold text-base text-[#0F172A] tracking-wide uppercase line-clamp-1">
                        {course.folderName ? course.folderName : course.title}
                      </h3>

                      {/* Mentor & Classes metadata */}
                      <div className="mt-2 text-xs text-[#64748B] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                        <span className="truncate min-w-0">Mentor: <strong className="text-slate-800">{course.instructor}</strong></span>
                        <span className="font-bold text-[#FF5500] shrink-0">{course.classesCount} Classes</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5 pt-3 border-t border-[#F1F5F9] flex items-center gap-2">
                      <Link 
                        href={`/student/courses/${course.id}`} 
                        className="flex-1 py-2.5 px-3 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4" />
                        <span>Open Course</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setRatingModalCourse(course)}
                        className="py-2.5 px-3 bg-slate-100 hover:bg-amber-50 hover:text-amber-700 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shrink-0 border border-slate-200 cursor-pointer"
                        title="Rate this course & mentor"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>Rate</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {ratingModalCourse && (
        <CourseRatingModal
          isOpen={Boolean(ratingModalCourse)}
          onClose={() => setRatingModalCourse(null)}
          courseId={ratingModalCourse.courseId || ratingModalCourse.id}
          courseTitle={ratingModalCourse.title}
          folderId={ratingModalCourse.folderId}
          mentorName={ratingModalCourse.instructor}
        />
      )}
    </div>
  );
}
