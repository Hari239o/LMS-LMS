"use client";
import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, BookOpen, Search, Video, FileCheck, Award, 
  UserCheck, FileBarChart, FolderOpen, Layers, 
  MessageSquare, HelpCircle, Settings, Users, BookMarked, LogOut
} from "lucide-react";
import Image from "next/image";

interface SidebarProps {
  role: "student" | "mentor" | "admin";
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export default function Sidebar({ role, isOpen = false, setIsOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = React.useState<string>("");
  const [userRoleTitle, setUserRoleTitle] = React.useState<string>("");
  const [isProfileCompleted, setIsProfileCompleted] = React.useState<boolean | null>(null);
  const [maintenanceNotice, setMaintenanceNotice] = React.useState<string | null>(null);
  const [supportEmail, setSupportEmail] = React.useState<string>("operations@geonixa.com");

  const syncLiveSettings = React.useCallback(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.supportEmail) setSupportEmail(data.supportEmail);
        if (role !== "admin" && data.maintenanceMode) {
          setMaintenanceNotice(data.maintenanceNotice || "The platform is undergoing scheduled maintenance. Please check back shortly.");
        } else {
          setMaintenanceNotice(null);
        }
      })
      .catch(() => {});
  }, [role]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.name) setUserName(u.name);
          if (u.role) {
            const r = String(u.role).toUpperCase();
            if (r.includes("ADMIN")) setUserRoleTitle("Super Admin");
            else if (r.includes("MENTOR")) setUserRoleTitle("Assigned Mentor");
            else setUserRoleTitle("GEONIXA Scholar");
          }
        }
      } catch {
        // ignore
      }
    }, 0);

    syncLiveSettings();

    const interval = setInterval(syncLiveSettings, 15000);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "geonixa-settings-updated") syncLiveSettings();
    };
    window.addEventListener("storage", onStorage);

    let ch: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      ch = new BroadcastChannel("geonixa-settings");
      ch.onmessage = () => syncLiveSettings();
    }

    if (role === "student") {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      fetch("/api/student/settings", {
        cache: "no-store",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.isCompleted === "boolean") {
            setIsProfileCompleted(data.isCompleted);
          }
          if (data?.profile?.name) {
            setUserName(data.profile.name);
          }
        })
        .catch(() => {});
    }

    const onProfileUpdated = () => {
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.name) setUserName(u.name);
        }
      } catch {}
      if (role === "student") {
        const token = localStorage.getItem("token");
        fetch("/api/student/settings", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data && typeof data.isCompleted === "boolean") {
              setIsProfileCompleted(data.isCompleted);
            }
            if (data?.profile?.name) setUserName(data.profile.name);
          })
          .catch(() => {});
      }
    };
    window.addEventListener("geonixa_profile_updated", onProfileUpdated);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("geonixa_profile_updated", onProfileUpdated);
      ch?.close();
    };
  }, [role, pathname, syncLiveSettings]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && setIsOpen) setIsOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setIsOpen]);

  const getNavItems = () => {
    switch(role) {
      case "student":
        return [
          { title: "LEARNING", items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/student" },
            { icon: BookOpen, label: "My Courses", href: "/student/courses" },
            { icon: Search, label: "Browse", href: "/student/courses/explore" },
            { icon: Video, label: "Live Classes", href: "/student/live-classes" },
            { icon: FileCheck, label: "Assignments", href: "/student/assignments" },
          ]},
          { title: "COURSE WORKSPACE", items: [
            { icon: FolderOpen, label: "Projects", href: "/student/projects" },
          ]},
        ];
      case "mentor":
        return [
          { title: "TEACHING", items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/mentor" },
            { icon: BookOpen, label: "My Courses", href: "/mentor/courses" },
            { icon: Users, label: "Students", href: "/mentor/students" },
            { icon: Video, label: "Live Classes", href: "/mentor/live-classes" },
            { icon: FileCheck, label: "Assignments", href: "/mentor/assignments" },
            { icon: Award, label: "Exams", href: "/mentor/exams" },
          ]},
          { title: "COURSE OPERATIONS", items: [
            { icon: UserCheck, label: "Attendance", href: "/mentor/attendance" },
            { icon: HelpCircle, label: "Student Issues", href: "/mentor/student-issues" },
            { icon: FolderOpen, label: "Projects", href: "/mentor/projects" },
            { icon: Layers, label: "Resources", href: "/mentor/resources" },
          ]},
          { title: "INSIGHTS", items: [
            { icon: FileBarChart, label: "Analytics", href: "/mentor/analytics" },
            { icon: Award, label: "Profile & ID Card", href: "/mentor/profile" },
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
    if (role === "mentor") {
      return [
        { icon: Settings, label: "Settings", href: "/mentor/settings" },
      ];
    }
    if (role === "student") {
      return [
        { icon: HelpCircle, label: "Help", href: "/student/help" },
        { icon: Settings, label: "Settings", href: "/student/settings" },
      ];
    }
    return [
      { icon: MessageSquare, label: "Messages", href: `/${role}/messages` },
      { icon: HelpCircle, label: "Help", href: `/${role}/help` },
      { icon: Settings, label: "Settings", href: `/${role}/settings` },
    ];
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.clear();
      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    } catch {
      // ignore storage errors
    }
    if (setIsOpen) setIsOpen(false);
    router.push("/login");
  };

  return (
    <>
      {/* Real-time Maintenance Mode Gate for Student Portal */}
      {role === "student" && maintenanceNotice && (
        <div className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto font-black text-lg">
              !
            </div>
            <h2 className="text-lg font-extrabold text-[#0F172A]">Scheduled Maintenance</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{maintenanceNotice}</p>
            <p className="text-xs text-slate-400">
              Need urgent help? Contact <span className="font-semibold text-slate-700">{supportEmail}</span>
            </p>
          </div>
        </div>
      )}

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setIsOpen && setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`w-[260px] max-w-[84vw] border-r border-[#E2E8F0] bg-[#F8FAFC] flex flex-col fixed inset-y-0 left-0 z-50 overflow-hidden shrink-0 select-none transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="h-14 lg:h-20 px-4 sm:px-5 shrink-0 border-b border-[#E2E8F0] flex justify-between items-center bg-white/90 backdrop-blur-md">
          <Link href={`/${role}`} className="flex items-center min-w-0">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA LMS" 
              width={220}
              height={48}
              className="h-7 sm:h-9 lg:h-11 w-auto max-w-[140px] sm:max-w-[180px] lg:max-w-[215px] object-contain hover:scale-[1.02] transition-transform duration-200" 
              priority
            />
          </Link>
          <button 
            type="button"
            className="lg:hidden text-gray-500 hover:text-gray-900 h-9 w-9 flex items-center justify-center rounded-lg cursor-pointer"
            onClick={() => setIsOpen && setIsOpen(false)}
            aria-label="Close Navigation"
          >
            ✕
          </button>
        </div>

      {/* Nav Sections */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3.5 sm:px-4 py-3 lg:py-4 space-y-4 lg:space-y-6">
        {maintenanceNotice && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] font-semibold text-amber-800 leading-snug">
            Maintenance Notice: {maintenanceNotice}
          </div>
        )}
        {getNavItems().map((section, idx) => (
          <div key={idx}>
            <p className="text-[10px] lg:text-[11px] font-medium text-[#737373] leading-[18px] mb-1.5 px-2 uppercase tracking-wide">
              {section.title}
            </p>
            <div className="space-y-0.5 lg:space-y-1">
              {section.items.map((item, i) => {
                const Icon = item.icon;
                const isExact = pathname === item.href;
                const isChildRoute = item.href !== "#" && 
                  item.href !== "/student" && 
                  item.href !== "/mentor" && 
                  item.href !== "/admin" && 
                  pathname.startsWith(item.href + "/") &&
                  !(item.href === "/student/courses" && pathname.startsWith("/student/courses/explore")) &&
                  !(item.href === "/mentor/courses" && pathname.startsWith("/mentor/courses/explore"));
                const isActive = isExact || isChildRoute;
                return (
                  <Link 
                    href={item.href} 
                    key={i}
                    onClick={() => setIsOpen && setIsOpen(false)}
                  >
                    <div className={`w-full flex items-center gap-2.5 px-3 py-1.5 lg:py-2 rounded-lg text-[13px] lg:text-[14px] leading-[20px] transition-colors ${isActive ? 'bg-[#fff0ea] text-[#242424] font-bold' : 'text-[#242424] font-medium hover:bg-gray-50'}`}>
                      <Icon size={17} className={isActive ? 'text-[#ff4d00]' : 'text-[#737373]'} />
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
          <p className="text-[10px] lg:text-[11px] font-medium text-[#737373] leading-[18px] mb-1.5 px-2 uppercase tracking-wide">
            ACCOUNT
          </p>
          <div className="space-y-0.5 lg:space-y-1">
            {getAccountItems().map((item, i) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link 
                  href={item.href} 
                  key={i}
                  onClick={() => setIsOpen && setIsOpen(false)}
                >
                  <div className={`w-full flex items-center justify-between gap-2.5 px-3 py-1.5 lg:py-2 rounded-lg text-[13px] lg:text-[14px] leading-[20px] transition-colors ${isActive ? 'bg-[#fff0ea] text-[#242424] font-bold' : 'text-[#242424] font-medium hover:bg-gray-50'}`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon size={17} className={isActive ? 'text-[#ff4d00]' : 'text-[#737373]'} />
                      <span className="truncate">{item.label}</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Profile snippet & Logout - Pinned cleanly above mobile bottom edge */}
      <div className="p-3 sm:p-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))] border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md mt-auto shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 bg-white border border-[#E2E8F0] p-2.5 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-[#FFF4ED] border border-[#FFD6BF] text-[#FF5500] font-extrabold text-xs flex items-center justify-center shrink-0">
            {(userName || (role === 'student' ? 'ST' : role === 'mentor' ? 'MN' : 'AD')).slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#242424] truncate leading-tight">
              {userName || (role === 'student' ? 'Student Scholar' : role === 'mentor' ? 'Verified Mentor' : 'Super Admin')}
            </p>
            <p className="text-[11px] font-normal text-[#737373] truncate leading-tight mt-0.5">
              {userRoleTitle || (role === 'student' ? 'GEONIXA Scholar' : role === 'mentor' ? 'Senior Mentor' : 'Super Admin')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full py-2 px-3 rounded-xl border border-red-200 bg-red-50/80 hover:bg-red-600 text-red-600 hover:text-white hover:border-red-600 transition-colors flex items-center justify-center gap-2 text-xs font-bold cursor-pointer"
          aria-label="Log Out"
        >
          <LogOut size={15} className="shrink-0" />
          <span>Log Out</span>
        </button>
      </div>
    </div>

    {/* Sticky Mobile Quick Navigation Bar for Student Portal */}
    {role === "student" && (
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] flex items-center justify-around gap-0.5 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        {[
          { icon: LayoutDashboard, label: "Home", href: "/student", matchExact: true },
          { icon: BookOpen, label: "Courses", href: "/student/courses", matchExact: false },
          { icon: Video, label: "Live", href: "/student/live-classes", matchExact: false },
          { icon: FileCheck, label: "Tasks", href: "/student/assignments", matchExact: false },
          { icon: HelpCircle, label: "Help", href: "/student/help", matchExact: false },
        ].map((nav) => {
          const NavIcon = nav.icon;
          const active = nav.matchExact
            ? pathname === nav.href
            : pathname === nav.href || (pathname.startsWith(nav.href + "/") && !pathname.startsWith("/student/courses/explore"));
          return (
            <Link
              key={nav.href}
              href={nav.href}
              className={`flex-1 min-w-0 flex flex-col items-center justify-center min-h-[44px] py-1 px-1 rounded-xl transition-colors ${
                active ? "text-[#FF5500] bg-[#FFF4ED]" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <NavIcon size={19} strokeWidth={active ? 2.4 : 2} />
              <span className={`text-[10px] mt-0.5 leading-tight ${active ? "font-extrabold" : "font-semibold"}`}>
                {nav.label}
              </span>
            </Link>
          );
        })}
      </nav>
    )}
  </>
);
}
