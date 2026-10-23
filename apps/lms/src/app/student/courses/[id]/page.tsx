"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  Bell, 
  Search, 
  Star, 
  Clock, 
  Award, 
  PlayCircle, 
  ChevronDown, 
  ChevronUp, 
  Menu, 
  Lock, 
  Unlock,
  Video,
  X,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Course, CourseClass, MentorFolder } from "@/lib/server/types";

export default function CourseDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "1";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [, setActiveTab] = useState("Curriculum");
  const [courseData, setCourseData] = useState<Course | null>(null);
  const [targetFolderId, setTargetFolderId] = useState<string>("");

  // Active playing video modal/player
  const [activePlayingClass, setActivePlayingClass] = useState<CourseClass | null>(null);

  const [userRole, setUserRole] = useState<string>("STUDENT");
  const [currentUserEmail, setCurrentUserEmail] = useState<string>("");
  const [currentUserId, setCurrentUserId] = useState<string>("");

  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // 1. Load user session & credentials
    if (typeof window !== "undefined") {
      try {
        const query = new URLSearchParams(window.location.search);
        const qFolder = query.get("folderId");
        if (qFolder) setTargetFolderId(qFolder);

        const uStr = localStorage.getItem("user");
        if (uStr) {
          const u = JSON.parse(uStr);
          if (u.role) setUserRole(u.role);
          if (u.email) setCurrentUserEmail(u.email.toLowerCase());
          if (u.id || u._id) setCurrentUserId(u.id || u._id);
          if (Array.isArray(u.enrolledCourses)) {
            setEnrolledCourseIds(u.enrolledCourses);
          }
        }
        const persisted = localStorage.getItem("geonixa_subscribed_courses");
        if (persisted) {
          const parsed = JSON.parse(persisted);
          if (Array.isArray(parsed)) {
            setEnrolledCourseIds((prev) => Array.from(new Set([...prev, ...parsed])));
          }
        }
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Fetch fresh user verification from /api/auth/me
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((me) => {
        if (me) {
          if (me.role) setUserRole(me.role);
          if (me.email) setCurrentUserEmail(me.email.toLowerCase());
          if (me.id || me._id) setCurrentUserId(me.id || me._id);
          if (Array.isArray(me.enrolledCourses)) {
            setEnrolledCourseIds((prev) => Array.from(new Set([...prev, ...me.enrolledCourses])));
          }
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
      }
    };
    fetchCourse();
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
    if (userRole === "ADMIN") return true;

    // Check direct assignment in MongoDB subfolder document
    if (currentUserEmail && Array.isArray(folder.assignedStudentEmails)) {
      if (folder.assignedStudentEmails.map((e) => e.toLowerCase()).includes(currentUserEmail)) {
        return true;
      }
    }
    if (currentUserId && Array.isArray(folder.assignedStudentIds)) {
      if (folder.assignedStudentIds.includes(currentUserId)) {
        return true;
      }
    }

    // Check enrolled identifiers in user profile
    const fId = (folder.id || "").toLowerCase();
    const fName = (folder.name || "").toLowerCase();
    const cTitle = courseTitle.toLowerCase();
    const cId = courseId.toLowerCase();

    return enrolledCourseIds.some((c) => {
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

  // Student has access to at least one portion of this course
  const hasAccess = 
    userRole === "ADMIN" || 
    enrolledCourseIds.includes(id) || 
    enrolledCourseIds.includes(courseId) ||
    enrolledCourseIds.some((c) => typeof c === "string" && c.toLowerCase().trim() === courseTitle.toLowerCase().trim()) ||
    mentorFolders.some(checkFolderAccess);

  const toggleFolder = (folderId: string) => {
    setOpenFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const totalClassesCount = mentorFolders.reduce((sum: number, f: MentorFolder) => sum + (f.classes?.length || 0), 0);

  const relatedCourses = [
    {
      id: 101,
      title: "Mastering TypeScript 5.0",
      instructor: "Alex Banks",
      duration: "15h",
      price: "₹2,499",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
      placeholder: "〈 TS 〉",
      bgColor: "#0f172a"
    },
    {
      id: 102,
      title: "React Native & Expo App Studio",
      instructor: "Sarah Drasner",
      duration: "30h",
      price: "₹2,999",
      image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80",
      placeholder: "〈 RN 〉",
      bgColor: "#0f172a"
    }
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-['Outfit',sans-serif] flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
        {/* Top Header */}
        <header className="px-4 lg:px-10 py-6 flex justify-between items-center bg-white lg:bg-[#F9FAFB] lg:sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/student/courses" className="text-xs font-bold text-[#FF5500] hover:underline flex items-center gap-1">
                <span>← My Courses</span>
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs font-bold text-slate-700">{courseTitle}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] mt-1">Course Learning Center</h1>
            <p className="text-xs text-[#64748B]">Explore mentor subfolders and enrolled classes live.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search classes, mentor folders..."
                className="pl-9 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs focus:outline-none focus:border-[#FF5500] w-64 shadow-xs"
              />
            </div>
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-10 pb-12 flex flex-col gap-6">
          {/* Top Banner with Thumbnail */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-sm min-h-[140px] flex items-center p-6 text-white">
            {courseData?.thumbnail && (
              <Image
                src={courseData.thumbnail}
                alt={courseTitle}
                fill
                className="object-cover opacity-25"
              />
            )}
            <div className="relative z-10 max-w-2xl">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#FF5500] text-white uppercase tracking-wider">
                {courseCategory}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mt-2 tracking-tight">{courseTitle}</h2>
              <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                {courseData?.description || "Structured across mentor subfolders with live Google Drive classes."}
              </p>
            </div>
            <div className="relative z-10 ml-auto hidden md:flex items-center gap-4 text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-[#FF5500]" /> {mentorFolders.length} Mentor Tracks</span>
              <span className="flex items-center gap-1.5"><Video className="w-4 h-4 text-[#FF5500]" /> {totalClassesCount} Total Classes</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-[#FF5500]" /> Certificate of Completion</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-[#E2E8F0] gap-8">
            <button
              onClick={() => setActiveTab("Curriculum")}
              className="pb-3 text-sm font-bold border-b-2 text-[#FF5500] border-[#FF5500]"
            >
              Curriculum & Mentor Subfolders
            </button>
            <button
              onClick={() => setActiveTab("Overview")}
              className="pb-3 text-sm font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Course Overview
            </button>
          </div>

          {/* Main Layout: Left Column = Subfolders; Right Column = Info & Sync */}
          <div className="flex flex-col xl:flex-row gap-8 items-start">
            <div className="flex-1 w-full flex flex-col gap-6">
              
              {/* Course Overview & Access Verification Banner */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="bg-[#f5f5f5] text-[#1f1f1f] text-xs font-semibold tracking-wide uppercase px-2 py-1 rounded">
                    {courseLevel}
                  </span>
                  <div className="flex items-center gap-1 text-xs">
                    <Star size={14} className="text-amber-500 fill-amber-500" />
                    <span className="font-semibold text-[#1b1b1b]">4.9</span>
                    <span className="text-[#575757] font-normal">({totalClassesCount} Live Classes Available)</span>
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
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5">
                    <Unlock size={16} className="text-emerald-600 shrink-0" />
                    <div className="text-xs text-emerald-800">
                      <strong>Course Enrolled:</strong> You have been granted access to watch classes in your assigned mentor subfolder batches below.
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                      <Lock size={16} className="text-amber-700 shrink-0" />
                      <span>Course Access Restricted · Admin Assignment Required</span>
                    </div>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      You have not been assigned to this course by your administrator yet. Access to video classes is locked until an administrator grants you access to a mentor subfolder batch.
                    </p>
                    <div className="pt-1">
                      <Link href="/student/courses">
                        <button className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-lg transition-colors">
                          ← Back to My Courses
                        </button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Active Class Video Player Banner (Google Drive or HTML5 Stream) */}
              {activePlayingClass && hasAccess && (
                <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Now Playing</span>
                      <span className="text-slate-400">|</span>
                      <h3 className="text-sm sm:text-base font-extrabold text-white">
                        {activePlayingClass.title}
                      </h3>
                      {(activePlayingClass.driveFileId || (activePlayingClass.videoUrl && activePlayingClass.videoUrl.includes("drive.google.com"))) && (
                        <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-[10px] font-bold rounded border border-blue-400/40">
                          📁 Google Drive Synced
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setActivePlayingClass(null)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Video Player Embed */}
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black max-h-[460px]">
                    {activePlayingClass.driveFileId || (activePlayingClass.videoUrl && activePlayingClass.videoUrl.includes("drive.google.com")) ? (
                      <iframe
                        src={activePlayingClass.videoUrl?.includes("/preview") ? activePlayingClass.videoUrl : `https://drive.google.com/file/d/${activePlayingClass.driveFileId}/preview`}
                        className="w-full h-full border-0"
                        allow="autoplay"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        src={activePlayingClass.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
                        controls
                        className="w-full h-full object-contain"
                        autoPlay
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Subfolders Curriculum Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">Course Curriculum: Mentor Subfolders</h3>
                  <p className="text-xs text-[#64748B]">Each subfolder is an independent mentor/month cohort batch with video classes.</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg text-slate-700">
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
                          className="w-full px-5 py-4 flex items-center justify-between text-left bg-[#F8FAFC] hover:bg-slate-100 transition-colors border-b border-[#E2E8F0]"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center font-bold text-xs shrink-0">
                              📂
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-extrabold text-[#0F172A]">
                                  {folder.name}
                                </span>
                                {isFolderUnlocked ? (
                                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-md flex items-center gap-1">
                                    <Unlock size={10} />
                                    <span>Access Granted</span>
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold rounded-md flex items-center gap-1">
                                    <Lock size={10} />
                                    <span>Locked · Cohort Restricted</span>
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-[#64748B]">
                                  Mentor: <strong className="text-slate-800">{folder.mentorName || "Assigned Mentor"}</strong>
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs font-bold text-[#FF5500]">{classes.length} Classes</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-slate-400 hover:text-slate-700">
                            {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                          </div>
                        </button>
                        
                        {/* Subfolder Classes */}
                        {isOpen && (
                          <div className="px-5 py-2 divide-y divide-gray-100 bg-white">
                            {classes.length === 0 ? (
                              <p className="py-4 text-xs text-slate-400 italic">No classes in this subfolder yet.</p>
                            ) : (
                              classes.map((cls: CourseClass, idx: number) => {
                                const isPlaying = activePlayingClass?.id === cls.id;
                                const hasDrive = cls.driveFileId || cls.driveUrl || (cls.videoUrl && cls.videoUrl.includes("drive.google.com"));

                                return (
                                  <div 
                                    key={cls.id || idx}
                                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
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

                                      <div>
                                        <div className="flex items-center gap-2">
                                          <h4 
                                            onClick={() => {
                                              if (isFolderUnlocked) {
                                                setActivePlayingClass(cls);
                                              } else {
                                                alert(`Access Restricted: You are not assigned to the "${folder.name}" batch. Only enrolled students can watch classes in this batch.`);
                                              }
                                            }}
                                            className={`text-xs sm:text-sm font-bold ${
                                              isFolderUnlocked 
                                                ? "text-[#0F172A] hover:text-[#FF5500] cursor-pointer" 
                                                : "text-slate-400 cursor-not-allowed"
                                            }`}
                                          >
                                            {cls.title}
                                          </h4>
                                          {hasDrive ? (
                                            <span className="px-2 py-0.2 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-200">
                                              📁 Google Drive
                                            </span>
                                          ) : (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                                              {cls.status || "Ready"}
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-[#64748B] mt-0.5">
                                          <span>⏱ {cls.duration || "45 mins"}</span> · 
                                          <span className="ml-1 text-slate-500">{cls.description}</span>
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-auto">
                                      {isFolderUnlocked ? (
                                        <button
                                          onClick={() => setActivePlayingClass(cls)}
                                          className="px-3 py-1 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] text-xs font-bold rounded-lg border border-[#FFCCB3] flex items-center gap-1 transition-colors"
                                        >
                                          <PlayCircle size={13} />
                                          <span>Watch Class</span>
                                        </button>
                                      ) : (
                                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold rounded-md flex items-center gap-1">
                                          <Lock size={12} />
                                          <span>Locked</span>
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
            {/* Right Column: Related Tracks & Live Sync notice */}
            <div className="w-full xl:w-[360px] shrink-0">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-6 sticky top-28 shadow-sm">
                <div>
                  <h3 className="text-base font-bold text-[#1b1b1b] leading-[1.2]">Related Career Tracks</h3>
                  <p className="text-xs text-[#64748B] mt-1">Recommended for students in this specialization.</p>
                </div>
                
                <div className="flex flex-col gap-4">
                  {relatedCourses.map((course) => (
                    <div key={course.id} className="flex gap-3.5 group cursor-pointer p-2 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="w-[85px] h-[65px] rounded-lg overflow-hidden shrink-0 relative bg-gray-100">
                        {course.image ? (
                          <Image src={course.image} alt={course.title} fill className="object-cover group-hover:scale-105 transition-transform" />
                        ) : (
                          <div 
                            className="absolute inset-0 flex items-center justify-center font-bold text-white/50"
                            style={{ backgroundColor: course.bgColor }}
                          >
                            {course.placeholder}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-0.5 justify-center">
                        <h4 className="text-xs font-bold text-[#1b1b1b] group-hover:text-[#FF5500] transition-colors line-clamp-2">
                          {course.title}
                        </h4>
                        <div className="flex items-center text-[11px] text-[#575757] gap-1">
                          <span>{course.instructor}</span>
                          <span>•</span>
                          <span>{course.duration}</span>
                        </div>
                        <div className="text-xs font-extrabold text-[#FF5500] mt-0.5">{course.price}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs mb-1">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span>Real-time Live Sync</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    Whenever an administrator or mentor adds a class or Google Drive video link in Course Governance, it instantly reflects here for students with access.
                  </p>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </main>

      {/* SECURE STUDENT CINEMA VIDEO PLAYER MODAL */}
      {activePlayingClass && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-5 shadow-2xl space-y-3.5 text-white">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <h4 className="text-sm font-extrabold text-white">{activePlayingClass.title}</h4>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {activePlayingClass.description || "Course lecture video and practical resources."}
                </p>
              </div>
              <button 
                onClick={() => setActivePlayingClass(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close Player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Box with Click-Blocker for Pop-Out Icon */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black max-h-[500px] border border-slate-800">
              {/* Invisible blocker over Google Drive top-right pop-out/share button */}
              <div 
                className="absolute top-0 right-0 w-24 h-16 z-30 bg-transparent cursor-default select-none pointer-events-auto"
                title=""
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              />

              {/* Clean top header banner hiding Google Drive native icons */}
              <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/90 via-black/40 to-transparent pointer-events-none z-20 flex items-center justify-between px-3">
                <span className="text-[10px] font-bold text-slate-300 drop-shadow-sm flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]"></span>
                  GEONIXA SECURE STREAM
                </span>
              </div>

              {activePlayingClass.driveFileId || (activePlayingClass.videoUrl && activePlayingClass.videoUrl.includes("drive.google.com")) ? (
                <iframe
                  src={
                    activePlayingClass.videoUrl?.includes("/preview") 
                      ? activePlayingClass.videoUrl 
                      : `https://drive.google.com/file/d/${activePlayingClass.driveFileId || (activePlayingClass.videoUrl || '').match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1] || ''}/preview`
                  }
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              ) : activePlayingClass.videoUrl?.includes("youtube") || activePlayingClass.videoUrl?.includes("youtu.be") ? (
                <iframe
                  src={activePlayingClass.videoUrl}
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video
                  src={activePlayingClass.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            {/* Player Footer Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-2">
                <span>Duration: <strong className="text-orange-400 font-bold">{activePlayingClass.duration || "45 mins"}</strong></span>
                <span>•</span>
                <span>Mentor: <strong className="text-white">{courseInstructor}</strong></span>
              </span>
              <span className="px-2.5 py-1 bg-emerald-900/60 text-emerald-400 border border-emerald-500/30 rounded-md text-[11px] font-bold flex items-center gap-1 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Streaming Active
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
