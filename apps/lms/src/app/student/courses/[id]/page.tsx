"use client";
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import CustomLmsVideoPlayer from "@/components/CustomLmsVideoPlayer";
import { 
  Bell, 
  Search, 
  Star, 
  Clock, 
  Award, 
  PlayCircle, 
  ChevronDown, 
  ChevronUp, 
  Lock, 
  Unlock,
  Video,
  X,
  CheckCircle2,
  Zap,
  FileText,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  ListVideo,
  Play,
  Menu,
  Download
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Course, CourseClass, MentorFolder } from "@/lib/server/types";
import CourseRatingModal from "@/components/student/CourseRatingModal";

export default function CourseDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "1";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"Curriculum" | "Overview">(() => {
    if (typeof window !== "undefined") {
      try {
        const tab = new URLSearchParams(window.location.search).get("tab");
        if (tab && tab.toLowerCase() === "overview") return "Overview";
      } catch {}
    }
    return "Curriculum";
  });
  const [completedClassIds, setCompletedClassIds] = useState<string[]>([]);
  const [courseData, setCourseData] = useState<Course | null>(null);
  const [isCourseLoading, setIsCourseLoading] = useState<boolean>(true);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [allowCourseReviews, setAllowCourseReviews] = useState(true);
  const [currentRating, setCurrentRating] = useState<number>(0);
  const [totalRatingsCount, setTotalRatingsCount] = useState<number>(0);
  const [targetFolderId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        return new URLSearchParams(window.location.search).get("folderId") || "";
      } catch {
        return "";
      }
    }
    return "";
  });

  // Active playing video modal/player
  const [activePlayingClass, setActivePlayingClass] = useState<CourseClass | null>(null);
  const [playerTab, setPlayerTab] = useState<"overview" | "notes">("overview");
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [liveDuration, setLiveDuration] = useState("");
  const [detectedDurations, setDetectedDurations] = useState<Record<string, string>>({});

  // Fetch student progress and live course review policy
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    fetch(`/api/student/progress?courseId=${encodeURIComponent(id)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.completedClasses)) {
          setCompletedClassIds(data.completedClasses);
        }
      })
      .catch(() => {});

    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((s) => {
        if (s && typeof s.allowCourseReviews === "boolean") {
          setAllowCourseReviews(s.allowCourseReviews);
        }
      })
      .catch(() => {});
  }, [id]);

  const handleToggleComplete = useCallback(async (classId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!classId) return;

    setCompletedClassIds((prev) => {
      const exists = prev.includes(classId);
      const next = exists ? prev.filter((cid) => cid !== classId) : [...prev, classId];
      const nextCompleted = !exists;

      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      fetch("/api/student/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          courseId: id,
          folderId: targetFolderId,
          classId,
          completed: nextCompleted
        })
      }).catch(() => {});

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("geonixa_progress_updated", {
          detail: { courseId: id, folderId: targetFolderId, classId, completed: nextCompleted }
        }));
      }

      return next;
    });
  }, [id, targetFolderId]);

  const handleVideoEnded = useCallback(() => {
    if (activePlayingClass?.id) {
      handleToggleComplete(activePlayingClass.id);
    }
  }, [activePlayingClass, handleToggleComplete]);

  const getStudentVideoSrc = useCallback((cls: CourseClass) => {
    const fileId = cls.driveFileId || (cls.videoUrl || cls.driveUrl || "").match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/)?.[1] || (cls.videoUrl || cls.driveUrl || "").match(/[?&]id=([a-zA-Z0-9_-]{15,100})/)?.[1];
    if (fileId) {
      return `/api/video-stream?id=${fileId}`;
    }
    if (cls.videoUrl && cls.videoUrl.includes("drive.google.com")) {
      return `/api/video-stream?url=${encodeURIComponent(cls.videoUrl)}`;
    }
    return cls.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
  }, []);

  const handleCopyNotes = useCallback((text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 2000);
  }, []);

  // Dynamic Watch Time Logger: reports video watch time and auto-marks progress
  const lastRecordedTimeRef = useRef<number>(0);
  const handleTimeUpdate = useCallback((currentTime: number, duration?: number) => {
    if (activePlayingClass?.id) {
      const clsId = activePlayingClass.id;
      if (
        (duration && duration > 0 && currentTime / duration >= 0.8) ||
        (currentTime >= 30)
      ) {
        setCompletedClassIds((prev) => {
          if (!prev.includes(clsId)) {
            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
            fetch("/api/student/progress", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {})
              },
              body: JSON.stringify({
                courseId: id,
                folderId: targetFolderId,
                classId: clsId,
                completed: true
              })
            }).catch(() => {});

            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("geonixa_progress_updated", {
                detail: { courseId: id, folderId: targetFolderId, classId: clsId, completed: true }
              }));
            }
            return [...prev, clsId];
          }
          return prev;
        });
      }
    }

    if (Math.abs(currentTime - lastRecordedTimeRef.current) >= 20) {
      const diffSec = Math.abs(currentTime - lastRecordedTimeRef.current);
      lastRecordedTimeRef.current = currentTime;
      if (diffSec > 0 && diffSec < 300) {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        fetch("/api/student/watch-time", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ seconds: Math.round(diffSec) })
        }).catch(() => {});
      }
    }
  }, [activePlayingClass, id, targetFolderId]);

  const [userRole, setUserRole] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        return u.role || "STUDENT";
      } catch {
        return "STUDENT";
      }
    }
    return "STUDENT";
  });

  const [currentUserEmail, setCurrentUserEmail] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        return (u.email || "").toLowerCase();
      } catch {
        return "";
      }
    }
    return "";
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        return u.id || u._id || "";
      } catch {
        return "";
      }
    }
    return "";
  });

  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const list: string[] = [];
        const u = JSON.parse(localStorage.getItem("user") || "{}");
        if (Array.isArray(u.enrolledCourses)) list.push(...u.enrolledCourses);
        if (Array.isArray(u.assignedCourses)) list.push(...u.assignedCourses);
        return Array.from(new Set(list));
      } catch {
        return [];
      }
    }
    return [];
  });

  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [catalogCourses, setCatalogCourses] = useState<Course[]>([]);

  useEffect(() => {
    // 1. Clear any legacy mock storage
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("geonixa_subscribed_courses");
      } catch {}
    }

    // 2. Fetch fresh user verification from /api/auth/me
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (me) {
          if (me.role) setUserRole(me.role);
          if (me.email) setCurrentUserEmail(me.email.toLowerCase().trim());
          if (me.id || me._id) setCurrentUserId(String(me.id || me._id).trim());
          const freshIds: string[] = [];
          if (Array.isArray(me.enrolledCourses)) freshIds.push(...me.enrolledCourses);
          if (Array.isArray(me.assignedCourses)) freshIds.push(...me.assignedCourses);
          if (me.courseId) freshIds.push(me.courseId);
          setEnrolledCourseIds(freshIds);
        }
      })
      .catch(() => {});

    // 3. Fetch course data
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${encodeURIComponent(id)}`);
        if (res.ok) {
          const data = await res.json();
          setCourseData(data);
          // Auto open mentor folders
          if (data.mentorFolders && Array.isArray(data.mentorFolders)) {
            const initialOpen: Record<string, boolean> = {};
            data.mentorFolders.forEach((f: MentorFolder) => {
              initialOpen[f.id] = true;
            });
            setOpenFolders(initialOpen);
          }
        }
      } catch (err) {
        console.error("Error fetching course:", err);
      } finally {
        setIsCourseLoading(false);
      }
    };
    fetchCourse();

    // 4. Fetch dynamic catalog courses for related tracks
    fetch("/api/courses")
      .then((res) => (res.ok ? res.json() : []))
      .then((catalog) => {
        if (Array.isArray(catalog)) {
          setCatalogCourses(catalog);
        }
      })
      .catch(() => {});

    // 5. Fetch rating stats
    fetch(`/api/student/courses/${encodeURIComponent(id)}/rating`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (typeof data.averageRating === "number") setCurrentRating(data.averageRating);
        if (typeof data.totalRatings === "number") setTotalRatingsCount(data.totalRatings);
      })
      .catch(() => {});
  }, [id]);

  const courseTitle = courseData?.title || courseData?.name || "Course Masterclass";
  const courseCategory = courseData?.category || "Software Development";
  const courseLevel = courseData?.level || "Intermediate";
  const courseInstructor = courseData?.assignedMentorName || courseData?.instructor || "Assigned Mentor";
  const courseId = courseData?.id || courseData?._id?.toString() || id;

  const mentorFolders: MentorFolder[] = (courseData?.mentorFolders && courseData.mentorFolders.length > 0)
    ? courseData.mentorFolders
    : [];

  // Function to check if a student has access to a specific subfolder course
  const checkFolderAccess = (folder: MentorFolder): boolean => {
    // Check direct assignment in MongoDB subfolder document by admin
    if (currentUserEmail && Array.isArray(folder.assignedStudentEmails)) {
      if (folder.assignedStudentEmails.map((e) => e.toLowerCase().trim()).includes(currentUserEmail)) {
        return true;
      }
    }
    if (currentUserId && Array.isArray(folder.assignedStudentIds)) {
      if (folder.assignedStudentIds.map(String).includes(currentUserId)) {
        return true;
      }
    }
    if (currentUserEmail && Array.isArray((folder as any).enrolledStudents)) {
      if ((folder as any).enrolledStudents.map((e: string) => e.toLowerCase().trim()).includes(currentUserEmail)) {
        return true;
      }
    }

    // Check enrolled identifiers in user profile
    const fId = (folder.id || "").toLowerCase().trim();
    const fName = (folder.name || "").toLowerCase().trim();
    const cTitle = courseTitle.toLowerCase().trim();
    const cId = courseId.toLowerCase().trim();

    return enrolledCourseIds.some((c: string) => {
      if (typeof c !== "string") return false;
      const cl = c.toLowerCase().trim();
      return (
        cl === fId ||
        cl === fName ||
        cl === `${cTitle} - ${fName}` ||
        cl === `${cId}:${fId}` ||
        cl === `${cId}:${fName}` ||
        cl === cId ||
        cl === cTitle
      );
    });
  };

  // Student has access to this course ONLY if assigned by admin
  const hasAccess = 
    enrolledCourseIds.some((c: string) => {
      if (!c || typeof c !== "string") return false;
      const cl = c.toLowerCase().trim();
      return cl === id.toLowerCase().trim() || cl === courseId.toLowerCase().trim() || cl === courseTitle.toLowerCase().trim();
    }) ||
    mentorFolders.some(checkFolderAccess);

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev: Record<string, boolean>) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const totalClassesCount = mentorFolders.reduce((sum: number, f: MentorFolder) => sum + (f.classes?.length || 0), 0);

  // Dynamic courses from MongoDB for the right sidebar
  const dynamicRelatedCourses = useMemo(() => {
    return catalogCourses
      .filter((c: Course) => {
        const cId = (c.id || (typeof c._id === "string" ? c._id : c._id?.toString()) || "").toLowerCase().trim();
        const cTitle = (c.title || c.name || "").toLowerCase().trim();
        const curId = String(id).toLowerCase().trim();
        const curCourseId = String(courseId).toLowerCase().trim();
        const curTitle = String(courseTitle).toLowerCase().trim();
        return cId !== curId && cId !== curCourseId && cTitle !== curTitle;
      })
      .slice(0, 4);
  }, [catalogCourses, id, courseId, courseTitle]);

  const activePlayingFolder = useMemo(() => {
    if (!activePlayingClass || !courseData?.mentorFolders) return null;
    return courseData.mentorFolders.find((f: MentorFolder) => 
      f.classes?.some((c) => c.id === activePlayingClass.id)
    ) || null;
  }, [activePlayingClass, courseData]);

  const cohortClasses = useMemo(() => {
    if (activePlayingFolder?.classes) return activePlayingFolder.classes;
    if (!courseData?.mentorFolders) return [];
    return courseData.mentorFolders.flatMap((f: MentorFolder) => f.classes || []);
  }, [activePlayingFolder, courseData]);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-12">
        {/* Top Header */}
        <header className="px-4 lg:px-10 py-3.5 lg:py-6 flex justify-between items-center gap-2 bg-white lg:bg-[#F9FAFB] sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <Link href="/student/courses" className="text-xs font-bold text-[#FF5500] hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <span>← My Courses</span>
                </Link>
                <span className="text-slate-300 shrink-0">/</span>
                <span className="text-xs font-bold text-slate-700 truncate">{courseTitle}</span>
              </div>
              <h1 className="text-base sm:text-2xl font-extrabold text-[#0F172A] mt-0.5 truncate">Course Learning Center</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={curriculumSearch}
                onChange={(e) => setCurriculumSearch(e.target.value)}
                placeholder="Search classes, mentor folders..."
                className="pl-9 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs focus:outline-none focus:border-[#FF5500] w-64 shadow-xs"
              />
            </div>
            <Link 
              href="/student/settings"
              className="w-10 h-10 sm:w-11 sm:h-11 bg-white rounded-xl flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Link>
          </div>
        </header>

        <div className="px-4 lg:px-10 pt-4 lg:pt-0 pb-6 flex flex-col gap-5 sm:gap-6">
          {isCourseLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-44 bg-slate-200/80 rounded-2xl w-full" />
              <div className="flex flex-col xl:flex-row gap-8 items-start">
                <div className="flex-1 w-full h-80 bg-slate-200/60 rounded-2xl" />
                <div className="w-full xl:w-[360px] h-80 bg-slate-200/60 rounded-2xl shrink-0" />
              </div>
            </div>
          ) : (
            <>
              {/* Light Clean Course Header Banner */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-6 text-[#0F172A]">
            <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
              {courseData?.thumbnail && (
                <div className="relative w-16 h-16 sm:w-20 sm:h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 hidden sm:block">
                  <Image
                    src={courseData.thumbnail}
                    alt={courseTitle}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="max-w-2xl min-w-0">
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#FFF4ED] text-[#FF5500] border border-[#FFE0CC] uppercase tracking-wider">
                  {courseCategory}
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-2 tracking-tight break-words text-[#0F172A]">{courseTitle}</h2>
                <p className="text-xs text-[#64748B] mt-1 line-clamp-2">
                  {courseData?.description || "Course modules, recorded classes, and downloadable notes."}
                </p>
              </div>
            </div>
            <div className="md:ml-auto flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] sm:text-xs font-bold text-[#475569] shrink-0">
              <span className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAFBFD] border border-slate-200 rounded-xl"><Clock className="w-3.5 h-3.5 text-[#FF5500]" /> {mentorFolders.length} Batches</span>
              <span className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAFBFD] border border-slate-200 rounded-xl"><Video className="w-3.5 h-3.5 text-[#FF5500]" /> {totalClassesCount} Classes</span>
              <span className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FAFBFD] border border-slate-200 rounded-xl"><Award className="w-3.5 h-3.5 text-[#FF5500]" /> Certificate</span>
            </div>
          </div>

          {/* Mobile Search Box for Classes (< md) */}
          <div className="relative md:hidden">
            <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={curriculumSearch}
              onChange={(e) => setCurriculumSearch(e.target.value)}
              placeholder="Search classes, mentor folders..."
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-base sm:text-xs focus:outline-none focus:border-[#FF5500] shadow-xs"
            />
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-[#E2E8F0] gap-4 sm:gap-8 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("Curriculum")}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "Curriculum"
                  ? "text-[#FF5500] border-[#FF5500]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Curriculum & Mentor Subfolders
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("Overview")}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === "Overview"
                  ? "text-[#FF5500] border-[#FF5500]"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Course Overview
            </button>
          </div>

          {/* TAB 1: COURSE OVERVIEW (Exact match to Image 1) */}
          {activeTab === "Overview" && (
            <div className="flex flex-col xl:flex-row gap-8 items-start">
              {/* Left Column: Course Overview Card */}
              <div className="flex-1 w-full flex flex-col gap-6">
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="bg-[#f5f5f5] text-[#1f1f1f] text-xs font-semibold tracking-wide uppercase px-2 py-1 rounded">
                      {courseLevel}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <Star size={14} className="text-amber-500 fill-amber-500" />
                      <span className="font-semibold text-[#1b1b1b]">
                        {currentRating > 0 ? currentRating.toFixed(1) : (courseData?.rating ? courseData.rating.toFixed(1) : "0.0")}
                      </span>
                      <span className="text-[#575757] font-normal">
                        {totalRatingsCount > 0 ? `(${totalRatingsCount} student review${totalRatingsCount === 1 ? '' : 's'})` : `(${totalClassesCount} Live Classes Available)`}
                      </span>
                    </div>
                  </div>
                  
                  <h2 className="text-xl font-bold text-[#1b1b1b] leading-[1.2] mb-2">
                    {courseTitle}
                  </h2>
                  
                  <p className="text-xs text-[#575757] leading-relaxed mb-4">
                    {courseData?.description || "Master industry grade skills structured across mentor subfolders with live interactive classes and practical production code."}
                  </p>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold text-xs flex items-center justify-center border border-[#FFCCB3]">
                      {courseInstructor.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1b1b1b]">{courseInstructor}</p>
                      <p className="text-[11px] text-[#64748B]">Assigned Mentors · {mentorFolders.length} Subfolders</p>
                    </div>
                  </div>

                  {/* ACCESS STATUS NOTIFICATION */}
                  {hasAccess ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5">
                        <Unlock size={16} className="text-emerald-600 shrink-0" />
                        <div className="text-xs text-emerald-800">
                          <strong>Course Enrolled:</strong> You have been granted access to watch classes in your assigned mentor subfolder batches below.
                        </div>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                size={16}
                                className={s <= Math.round(currentRating || courseData?.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-200"}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold text-slate-800">
                            {currentRating > 0 || (courseData?.rating && courseData.rating > 0)
                              ? `${(currentRating || courseData?.rating || 0).toFixed(1)} / 5.0 Rating`
                              : "Rate your experience"}
                          </span>
                        </div>
                        {allowCourseReviews ? (
                          <button
                            type="button"
                            onClick={() => setRatingModalOpen(true)}
                            className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Star size={14} className="fill-white" />
                            <span>{currentRating > 0 ? "Edit Your Rating" : "Rate Course & Mentor"}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">
                            Course reviews disabled by administrator
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-amber-50/70 border border-amber-200/90 rounded-2xl space-y-3">
                      <div className="flex items-center gap-2.5 text-amber-900 font-extrabold text-sm">
                        <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                          <Lock size={16} />
                        </div>
                        <span>Course Access Restricted · Admin Assignment Required</span>
                      </div>
                      <p className="text-xs text-amber-800 leading-relaxed max-w-xl">
                        You have not been assigned to this course by your administrator yet. Access to video classes and curriculum materials is locked until an administrator assigns you to this course.
                      </p>
                      <div className="pt-2 flex flex-wrap gap-2.5">
                        <Link 
                          href="/student/courses"
                          className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          ← Back to My Courses
                        </Link>
                        <Link 
                          href="/student/courses/explore"
                          className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          Browse Course Catalog
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Explore More Courses (Image 1 Right Card) */}
              <div className="w-full xl:w-[360px] shrink-0">
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-5 sticky top-28 shadow-sm">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] leading-[1.2]">Explore More Courses</h3>
                    <p className="text-xs text-[#64748B] mt-1">Available programs in Geonixa platform</p>
                  </div>
                  
                  {dynamicRelatedCourses.length === 0 ? (
                    <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                      No other courses available at this time.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {dynamicRelatedCourses.map((c: Course, idx: number) => {
                        const cId = c.id || (typeof c._id === "string" ? c._id : c._id?.toString()) || `dyn-${idx}`;
                        const cTitle = c.title || c.name || "Course Masterclass";
                        const cInstructor = c.assignedMentorName || c.instructor || "Lead Mentor";
                        const cClassesCount = (c as any).classes?.length || (c as any).mentorFolders?.reduce((acc: number, f: any) => acc + (f.classes?.length || 0), 0) || 0;
                        const cImage = c.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80";

                        return (
                          <Link 
                            key={cId} 
                            href={`/student/courses/${encodeURIComponent(cId)}`}
                            className="flex gap-3.5 group p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
                          >
                            <div className="w-[85px] h-[65px] rounded-lg overflow-hidden shrink-0 relative bg-slate-100 border border-slate-100">
                              <Image 
                                src={cImage} 
                                alt={cTitle} 
                                fill 
                                sizes="85px"
                                className="object-cover group-hover:scale-105 transition-transform duration-300" 
                              />
                            </div>
                            
                            <div className="flex flex-col gap-0.5 justify-center min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-[#0F172A] group-hover:text-[#FF5500] transition-colors truncate">
                                {cTitle}
                              </h4>
                              <div className="flex items-center text-[11px] text-[#64748B] gap-1 truncate">
                                <span>{cInstructor}</span>
                                <span>•</span>
                                <span>{cClassesCount > 0 ? `${cClassesCount} Classes` : (c.category || "General")}</span>
                              </div>
                              <div className="text-xs font-extrabold text-[#FF5500] mt-0.5">
                                {c.price ? `₹${c.price}` : "Enrolled Track"}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COURSE CURRICULUM (Exact match to Image 2 - clean and focused) */}
          {activeTab === "Curriculum" && (
            <div className="flex flex-col gap-6">
              {!hasAccess && (
                <div className="p-6 bg-amber-50/70 border border-amber-200/90 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2.5 text-amber-900 font-extrabold text-sm">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                      <Lock size={16} />
                    </div>
                    <span>Course Access Restricted · Admin Assignment Required</span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed max-w-xl">
                    You have not been assigned to this course by your administrator yet. Access to video classes and curriculum materials is locked until an administrator assigns you to this course.
                  </p>
                </div>
              )}

              {/* Subfolders Curriculum Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#0F172A]">Course Curriculum: Mentor Subfolders</h3>
                  <p className="text-xs text-[#64748B]">Each subfolder is an independent mentor/month cohort batch with video classes.</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg text-slate-700 shrink-0">
                  {totalClassesCount} Total Classes
                </span>
              </div>
              
              {/* Expandable Mentor Subfolders List */}
              <div className="flex flex-col gap-4">
                {mentorFolders.length === 0 ? (
                  <div className="p-8 text-center bg-white border border-dashed border-[#CBD5E1] rounded-2xl text-xs text-slate-500">
                    No mentor subfolders have been configured for this course yet.
                  </div>
                ) : (
                  mentorFolders.map((folder: MentorFolder) => {
                    const isOpen = openFolders[folder.id] ?? true;
                    const classes = folder.classes || [];
                    const isFolderUnlocked = checkFolderAccess(folder);
                    const isTargetFolder = targetFolderId && folder.id === targetFolderId;

                    return (
                      <div 
                        key={folder.id} 
                        className={`bg-white border rounded-xl overflow-hidden shadow-xs transition-all ${
                          isTargetFolder 
                            ? "border-[#FF5500] ring-2 ring-[#FF5500]/20" 
                            : "border-[#E2E8F0]"
                        }`}
                      >
                        {/* Folder Header */}
                        <button 
                          onClick={() => toggleFolder(folder.id)}
                          className="w-full px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 text-left bg-[#F8FAFC] hover:bg-slate-100 transition-colors border-b border-[#E2E8F0] cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-extrabold text-[#0F172A] break-words">
                                  {folder.name}
                                </span>
                                {!isFolderUnlocked && (
                                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold rounded-md flex items-center gap-1">
                                    <Lock size={10} />
                                    <span>Locked · Cohort Restricted</span>
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-0.5">
                                <span className="text-xs text-[#64748B]">
                                  Mentor: <strong className="text-slate-800">{folder.mentorName || "Assigned Mentor"}</strong>
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs font-bold text-[#FF5500]">{classes.length} Classes</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-slate-400 hover:text-slate-700 shrink-0">
                            {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                        </button>
                        
                        {/* Subfolder Classes */}
                        {isOpen && (
                          <div className="px-3.5 sm:px-5 py-2 divide-y divide-gray-100 bg-white">
                            {(() => {
                              const q = curriculumSearch.trim().toLowerCase();
                              const visibleClasses = q
                                ? classes.filter(
                                    (c: CourseClass) =>
                                      (c.title || "").toLowerCase().includes(q) ||
                                      (c.description || "").toLowerCase().includes(q)
                                  )
                                : classes;
                              if (visibleClasses.length === 0) {
                                return (
                                  <p className="py-4 text-xs text-slate-400 italic">
                                    {q ? "No classes match your search." : "No classes in this subfolder yet."}
                                  </p>
                                );
                              }
                              return visibleClasses.map((cls: CourseClass, idx: number) => {
                                const isPlaying = activePlayingClass?.id === cls.id;
                                const isCompleted = completedClassIds.includes(cls.id);

                                return (
                                  <div 
                                    key={cls.id || idx}
                                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group transition-colors"
                                  >
                                    <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                                      {isFolderUnlocked ? (
                                        <button
                                          onClick={() => setActivePlayingClass(cls)}
                                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                                            isPlaying 
                                              ? "bg-emerald-600 text-white animate-bounce" 
                                              : "bg-[#FFF4ED] text-[#FF5500] group-hover:scale-110"
                                          }`}
                                        >
                                          <PlayCircle size={18} />
                                        </button>
                                      ) : (
                                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                                          <Lock size={15} className="text-amber-600" />
                                        </div>
                                      )}

                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <h4 
                                            onClick={() => {
                                              if (isFolderUnlocked) {
                                                setActivePlayingClass(cls);
                                              } else {
                                                alert(`Access Restricted: You are not assigned to the "${folder.name}" batch. Only enrolled students can watch classes in this batch.`);
                                              }
                                            }}
                                            className={`text-xs sm:text-sm font-bold break-words ${
                                              isFolderUnlocked 
                                                ? "text-[#0F172A] hover:text-[#FF5500] cursor-pointer" 
                                                : "text-slate-400 cursor-not-allowed"
                                            }`}
                                          >
                                            {cls.title}
                                          </h4>
                                          {cls.status && cls.status !== "Ready" && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 shrink-0">
                                              {cls.status}
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-[#64748B] mt-0.5 break-words">
                                          <span>⏱ {cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready"}</span> · 
                                          <span className="ml-1 text-slate-500">{cls.description?.replace(/Duration:\s*45\s*mins/gi, '')}</span>
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                                      {isFolderUnlocked ? (
                                        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                                          {cls.notesPdfUrl && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setActivePlayingClass(cls);
                                                setPlayerTab("notes");
                                              }}
                                              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                                              title={cls.notesPdfName || "View Class Notes PDF"}
                                            >
                                              <FileText size={13} />
                                              <span>Notes PDF</span>
                                            </button>
                                          )}

                                          {/* Real-time Class Completion Toggle */}
                                          <button
                                            type="button"
                                            onClick={(e) => handleToggleComplete(cls.id, e)}
                                            className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                                              isCompleted
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                                : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-800"
                                            }`}
                                            title={isCompleted ? "Completed (Click to unmark)" : "Click to mark as complete"}
                                          >
                                            <CheckCircle2 size={13} className={isCompleted ? "text-emerald-600 fill-emerald-100" : "text-slate-400"} />
                                            <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                                          </button>

                                          <button
                                            onClick={() => {
                                              setActivePlayingClass(cls);
                                              setPlayerTab("overview");
                                            }}
                                            className="px-3 py-1.5 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] text-xs font-bold rounded-lg border border-[#FFCCB3] flex items-center gap-1 transition-colors cursor-pointer ml-auto sm:ml-0"
                                          >
                                            <PlayCircle size={13} />
                                            <span>Watch Class</span>
                                          </button>
                                        </div>
                                      ) : (
                                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold rounded-md flex items-center gap-1">
                                          <Lock size={12} />
                                          <span>Locked</span>
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  </main>

      {/* SECURE STUDENT CINEMA VIDEO PLAYER MODAL */}
      {activePlayingClass && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 animate-in fade-in">
          {(() => {
            const currentClassIndex = cohortClasses.findIndex((c: CourseClass) => c.id === activePlayingClass.id);
            const hasPrev = currentClassIndex > 0;
            const hasNext = currentClassIndex >= 0 && currentClassIndex < cohortClasses.length - 1;
            const prevClass = hasPrev ? cohortClasses[currentClassIndex - 1] : null;
            const nextClass = hasNext ? cohortClasses[currentClassIndex + 1] : null;

            return (
              <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl max-w-[98vw] xl:max-w-[1560px] w-full p-3 sm:p-6 lg:p-7 shadow-2xl text-[#0F172A] space-y-3 sm:space-y-4 max-h-[96dvh] overflow-y-auto custom-scrollbar">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2.5 sm:gap-3">
                  <div className="min-w-0 flex-1 flex items-start justify-between gap-2">
                    <h3 className="text-lg sm:text-2xl lg:text-3xl font-black text-[#0F172A] tracking-tight break-words">
                      {activePlayingClass.title}
                    </h3>
                    <button 
                      type="button"
                      onClick={() => setActivePlayingClass(null)}
                      className="sm:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                      title="Close Player"
                      aria-label="Close Player"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Header Actions: Mark Complete + Quick Prev/Next + Close */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(activePlayingClass.id)}
                      className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                        completedClassIds.includes(activePlayingClass.id)
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                      title={completedClassIds.includes(activePlayingClass.id) ? "Class Completed (Click to unmark)" : "Click to mark class as complete"}
                    >
                      <CheckCircle2 className={`w-4 h-4 ${completedClassIds.includes(activePlayingClass.id) ? "text-emerald-600 fill-emerald-100" : "text-slate-400"}`} />
                      <span>{completedClassIds.includes(activePlayingClass.id) ? "Completed" : "Mark Complete"}</span>
                    </button>

                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
                      <button
                        type="button"
                        disabled={!hasPrev}
                        onClick={() => prevClass && setActivePlayingClass(prevClass)}
                        className="px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1"
                        title={prevClass ? `Previous: ${prevClass.title}` : "No previous class"}
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline">Prev</span>
                      </button>
                      <button
                        type="button"
                        disabled={!hasNext}
                        onClick={() => nextClass && setActivePlayingClass(nextClass)}
                        className="px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1"
                        title={nextClass ? `Next: ${nextClass.title}` : "No next class"}
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </div>

                    <button 
                      type="button"
                      onClick={() => setActivePlayingClass(null)}
                      className="hidden sm:flex p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Close Player"
                      aria-label="Close Player"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* YouTube-Style 2-Column Theater Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT COLUMN: Main Stage (Video + Navigation + Overview & Notes) */}
                  <div className="lg:col-span-8 space-y-4">
                    {/* Professional Cinema Theater Custom Video Player */}
                    <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-black">
                      <CustomLmsVideoPlayer
                        key={activePlayingClass.id || "student-custom-player"}
                        src={getStudentVideoSrc(activePlayingClass)}
                        title={activePlayingClass.title}
                        autoPlay={true}
                        onTimeUpdate={handleTimeUpdate}
                        onEnded={handleVideoEnded}
                        onDurationDetected={(durFormatted) => {
                          setLiveDuration(durFormatted);
                          if (activePlayingClass.id) {
                            setDetectedDurations(prev => ({ ...prev, [activePlayingClass.id]: durFormatted }));
                          }
                        }}
                        onOpenTranscript={() => setPlayerTab("notes")}
                        onOpenChapters={() => {
                          const el = document.getElementById("student-playlist-sidebar");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                      />
                    </div>

                    {/* Lesson Navigation Sub-Bar with Class PDF Notes Shortcut */}
                    <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-600 py-2 bg-[#F8FAFC] border border-slate-200/80 rounded-xl px-3">
                      <div className="flex items-center gap-2">
                        {hasPrev ? (
                          <button
                            type="button"
                            onClick={() => prevClass && setActivePlayingClass(prevClass)}
                            className="text-xs font-bold text-slate-700 hover:text-[#FF5500] flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5 text-slate-500" />
                            <span>Previous: {prevClass?.title}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 italic">First lesson in this cohort</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3.5 py-1 bg-white border border-slate-200 rounded-full font-bold text-[11px] text-slate-700 shadow-2xs">
                          Lesson {currentClassIndex >= 0 ? currentClassIndex + 1 : 1} of {cohortClasses.length}
                        </span>
                        {activePlayingClass.notesPdfUrl && (
                          <button
                            type="button"
                            onClick={() => setPlayerTab("notes")}
                            className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>View Class PDF Notes</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {hasNext ? (
                          <button
                            type="button"
                            onClick={() => nextClass && setActivePlayingClass(nextClass)}
                            className="text-xs font-bold text-slate-700 hover:text-[#FF5500] flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <span>Next: {nextClass?.title}</span>
                            <ChevronRight className="w-5 h-5 text-slate-500" />
                          </button>
                        ) : (
                          <span className="text-slate-400 italic">Final lesson in cohort</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Dedicated YouTube Playlist & Notes Sidebar (Image 2) */}
                  <div id="student-playlist-sidebar" className="lg:col-span-4 space-y-4">
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3.5 sm:p-5 flex flex-col h-full min-h-[340px] lg:min-h-[480px]">
                      {/* Segmented Switcher: Playlist vs Notes & Materials */}
                      <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl mb-4 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setPlayerTab("overview")}
                          className={`flex-1 py-2 px-2 sm:px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap min-w-0 ${
                            playerTab !== "notes"
                              ? "bg-white text-[#FF5500] shadow-sm border border-slate-200"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <ListVideo className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                          <span className="truncate">Playlist ({cohortClasses.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlayerTab("notes")}
                          className={`flex-1 py-2 px-2 sm:px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap min-w-0 ${
                            playerTab === "notes"
                              ? "bg-white text-[#FF5500] shadow-sm border border-slate-200"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <FileText className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                          <span className="truncate">Notes & PDF</span>
                          {(activePlayingClass.notesPdfUrl || activePlayingClass.notes) && (
                            <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-pulse shrink-0"></span>
                          )}
                        </button>
                      </div>

                      {/* Content Section: Notes & PDF on Right Side */}
                      {playerTab === "notes" ? (
                        <div className="space-y-3.5 text-xs animate-in fade-in duration-200 flex-1 flex flex-col">
                          <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-200/80 gap-2">
                            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5 min-w-0 truncate">
                              <FileText className="w-4 h-4 text-[#FF5500] shrink-0" />
                              <span className="truncate">{activePlayingClass.title} Notes</span>
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {activePlayingClass.notesPdfUrl && (
                                <a
                                  href={activePlayingClass.notesPdfUrl}
                                  download={activePlayingClass.notesPdfName || `${activePlayingClass.title}-notes.pdf`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] rounded-lg text-[11px] font-bold text-white flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download PDF</span>
                                </a>
                              )}
                              {activePlayingClass.notes && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyNotes(activePlayingClass.notes || "")}
                                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                                >
                                  {copiedNotes ? (
                                    <>
                                      <Check className="w-4 h-4 text-emerald-600" />
                                      <span className="text-emerald-600">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4 text-slate-500" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>

                          {activePlayingClass.notesPdfUrl ? (
                            <div className="flex-1 flex flex-col gap-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl">
                                <span className="text-[11px] font-bold text-slate-700 truncate">
                                  {activePlayingClass.notesPdfName || "Class Notes.pdf"}
                                </span>
                                <a
                                  href={activePlayingClass.notesPdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-bold text-[#FF5500] hover:underline inline-flex items-center gap-1 shrink-0"
                                >
                                  <span>Open Fullscreen</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                              <iframe
                                src={activePlayingClass.notesPdfUrl}
                                title={activePlayingClass.notesPdfName || "Class Notes PDF"}
                                className="w-full h-[260px] sm:h-[380px] rounded-xl border border-slate-200 bg-white"
                              />
                            </div>
                          ) : null}

                          {activePlayingClass.notes ? (
                            <div className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-800 leading-relaxed font-mono text-xs whitespace-pre-wrap shadow-2xs overflow-y-auto max-h-[240px] custom-scrollbar">
                              {activePlayingClass.notes}
                            </div>
                          ) : !activePlayingClass.notesPdfUrl ? (
                            <div className="p-8 bg-white border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 italic flex-1 flex items-center justify-center">
                              No PDF notes uploaded for this class yet.
                            </div>
                          ) : null}

                          {activePlayingClass.resourceUrl && (
                            <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                              <span className="text-[11px] font-bold text-slate-500 block">Class Resource Attachment:</span>
                              <a
                                href={activePlayingClass.resourceUrl.startsWith("http") ? activePlayingClass.resourceUrl : `https://${activePlayingClass.resourceUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-black text-[#FF5500] hover:underline break-all"
                              >
                                <span>{activePlayingClass.resourceUrl}</span>
                                <ExternalLink className="w-5 h-5 shrink-0" />
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Content Section: Cohort Playlist on Right Side */
                        <div className="flex-1 flex flex-col">
                          {/* Playlist Top Header */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 mb-3">
                            <p className="text-[11px] text-slate-500 font-bold truncate min-w-0">
                              {activePlayingFolder?.name || "Cohort Track"} • {cohortClasses.length} {cohortClasses.length === 1 ? "Lesson" : "Lessons"}
                            </p>
                            <span className="px-2.5 py-1 bg-white border border-slate-200/90 rounded-full text-[11px] font-black text-slate-700 shadow-2xs shrink-0">
                              {currentClassIndex >= 0 ? currentClassIndex + 1 : 1} / {cohortClasses.length}
                            </span>
                          </div>

                          {/* Playlist Scrollable Items with larger icons */}
                          <div className="space-y-2.5 overflow-y-auto pr-1 flex-1 max-h-[460px] custom-scrollbar">
                            {cohortClasses.map((cls: CourseClass, idx: number) => {
                              const isCurrent = cls.id === activePlayingClass.id;
                              const displayDuration = isCurrent
                                ? (liveDuration || (cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready"))
                                : (detectedDurations[cls.id] || (cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready"));

                              return (
                                <div
                                  key={cls.id || idx}
                                  onClick={() => {
                                    setActivePlayingClass(cls);
                                    setLiveDuration(cls.duration && cls.duration !== "45 mins" ? cls.duration : "");
                                  }}
                                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                                    isCurrent
                                      ? "bg-white border-[#FF5500] shadow-sm ring-2 ring-[#FF5500]/20"
                                      : "bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs"
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                                      isCurrent ? "bg-[#FF5500] text-white shadow-xs" : "bg-slate-100 text-slate-600 group-hover:bg-[#FFF4ED] group-hover:text-[#FF5500]"
                                    }`}>
                                      {isCurrent ? (
                                        <span className="flex items-center justify-center gap-0.5">
                                          <span className="w-1 h-3 bg-white rounded-full animate-bounce"></span>
                                          <span className="w-1 h-2 bg-white rounded-full animate-bounce delay-75"></span>
                                          <span className="w-1 h-3.5 bg-white rounded-full animate-bounce delay-150"></span>
                                        </span>
                                      ) : (
                                        cls.order || idx + 1
                                      )}
                                    </div>

                                    <div className="min-w-0">
                                      <h4 className={`text-xs font-bold truncate leading-snug ${isCurrent ? "text-[#FF5500]" : "text-slate-800 group-hover:text-slate-900"}`}>
                                        {cls.title}
                                      </h4>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[10px] font-semibold text-slate-400">
                                          {displayDuration}
                                        </span>
                                        {cls.notesPdfUrl && (
                                          <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded">
                                            PDF Notes
                                          </span>
                                        )}
                                        {cls.notes && !cls.notesPdfUrl && (
                                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded">
                                            Notes
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="shrink-0 flex items-center gap-1.5">
                                    {completedClassIds.includes(cls.id) && !isCurrent && (
                                      <CheckCircle2 size={16} className="text-emerald-500 fill-emerald-50" />
                                    )}
                                    {isCurrent ? (
                                      <span className="px-2 py-0.5 rounded-full bg-[#FFF4ED] text-[#FF5500] text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 border border-[#FFE5D6]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500] animate-pulse"></span>
                                        Playing
                                      </span>
                                    ) : (
                                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-[#FF5500] group-hover:bg-[#FFF4ED] transition-colors">
                                        <Play className="w-5 h-5 fill-current" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Right Sidebar Footer info */}
                      <div className="pt-3.5 mt-3.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>{completedClassIds.length} Completed</span>
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">
                          {cohortClasses.length} Total Lessons
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      <CourseRatingModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        courseId={id}
        courseTitle={courseTitle}
        folderId={targetFolderId}
        mentorName={courseInstructor}
        onRatingSubmitted={(newRating) => {
          setCurrentRating(newRating);
          setTotalRatingsCount((prev) => prev + 1);
        }}
      />
    </div>
  );
}
