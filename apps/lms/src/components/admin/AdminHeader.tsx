"use client";

import { ReactNode } from "react";
import Image from "next/image";
import { Search, Bell, Menu, Calendar } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobile?: () => void;
  actions?: ReactNode;
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
}

export default function AdminHeader({
  title,
  onOpenMobile,
  actions,
  showSearch = true,
  searchPlaceholder = "Search courses, mentors, students...",
  onSearch,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 py-3.5 transition-all">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Title area - clean, no subtitle clutter */}
        <div className="flex items-center gap-3 shrink-0">
          {onOpenMobile && (
            <button
              type="button"
              onClick={onOpenMobile}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="lg:hidden flex items-center pr-2">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA" 
              width={180}
              height={40}
              className="h-10 sm:h-12 w-auto max-w-[180px] object-contain" 
              priority
            />
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
            {title}
          </h1>
        </div>

        {/* Right tools and actions cleanly aligned in one row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {actions}

          {/* Month selector */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#334155] shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
            <span>May 2026</span>
          </div>

          {/* Search bar */}
          {showSearch && (
            <div className="relative min-w-[180px] sm:min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                onChange={(e) => onSearch && onSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none transition-colors"
              />
            </div>
          )}

          {/* Notification bell */}
          <button
            type="button"
            className="p-2 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors relative shrink-0"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF5500]" />
          </button>
        </div>
      </div>
    </header>
  );
}
