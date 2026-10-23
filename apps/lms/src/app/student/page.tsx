"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Bell, Search, BookOpen, Clock, Award, Flame, ChevronRight, Menu, RefreshCw } from "lucide-react";
import Image from "next/image";

interface EnrolledCourse {
  id: string;
  title: string;
  lesson: string;
  progress: number;
  image: string;
}

interface UpcomingSession {
  id: string;
  title: string;
  instructor: string;
  time: string;
  status: string;
}

interface StudentDashboardData {
  status: string;
  studentName: string;
  stats: {
    enrolledCourses: string;
    learningHours: string;
    verifiedCertificates: string;
    studyStreak: string;
  };
  enrolledCourses: EnrolledCourse[];
  upcomingSessions: UpcomingSession[];
  recommendation?: string;
}

export default function StudentDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StudentDashboardData | null>(null);

  const loadData = () => {
    fetch("/api/student/dashboard")
      .then((res) => res.json())
      .then((json) => {
        if (json && !json.error) {
          setData(json);
        }
      })
      .catch((err) => {
        console.warn("Student dashboard fetch fallback:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = [
    { 
      icon: BookOpen, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Enrolled Courses", 
      value: data?.stats?.enrolledCourses || "12 Courses" 
    },
    { 
      icon: Clock, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Learning Hours", 
      value: data?.stats?.learningHours || "168 Hours" 
    },
    { 
      icon: Award, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Verified Certificates", 
      value: data?.stats?.verifiedCertificates || "5 Earned" 
    },
    { 
      icon: Flame, 
      iconColor: "text-orange-500", 
      iconBg: "bg-orange-50", 
      label: "Study Streak", 
      value: data?.stats?.studyStreak || "23 Days" 
    },
  ];

  const coursesList = data?.enrolledCourses && data.enrolledCourses.length > 0 ? data.enrolledCourses : [
    { id: "c1", title: "Machine Learning Foundation Model Strategy", lesson: "Fine tuning techniques and LoRA weights", progress: 72, image: "/images/course_machine_learning.png" },
    { id: "c2", title: "UI/UX Advanced Typography & Hierarchies", lesson: "Vertical grid setups and baseline scales", progress: 48, image: "/images/course_ui_ux.png" },
  ];

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
        {/* Top Header */}
        <header className="px-4 lg:px-8 py-4 lg:py-6 flex justify-between items-center bg-[#F9FAFB] sticky top-0 z-10 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                  Good morning, {data?.studentName || "Alex"}!
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                  🟢 Dynamic Live Sync
                </span>
              </div>
              <p className="text-xs lg:text-sm text-gray-500 mt-1 hidden sm:block">
                {data?.recommendation || "You are on track with your study modules this week."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setLoading(true); loadData(); }}
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 transition-colors flex items-center gap-1.5"
            >
              <RefreshCw size={14} className={`text-[#FF5500] ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Search size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col xl:flex-row gap-6 lg:gap-8">
          {/* Main Left Content */}
          <div className="flex-1 flex flex-col gap-6 lg:gap-8 w-full overflow-hidden">
            {/* 4 Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                    <div className={`w-10 h-10 ${stat.iconBg} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon size={20} className={stat.iconColor} />
                    </div>
                    <p className="text-[11px] font-bold text-gray-400 mb-1">{stat.label}</p>
                    <p className="text-xl font-extrabold text-gray-900">{stat.value}</p>
                  </div>
                );
              })}
            </div>

            {/* Continue Learning */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">Continue Learning</h2>
                <span className="text-xs text-[#64748B] font-medium">MongoDB Enrolled Courses</span>
              </div>
              <div className="flex flex-col gap-4">
                {coursesList.map((course, i) => (
                  <div key={course.id || i} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5">
                    <div className="w-[100px] h-[100px] rounded-xl bg-gray-100 overflow-hidden relative shrink-0">
                      <Image src={course.image || (i === 0 ? "/images/course_machine_learning.png" : "/images/course_ui_ux.png")} alt="Course" fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <h3 className="font-bold text-gray-900">{course.title}</h3>
                        <span className="text-sm font-bold text-gray-700">{course.progress}% Complete</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full mb-3">
                        <div className="bg-[#FF5A26] h-full rounded-full" style={{ width: `${course.progress}%` }} />
                      </div>
                      <p className="text-sm text-gray-500 mb-4">Next Lesson: {course.lesson}</p>
                      <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors">
                        Resume Module
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Schedule */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Today&apos;s Schedule & Live Labs</h2>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-6">
                {(data?.upcomingSessions && data.upcomingSessions.length > 0 ? data.upcomingSessions : [
                  { time: "10:00 AM", title: "Live Lab: LLM Evaluation Techniques", desc: "Instructor: Prof. Angela Voight (Zoom link active)", active: true },
                  { time: "02:30 PM", title: "Office Hours: UI Design Audits", desc: "Bring your current portfolio or roadmap projects", active: false },
                ]).map((ev: any, i: number) => (
                  <div key={ev.id || i} className="flex items-start gap-6">
                    <p className="text-sm font-bold text-gray-500 w-16">{ev.time}</p>
                    <div className={`w-1 h-10 rounded-full ${ev.active || i === 0 ? "bg-[#FF5A26]" : "bg-gray-200"}`} />
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{ev.title}</h4>
                      <p className="text-sm text-gray-500">{ev.desc || `Instructor: ${ev.instructor || "Lead Mentor"}`}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar Widgets */}
          <div className="w-full xl:w-[320px] flex flex-col gap-6 shrink-0">
            {/* Calendar */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-900">May 2026</h3>
                <div className="flex gap-2">
                  <button className="text-gray-400 hover:text-gray-600">&lt;</button>
                  <button className="text-gray-400 hover:text-gray-600">&gt;</button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-gray-400 mb-2">
                <div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-sm font-medium text-gray-700">
                <div className="p-1">12</div>
                <div className="p-1">13</div>
                <div className="p-1 bg-[#FF5A26] text-white rounded-full">14</div>
                <div className="p-1">15</div>
                <div className="p-1">16</div>
                <div className="p-1">17</div>
                <div className="p-1">18</div>
              </div>
            </div>

            {/* Monthly Reports */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-1">Monthly Reports</h3>
              <p className="text-xs text-gray-500 mb-4">Select a course to view its mentor-published monthly report.</p>
              <div className="flex flex-col gap-2">
                {[
                  { title: "Ultimate TypeScript 5 Bootcamp", sub: "May 2026 · Dr. Sarah Jenkins", active: true },
                  { title: "Responsive UI Architectures", sub: "May 2026 · Mentor Team", active: false },
                  { title: "Rust Programming for Web Devs", sub: "Report published · Verified", active: false },
                ].map((rep, i) => (
                  <div key={i} className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer ${rep.active ? "border-[#FF5A26]/30 bg-[#FF5A26]/5" : "border-gray-100 hover:border-gray-200"}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${rep.active ? "bg-[#FF5A26]" : "bg-gray-300"}`} />
                      <div>
                        <p className="text-[13px] font-bold text-gray-900">{rep.title}</p>
                        <p className="text-[11px] text-gray-500">{rep.sub}</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
