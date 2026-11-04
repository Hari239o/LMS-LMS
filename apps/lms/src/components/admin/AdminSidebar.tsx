"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  BookOpen, 
  BarChart3, 
  MessageSquare, 
  Settings,
  X,
  LogOut,
  RotateCw
} from "lucide-react";

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function AdminSidebar({ mobileOpen = false, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const platformNav = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Mentor Access", href: "/admin/mentors", icon: UserCheck },
  ];

  const courseOpsNav = [
    { name: "All Courses", href: "/admin/courses", icon: BookOpen },
  ];

  const opsNav = [
    { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { name: "Support", href: "/admin/support", icon: MessageSquare },
    { name: "Settings", href: "/admin/settings", icon: Settings },
    { name: "Spin Results", href: "/admin/spin-results", icon: RotateCw, badge: "Leads" },
  ];

  const allNavHrefs = [
    "/admin/analytics",
    "/admin/support",
    "/admin/settings",
    "/admin/spin-results",
    "/admin/users",
    "/admin/mentors",
    "/admin/courses",
    "/admin",
  ];

  const isActive = (href: string) => {
    const cleanPath = (pathname || "").replace(/\/+$/, "") || "/";
    const cleanHref = (href || "").replace(/\/+$/, "") || "/";

    // Exact match is always true
    if (cleanPath === cleanHref) return true;

    // If there is ANY exact match with any registered nav item, do not highlight parent/sibling
    const hasExactNavMatch = allNavHrefs.some(
      (navHref) => (navHref || "").replace(/\/+$/, "") === cleanPath
    );
    if (hasExactNavMatch) return false;

    // Root admin should only match exactly
    if (cleanHref === "/admin") return false;

    // Sub-path match for nested dynamic routes (e.g., /admin/courses/[id])
    return cleanPath.startsWith(`${cleanHref}/`);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container with Image 2 Dot-Grid Matrix */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-[260px] h-screen h-[100dvh] bg-[#F8FAFC] bg-dot-grid border-r border-[#E2E8F0] flex flex-col font-['n8n_Baumer_Uniwidth','Geist','Outfit',sans-serif] shrink-0 select-none
        transition-transform duration-200 ease-in-out
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:sticky lg:top-0
      `}>
        {/* Brand Header */}
        <div className="h-20 shrink-0 px-4 sm:px-5 flex items-center justify-between border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
          <Link href="/admin" className="flex items-center group py-1">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA LMS" 
              width={220}
              height={48}
              style={{ width: "auto", height: "auto" }}
              className="h-12 w-auto max-w-[215px] object-contain group-hover:scale-[1.02] transition-transform duration-200" 
              priority
            />
          </Link>

          {/* Close button on mobile */}
          <button 
            type="button" 
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-4 space-y-6">
          {/* PLATFORM */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-[#94A3B8] uppercase">
              Platform
            </div>
            <div className="space-y-1">
              {platformNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#FFF4ED] text-[#FF5500] font-semibold"
                        : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? "text-[#FF5500]" : "text-[#64748B]"}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* COURSE OPERATIONS */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-[#94A3B8] uppercase">
              Course Operations
            </div>
            <div className="space-y-1">
              {courseOpsNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#FFF4ED] text-[#FF5500] font-semibold"
                        : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? "text-[#FF5500]" : "text-[#64748B]"}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* OPERATIONS */}
          <div>
            <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-[#94A3B8] uppercase">
              Operations
            </div>
            <div className="space-y-1">
              {opsNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={onCloseMobile}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#FFF4ED] text-[#FF5500] font-semibold"
                        : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? "text-[#FF5500]" : "text-[#64748B]"}`} />
                    <span className="flex-1">{item.name}</span>
                    {item.badge && (
                      <span className={`px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-md ${
                        active ? "bg-[#FF5500] text-white" : "bg-[#FF5500]/10 text-[#FF5500]"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Admin Profile - Pinned at the very bottom */}
        <div className="p-4 pb-safe border-t border-[#E2E8F0] bg-white/90 backdrop-blur-md mt-auto shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face"
                  alt="Alexander Mercer"
                  width={36}
                  height={36}
                  unoptimized
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-white"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0F172A] truncate">Alexander Mercer</p>
                <p className="text-[11px] font-medium text-[#64748B] truncate">Super Admin</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-red-500 rounded-lg hover:bg-white transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
