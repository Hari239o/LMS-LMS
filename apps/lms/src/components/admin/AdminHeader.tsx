"use client";

import React, { ReactNode } from "react";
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
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-3 sm:px-6 lg:px-8 h-16 sm:h-20 shrink-0 flex items-center transition-all">
      <div className="flex items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
        {/* Title area */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {onOpenMobile && (
            <button
              type="button"
              onClick={onOpenMobile}
              className="p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <h1 className="text-base sm:text-xl lg:text-2xl font-extrabold text-[#0F172A] tracking-tight truncate">
            {title}
          </h1>
        </div>

        {/* Right tools and actions cleanly aligned in one row */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {actions}

          {/* Dynamic Month indicator */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#334155] shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{new Date().toLocaleString("en-US", { month: "short", year: "numeric" })}</span>
          </div>

          {/* Search bar */}
          {showSearch && (
            <>
              {/* Desktop search bar */}
              <div className="relative hidden sm:block w-40 md:w-56 lg:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  onChange={(e) => onSearch && onSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none transition-colors"
                />
              </div>

              {/* Mobile search toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="sm:hidden p-2 min-h-[44px] min-w-[44px] rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Toggle mobile search"
              >
                <Search className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Notification bell */}
          <button
            type="button"
            className="p-2 min-h-[44px] min-w-[44px] rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors relative shrink-0 flex items-center justify-center cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5500]" />
          </button>
        </div>
      </div>

      {/* Mobile search expanded dropdown */}
      {showSearch && mobileSearchOpen && (
        <div className="absolute top-full left-0 right-0 p-3 bg-white border-b border-[#E2E8F0] shadow-md sm:hidden z-40 animate-in slide-in-from-top-2 duration-150">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              autoFocus
              placeholder={searchPlaceholder}
              onChange={(e) => onSearch && onSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-base text-[#0F172A] placeholder-[#94A3B8] outline-none"
            />
          </div>
        </div>
      )}
    </header>
  );
}
