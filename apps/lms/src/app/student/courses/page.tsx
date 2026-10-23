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
  UserCheck
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MentorFolder } from "@/lib/server/types";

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

const DEFAULT_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80"
];

export default function MyCoursesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [courses, setCourses] = useState<EnrolledCourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    let isMounted = true;

    async function loadStudentCourses() {
      try {
        setLoading(true);

        // 1. Identify enrolled identifiers from current session
        let subscribedIds: string[] = [];
        let userEmail = "";
        let userId = "";

        if (typeof window !== "undefined") {
          try {
            const storedUser = localStorage.getItem("user");
            if (storedUser) {
              const u = JSON.parse(storedUser);
              userEmail = (u.email || "").toLowerCase();
              userId = u.id || u._id || "";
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
          } catch (e) {
            console.error("Error reading localStorage:", e);
          }
        }

        // Try getting fresh user profile from API
        try {
          const meRes = await fetch("/api/auth/me");
          if (meRes.ok) {
            const me = await meRes.json();
            if (me && me.email) userEmail = me.email.toLowerCase();
            if (me && (me.id || me._id)) userId = me.id || me._id;
            if (Array.isArray(me.enrolledCourses)) {
              subscribedIds = Array.from(new Set([...subscribedIds, ...me.enrolledCourses]));
            }
          }
        } catch {
          // fallback to localStorage
        }

        // Normalize subscribed strings for case-insensitive and format-agnostic matching
        const normalizedSubscribed = subscribedIds.map((s) => (typeof s === "string" ? s.trim().toLowerCase() : ""));

        // 2. Fetch all live courses from backend
        const res = await fetch("/api/courses");
        if (!res.ok) throw new Error("Failed to fetch courses");
        const catalog: RawCourseCatalogItem[] = await res.json();

        if (!Array.isArray(catalog) || catalog.length === 0) {
          if (isMounted) {
            setCourses([]);
            setLoading(false);
          }
          return;
        }

        // 3. Transform Sub-folders into student courses
        // "in courses we added the sub folders that sub folders should be the course for the students"
        const studentCourseCards: EnrolledCourseItem[] = [];

        catalog.forEach((courseDoc, cIdx) => {
          const cId = courseDoc.id || (typeof courseDoc._id === "string" ? courseDoc._id : courseDoc._id?.toString()) || `c-${cIdx}`;
          const cTitle = courseDoc.title || courseDoc.name || "Masterclass";
          const cCategory = courseDoc.category || "Software Development";
          const cThumbnail = courseDoc.thumbnail || DEFAULT_FALLBACK_IMAGES[cIdx % DEFAULT_FALLBACK_IMAGES.length];
          const cInstructor = courseDoc.assignedMentorName || courseDoc.instructor || "Assigned Mentor";

          const folders = Array.isArray(courseDoc.mentorFolders) && courseDoc.mentorFolders.length > 0 
            ? courseDoc.mentorFolders 
            : [];

          if (folders.length > 0) {
            folders.forEach((folder) => {
              const fName = folder.name || "Batch";
              const fId = folder.id || `f-${fName}`;
              const fMentor = folder.mentorName || cInstructor;
              const fClassesCount = folder.classes?.length || 0;

              // Check if student has access to this subfolder course
              const isAssignedByEmail = userEmail && Array.isArray(folder.assignedStudentEmails) && 
                folder.assignedStudentEmails.map((e) => e.toLowerCase()).includes(userEmail);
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

              // ONLY include if student has been assigned or given access
              if (isAssignedByEmail || isAssignedById || hasEnrolledSub) {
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
                  progress: 0,
                  thumbnail: cThumbnail,
                });
              }
            });
          } else {
            // Main course without subfolders
            const hasMainAccess = normalizedSubscribed.some((sub) => {
              if (!sub) return false;
              return sub === cId.toLowerCase() || sub === cTitle.toLowerCase();
            });

            if (hasMainAccess) {
              studentCourseCards.push({
                id: cId,
                courseId: cId,
                title: cTitle,
                parentCourseTitle: cTitle,
                category: cCategory,
                badge: cCategory.toUpperCase(),
                instructor: cInstructor,
                classesCount: 0,
                progress: 0,
                thumbnail: cThumbnail,
              });
            }
          }
        });

        if (isMounted) {
          setCourses(studentCourseCards);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error loading student courses:", err);
        if (isMounted) {
          setCourses([]);
          setLoading(false);
        }
      }
    }

    loadStudentCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.parentCourseTitle.toLowerCase().includes(searchQuery.toLowerCase())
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
                  My Courses & Batches
                </h1>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Mentor-wise and month-wise subfolder courses assigned to your student profile.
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
              <p className="text-xs font-semibold text-[#64748B] mb-1">Enrolled Batches</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">{courses.length} Courses</p>
              <p className="text-[11px] font-bold text-[#FF5500]">Assigned mentor cohorts</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Learning Hours</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">{courses.length > 0 ? "48 Hours" : "0 Hours"}</p>
              <p className="text-[11px] font-bold text-[#FF5500]">Time invested in growth</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Verified Certificates</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">{courses.length > 0 ? "1 In Progress" : "0 Earned"}</p>
              <p className="text-[11px] font-bold text-emerald-600">Issued upon completion</p>
            </div>
            <div className="bg-white border border-[#E2E8F0] p-5 rounded-2xl flex flex-col shadow-xs">
              <p className="text-xs font-semibold text-[#64748B] mb-1">Study Status</p>
              <p className="text-2xl font-extrabold text-[#0F172A] leading-tight mb-1">{courses.length > 0 ? "Active" : "Pending"}</p>
              <p className="text-[11px] font-bold text-amber-600">Access verified</p>
            </div>
          </div>

          {/* Search & Filter */}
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
            </div>

            <div className="w-full sm:w-72 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search your assigned courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#CBD5E1] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:ring-2 focus:ring-[#FF5500]"
              />
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#FF5500] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">Checking course access permissions...</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            /* ZERO STATE / LOCKED: When student has not been given access */
            <div className="py-16 px-6 text-center bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-4 max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-[#0F172A]">No Assigned Course Batches Found</h3>
              <p className="text-xs text-[#64748B] max-w-md mx-auto leading-relaxed">
                You have not been granted access to any mentor course batches yet. Your administrator must assign you to a course subfolder batch before you can access classes.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link href="/courses">
                  <button className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>Browse Course Catalog</span>
                  </button>
                </Link>
              </div>
            </div>
          ) : (
            /* Course Grid - Renders Subfolders as Student Courses */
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
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Subfolder & Track Indicator */}
                      <div className="flex items-center gap-2 text-[11px] text-[#FF5500] font-bold mb-1.5">
                        <Folder className="w-3.5 h-3.5" />
                        <span>{course.parentCourseTitle}</span>
                      </div>

                      {/* Course Title (Subfolder Batch) */}
                      <h3 className="font-extrabold text-base text-[#0F172A] tracking-wide uppercase line-clamp-1">
                        {course.folderName ? course.folderName : course.title}
                      </h3>

                      {/* Mentor & Classes metadata */}
                      <div className="mt-2 text-xs text-[#64748B] flex items-center justify-between">
                        <span>Mentor: <strong className="text-slate-800">{course.instructor}</strong></span>
                        <span className="font-bold text-[#FF5500]">{course.classesCount} Classes</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="mt-5 pt-3 border-t border-[#F1F5F9]">
                      <Link href={`/student/courses/${course.id}`} className="block w-full">
                        <button className="w-full py-2.5 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2">
                          <PlayCircle className="w-4 h-4" />
                          <span>Open Course & Watch Classes</span>
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
