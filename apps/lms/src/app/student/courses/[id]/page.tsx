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
  CheckCircle2
} from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Course, CourseClass, MentorFolder } from "@/lib/server/types";

export default function CourseDetailPage() {
  const params = useParams();
  const id = (params?.id as string) || "1";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [, setActiveTab] = useState("Curriculum");
  const [courseData, setCourseData] = useState<Course | null>(null);

  // Active playing video modal/player
  const [activePlayingClass, setActivePlayingClass] = useState<CourseClass | null>(null);

  const [userRole] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const u = localStorage.getItem("user");
        if (u) {
          const parsed = JSON.parse(u);
          if (parsed.role) return parsed.role;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return "STUDENT";
  });

  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        let subs: string[] = [];
        const u = localStorage.getItem("user");
        if (u) {
          const parsed = JSON.parse(u);
          if (parsed.enrolledCourses && Array.isArray(parsed.enrolledCourses)) {
            subs = [...parsed.enrolledCourses];
          }
        }
        const persisted = localStorage.getItem("geonixa_subscribed_courses");
        if (persisted) {
          const parsedSubs = JSON.parse(persisted);
          if (Array.isArray(parsedSubs)) {
            subs = Array.from(new Set([...subs, ...parsedSubs]));
          }
        }
        return subs;
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const [requestSent, setRequestSent] = useState(false);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${encodeURIComponent(id)}`);
        if (res.ok) {
          const data = await res.json();
          setCourseData(data);
          // Auto open all mentor folders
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

  const courseTitle = courseData?.title || courseData?.name || "Web Development Masterclass";
  const courseCategory = courseData?.category || "Software Development";
  const courseLevel = courseData?.level || "Intermediate";
  const courseInstructor = courseData?.instructor || "Priya Sharma & Dr. Sarah Jenkins";
  const courseId = courseData?.id || courseData?._id?.toString() || id;

  // Student has access if they are admin or if enrolledCourseIds matches course id, title, or if student has access
  const hasAccess = 
    userRole === "ADMIN" || 
    enrolledCourseIds.includes(id) || 
    enrolledCourseIds.includes(courseId) ||
    enrolledCourseIds.some(c => typeof c === "string" && (
      c.toLowerCase() === courseTitle.toLowerCase() ||
      courseTitle.toLowerCase().includes(c.toLowerCase()) ||
      c.toLowerCase().includes("web dev")
    ));

  const toggleFolder = (folderId: string) => {
    setOpenFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const handleSubscribeAndUnlock = () => {
    const updated = Array.from(new Set([...enrolledCourseIds, id, courseId, courseTitle]));
    setEnrolledCourseIds(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("geonixa_subscribed_courses", JSON.stringify(updated));
      try {
        const u = localStorage.getItem("user");
        if (u) {
          const parsed = JSON.parse(u);
          parsed.enrolledCourses = updated;
          localStorage.setItem("user", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error(e);
      }
    }
    fetch(`/api/courses/${encodeURIComponent(courseId)}/enroll`, { method: "POST" }).catch(() => {});
    alert(`Subscribed! Classes for "${courseTitle}" are now unlocked.`);
    const firstClass = mentorFolders[0]?.classes?.[0];
    if (firstClass) setActivePlayingClass(firstClass);
  };

  // Fallback mentor folders if DB returns empty
  const mentorFolders: MentorFolder[] = (courseData?.mentorFolders && courseData.mentorFolders.length > 0)
    ? courseData.mentorFolders
    : [
        {
          id: "mf-1",
          name: "mentor-1 web development",
          mentorName: "Priya Sharma",
          classes: [
            {
              id: "c-1",
              title: "Class - 1: Introduction to Web Development & Modern Tooling",
              duration: "45 mins",
              description: "Core concepts of modern web stack, DOM, browser rendering engine, and VS Code ecosystem.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              status: "Completed"
            },
            {
              id: "c-2",
              title: "Class - 2: Semantic HTML5, CSS Grid & Flexbox Deep Dive",
              duration: "60 mins",
              description: "Building responsive accessible components using CSS modern layout specifications.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
              status: "Completed"
            },
            {
              id: "c-3",
              title: "Class - 3: JavaScript ES6+, Async/Await & Event Loop",
              duration: "55 mins",
              description: "Mastering execution context, closures, promises, microtasks and network fetch calls.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
              status: "Upcoming"
            }
          ]
        },
        {
          id: "mf-2",
          name: "mentor-2 web development",
          mentorName: "Dr. Sarah Jenkins",
          classes: [
            {
              id: "c-4",
              title: "Class - 1: React 19 State, Hooks & Component Architecture",
              duration: "50 mins",
              description: "Component lifecycles, custom hooks, and practical patterns for scalable frontends.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
              status: "Completed"
            },
            {
              id: "c-5",
              title: "Class - 2: Next.js 15 Server Components & Server Actions",
              duration: "65 mins",
              description: "Zero-bundle-size server components, hydration boundaries, and database mutations.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
              status: "Completed"
            },
            {
              id: "c-6",
              title: "Class - 3: Full-Stack APIs & MongoDB Atlas Production Integration",
              duration: "75 mins",
              description: "Designing REST & RPC endpoints, authentication, connection pooling, and error boundaries.",
              videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
              status: "Upcoming"
            }
          ]
        }
      ];

  const totalClassesCount = mentorFolders.reduce((sum: number, f: MentorFolder) => sum + (f.classes?.length || 0), 0);

  const relatedCourses = [
    {
      id: 101,
      title: "Mastering TypeScript 5.0",
      instructor: "Alex Banks",
      duration: "15h",
      price: "₹2,499",
      image: "/images/course_machine_learning.png",
      placeholder: "〈 TS 〉",
      bgColor: "#0f172a"
    },
    {
      id: 102,
      title: "React Native & Expo App Studio",
      instructor: "Sarah Drasner",
      duration: "30h",
      price: "₹2,999",
      image: "/images/course_ui_ux.png",
      placeholder: "RN",
      bgColor: "#f0f9ff"
    }
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-['Outfit',sans-serif] flex overflow-x-hidden w-full max-w-full">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full min-w-0">
        {/* Header */}
        <header className="px-4 lg:px-10 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white lg:bg-[#F9FAFB] lg:sticky top-0 z-10 border-b border-gray-200 lg:border-none">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl lg:text-[28px] font-bold text-[#1b1b1b] leading-[1.2]">Course Learning Center</h1>
              <p className="text-xs text-[#64748B] mt-0.5">Explore mentor subfolders and enrolled classes live.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="bg-white border border-[#e9e9e9] rounded-lg px-4 py-2.5 flex items-center gap-2.5 flex-1 sm:w-[320px]">
              <Search size={18} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Search classes, mentor folders..." 
                className="flex-1 text-[14px] leading-[1.45] text-[#575757] bg-transparent outline-none"
              />
            </div>
            <button className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors shrink-0">
              <Bell size={20} />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-10 pb-10 flex flex-col gap-8 max-w-[1400px] w-full">
          
          {/* Hero Banner */}
          <div className="bg-white border border-[#e9e9e9] rounded-2xl overflow-hidden flex flex-col lg:flex-row shadow-sm">
            {/* Image Side */}
            <div className="w-full lg:w-1/2 min-h-[260px] lg:min-h-[360px] relative shrink-0 bg-slate-900">
              <Image 
                src="/images/digital_helix.jpg" 
                alt="Course hero" 
                fill 
                priority
                className="object-cover opacity-90" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div>
                  <span className="px-2.5 py-1 bg-[#FF5500] text-white text-xs font-bold rounded-md uppercase tracking-wider">
                    {courseCategory}
                  </span>
                  <h3 className="text-white text-xl font-extrabold mt-2 drop-shadow">
                    {courseTitle}
                  </h3>
                </div>
              </div>
            </div>
            
            {/* Content Side */}
            <div className="p-6 lg:p-8 flex flex-col justify-center flex-1">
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
              
              <h2 className="text-2xl font-bold text-[#1b1b1b] leading-[1.2] mb-3">
                {courseTitle}
              </h2>
              
              <p className="text-sm text-[#575757] leading-relaxed mb-4">
                {courseData?.description || "Master industry grade skills structured across mentor subfolders with live interactive classes and practical production code."}
              </p>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold text-xs flex items-center justify-center border border-[#FFCCB3]">
                  {courseInstructor.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1b1b1b]">{courseInstructor}</p>
                  <p className="text-[11px] text-[#64748B]">Assigned Mentors · {mentorFolders.length} Subfolders</p>
                </div>
              </div>
              
              {/* Access Control Box */}
              <div className="flex flex-col gap-3 mb-4">
                {hasAccess ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <Unlock size={14} className="text-emerald-600" />
                      Course Subscribed & Unlocked
                    </span>
                    <button
                      onClick={() => {
                        const firstClass = mentorFolders[0]?.classes?.[0];
                        if (firstClass) setActivePlayingClass(firstClass);
                      }}
                      className="bg-[#FF5500] text-white text-xs font-bold px-6 py-2.5 rounded-xl hover:bg-[#E04604] transition-colors shadow-sm flex items-center gap-2"
                    >
                      <PlayCircle size={16} />
                      <span>Start Watching Classes &rarr;</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <Lock size={14} className="text-amber-600" />
                      Course Classes Locked — Subscription Required
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button 
                        onClick={handleSubscribeAndUnlock}
                        className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-colors shadow-sm flex items-center gap-2"
                      >
                        <Lock size={14} className="text-amber-400" />
                        <span>Subscribe & Unlock All Classes</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-6 text-xs text-[#1b1b1b] font-semibold border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <Clock size={15} className="text-[#FF5500]" />
                  <span>{mentorFolders.length} Mentor Tracks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Video size={15} className="text-[#FF5500]" />
                  <span>{totalClassesCount} Total Classes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award size={15} className="text-[#FF5500]" />
                  <span>Certificate of Completion</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Class Video Player Banner (Google Drive or HTML5 Stream) */}
          {activePlayingClass && (
            <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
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

              {/* Video Player: Supports Google Drive preview iframe embed or native HTML5 video */}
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
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-300">
                <p>
                  <span>Duration: {activePlayingClass.duration || "45 mins"}</span> · 
                  <span className="ml-1 text-slate-400">{activePlayingClass.description}</span>
                </p>
                <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-md font-bold self-start sm:self-auto">
                  ✓ Active Class Stream
                </span>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-8 border-b border-gray-200">
            {["Curriculum & Mentor Subfolders", "Course Overview", "Assessments"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="pb-3 text-sm font-semibold border-b-2 border-[#FF5500] text-[#1b1b1b] font-bold"
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="flex flex-col xl:flex-row gap-8">
            
            {/* Left Column: Mentor Folders & Classes */}
            <div className="flex-1 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-[#1b1b1b] leading-[1.2]">
                    Course Curriculum: Mentor Subfolders &amp; Classes
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    Select any class below to watch. Video lessons stream directly from Google Drive.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#FF5500] bg-[#FFF4ED] px-2.5 py-1 rounded-lg border border-[#FFCCB3]/60">
                  {totalClassesCount} Classes
                </span>
              </div>
              
              {/* Expandable Mentor Subfolders List */}
              <div className="flex flex-col gap-4">
                {mentorFolders.map((folder: MentorFolder) => {
                  const isOpen = openFolders[folder.id] ?? true;
                  const classes = folder.classes || [];

                  return (
                    <div key={folder.id} className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-sm">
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
                            <span className="text-sm font-extrabold text-[#0F172A]">
                              {folder.name}
                            </span>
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
                                    {hasAccess ? (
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
                                          onClick={() => hasAccess && setActivePlayingClass(cls)}
                                          className={`text-xs sm:text-sm font-bold ${
                                            hasAccess 
                                              ? "text-[#0F172A] hover:text-[#FF5500] cursor-pointer" 
                                              : "text-slate-500"
                                          }`}
                                        >
                                          {cls.title}
                                        </h4>
                                        {hasDrive ? (
                                          <span className="px-2 py-0.2 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-200">
                                            📁 Google Drive
                                          </span>
                                        ) : (
                                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                            cls.status === "Completed" 
                                              ? "bg-emerald-50 text-emerald-700" 
                                              : "bg-blue-50 text-blue-700"
                                          }`}>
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
                                    {hasAccess ? (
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
                })}
              </div>
            </div>
            
            {/* Right Column: Related Courses */}
            <div className="w-full xl:w-[360px] shrink-0">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col gap-6 sticky top-28 shadow-sm">
                <div>
                  <h3 className="text-base font-bold text-[#1b1b1b] leading-[1.2]">Related Career Tracks</h3>
                  <p className="text-xs text-[#64748B] mt-1">Recommended for students in this specialization.</p>
                </div>
                
                <div className="flex flex-col gap-4">
                  {relatedCourses.map(course => (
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
    </div>
  );
}
