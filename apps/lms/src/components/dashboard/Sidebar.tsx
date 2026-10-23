"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, BookOpen, Search, Video, FileText, FileCheck, Award, 
  UserCheck, FileBarChart, FolderOpen, Layers, 
  MessageSquare, HelpCircle, Settings, Users, BookMarked, UploadCloud
} from "lucide-react";
import Image from "next/image";

interface SidebarProps {
  role: "student" | "mentor" | "admin";
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export default function Sidebar({ role, isOpen = false, setIsOpen }: SidebarProps) {
  const pathname = usePathname();

  const getNavItems = () => {
    switch(role) {
      case "student":
        return [
          { title: "LEARNING", items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/student" },
            { icon: BookOpen, label: "My Courses", href: "/student/courses" },
            { icon: Search, label: "Browse", href: "/student/courses/explore" },
            { icon: Video, label: "Live Classes", href: "/student/live-classes" },
            { icon: FileText, label: "Exams", href: "/student/exams" },
            { icon: FileCheck, label: "Assignments", href: "/student/assignments" },
            { icon: Award, label: "Certificates", href: "/student/certificates" },
          ]},
          { title: "COURSE WORKSPACE", items: [
            { icon: UserCheck, label: "Attendance", href: "/student/attendance" },
            { icon: FileBarChart, label: "Monthly Reports", href: "/student/monthly-reports" },
            { icon: FolderOpen, label: "Projects", href: "/student/projects" },
            { icon: Layers, label: "Resources", href: "/student/resources" },
          ]},
        ];
      case "mentor":
        return [
          { title: "TEACHING", items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/mentor" },
            { icon: BookOpen, label: "My Courses", href: "/mentor/courses" },
            { icon: UploadCloud, label: "Course Content", href: "/mentor/course-content" },
            { icon: Users, label: "Students", href: "/mentor/students" },
            { icon: Video, label: "Live Classes", href: "/mentor/live-classes" },
            { icon: FileCheck, label: "Assignments", href: "/mentor/assignments" },
          ]},
          { title: "COURSE OPERATIONS", items: [
            { icon: UserCheck, label: "Attendance", href: "/mentor/attendance" },
            { icon: FileText, label: "Monthly Reports", href: "/mentor/monthly-reports" },
            { icon: HelpCircle, label: "Student Issues", href: "/mentor/student-issues" },
            { icon: FileBarChart, label: "Exams", href: "/mentor/exams" },
            { icon: FolderOpen, label: "Projects", href: "/mentor/projects" },
            { icon: Layers, label: "Resources", href: "/mentor/resources" },
          ]},
          { title: "INSIGHTS & FINANCE", items: [
            { icon: FileBarChart, label: "Analytics", href: "/mentor/analytics" },
            { icon: Award, label: "Earnings", href: "/mentor/earnings" },
            { icon: Award, label: "Profile & ID Card", href: "/mentor/profile" },
            { icon: Settings, label: "Settings", href: "/mentor/settings" },
          ]},
        ];
      case "admin":
        return [
          { title: "ADMINISTRATION", items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
            { icon: Users, label: "User Management", href: "#" },
            { icon: BookMarked, label: "Course Catalog", href: "#" },
            { icon: FileBarChart, label: "Platform Analytics", href: "#" },
          ]},
          { title: "SYSTEM", items: [
            { icon: Settings, label: "Global Settings", href: "#" },
            { icon: FileCheck, label: "Audit Logs", href: "#" },
          ]},
        ];
    }
  };

  const getAccountItems = () => {
    return [
      { icon: MessageSquare, label: "Messages", href: `/${role}/messages` },
      { icon: HelpCircle, label: "Help", href: `/${role}/help` },
      { icon: Settings, label: "Settings", href: `/${role}/settings` },
    ];
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setIsOpen && setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`w-[260px] h-screen border-r border-[#e6e6e6] bg-white flex flex-col fixed left-0 top-0 z-50 overflow-y-auto transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="px-4 py-4 min-h-[72px] border-b border-[#eef2f6] flex justify-between items-center bg-white">
          <Link href={`/${role}`} className="flex items-center">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA LMS" 
              width={220}
              height={48}
              className="h-12 w-auto max-w-[215px] object-contain hover:scale-[1.02] transition-transform duration-200" 
              priority
            />
          </Link>
          <button className="lg:hidden text-gray-500 hover:text-gray-900 p-1 rounded-lg" onClick={() => setIsOpen && setIsOpen(false)}>
            ✕
          </button>
        </div>

      {/* Nav Sections */}
      <div className="flex-1 px-4 space-y-7">
        {getNavItems().map((section, idx) => (
          <div key={idx}>
            <p className="text-[11px] font-medium text-[#737373] leading-[20px] mb-2 px-2 uppercase tracking-wide">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item, i) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== "#" && item.href !== "/student" && item.href !== "/mentor" && item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <Link href={item.href} key={i}>
                    <div className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[14px] leading-[20px] transition-colors ${isActive ? 'bg-[#fff0ea] text-[#242424] font-bold' : 'text-[#242424] font-medium hover:bg-gray-50'}`}>
                      <Icon size={18} className={isActive ? 'text-[#ff4d00]' : 'text-[#737373]'} />
                      {item.label}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}

        {/* Account Section - Shared */}
        <div>
          <p className="text-[11px] font-medium text-[#737373] leading-[20px] mb-2 px-2 uppercase tracking-wide">
            ACCOUNT
          </p>
          <div className="space-y-1">
            {getAccountItems().map((item, i) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link href={item.href} key={i}>
                  <div className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[14px] leading-[20px] transition-colors ${isActive ? 'bg-[#fff0ea] text-[#242424] font-bold' : 'text-[#242424] font-medium hover:bg-gray-50'}`}>
                    <Icon size={18} className={isActive ? 'text-[#ff4d00]' : 'text-[#737373]'} />
                    {item.label}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Profile snippet */}
      <div className="p-4 border-t border-[#e9e9e9] mt-auto">
        <div className="flex items-center gap-3 bg-[#f8fafc] border border-[#e9e9e9] p-3 rounded-[10px]">
          <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden relative shrink-0">
            <Image src="/images/sarah_jenkins.jpg" alt="Profile" fill className="object-cover" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-[14px] font-semibold text-[#242424] truncate leading-tight">
              {role === 'student' ? 'Alex Carter' : role === 'mentor' ? 'Dr. Sarah Jenkins' : 'Alexander Mercer'}
            </p>
            <p className="text-[11px] font-normal text-[#737373] truncate leading-tight mt-0.5">
              {role === 'student' ? 'GEONIXA Premium Scholar' : role === 'mentor' ? 'Senior Mentor' : 'Super Admin'}
            </p>
          </div>
        </div>
      </div>
    </div>
  </>
);
}
