"use client";

import React, { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Menu,
  Calendar,
  X,
  Users,
  UserCheck,
  MessageSquare,
  LayoutDashboard,
  ArrowRight,
  CheckCheck,
} from "lucide-react";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobile?: () => void;
  actions?: ReactNode;
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
}

const ADMIN_QUICK_LINKS = [
  { label: "Platform Overview", href: "/admin", keywords: "overview dashboard home stats" },
  { label: "Student & Batch Management", href: "/admin/users", keywords: "users students batches cohorts" },
  { label: "Mentor Access & KYC", href: "/admin/mentors", keywords: "mentors teachers kyc approvals" },
  { label: "All Courses & Classes", href: "/admin/courses", keywords: "courses classes videos drive" },
  { label: "Analytics & Reports", href: "/admin/analytics", keywords: "analytics charts growth" },
  { label: "Support Tickets", href: "/admin/support", keywords: "support tickets issues help" },
  { label: "Spin Results & Leads", href: "/admin/spin-results", keywords: "spin leads wheel referrals" },
  { label: "Platform Settings", href: "/admin/settings", keywords: "settings config" },
];

export default function AdminHeader({
  title,
  onOpenMobile,
  actions,
  showSearch = true,
  searchPlaceholder = "Search courses, mentors, students...",
  onSearch,
}: AdminHeaderProps) {
  const router = useRouter();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [notifStats, setNotifStats] = useState<{
    pendingMentors: number;
    openTickets: number;
    totalStudents: number;
  } | null>(null);
  const [notifLoading, setNotifLoading] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchFocused(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (onSearch) onSearch(val);
  };

  const filteredLinks = searchQuery.trim()
    ? ADMIN_QUICK_LINKS.filter(
        (item) =>
          item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.keywords.includes(searchQuery.toLowerCase())
      )
    : [];

  const handleToggleNotifications = async () => {
    const nextState = !notifOpen;
    setNotifOpen(nextState);
    if (nextState && !notifStats && !notifLoading) {
      setNotifLoading(true);
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const d = await res.json();
          setNotifStats({
            pendingMentors: Number(d?.pendingMentorsCount ?? d?.pendingMentors ?? 0),
            openTickets: Number(d?.openTicketsCount ?? d?.openIssues ?? 0),
            totalStudents: Number(d?.totalStudents ?? 0),
          });
        }
      } catch {
        // Ignore network errors and show quick links cleanly
      } finally {
        setNotifLoading(false);
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 h-16 sm:h-20 shrink-0 flex items-center transition-all">
      <div className="flex items-center justify-between gap-3 w-full min-w-0">
        {/* Left Title Area */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {onOpenMobile && (
            <button
              type="button"
              onClick={onOpenMobile}
              className="h-10 w-10 -ml-1 rounded-xl border border-transparent hover:border-[#E2E8F0] text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC] lg:hidden flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              aria-label="Open navigation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <h1 className="text-base sm:text-xl lg:text-[22px] font-extrabold text-[#0F172A] tracking-tight truncate">
            {title}
          </h1>
        </div>

        {/* Right Controls — Uniform 40px (h-10) Baseline */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {actions}

          {/* Dynamic Month Pill */}
          <div className="hidden md:flex items-center gap-1.5 h-10 px-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#334155] shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
            <span>{new Date().toLocaleString("en-US", { month: "short", year: "numeric" })}</span>
          </div>

          {/* Search Bar with Quick Navigation */}
          {showSearch && (
            <div ref={searchRef} className="relative">
              {/* Desktop search input */}
              <div className="relative hidden sm:block w-44 md:w-56 lg:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  placeholder={searchPlaceholder}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredLinks.length > 0 && !onSearch) {
                      setSearchFocused(false);
                      router.push(filteredLinks[0].href);
                    }
                  }}
                  className="w-full h-10 pl-9 pr-8 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white focus:ring-2 focus:ring-[#FF5500]/15 rounded-xl text-xs text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Navigation Results Popover (when no page-local onSearch) */}
              {!onSearch && searchFocused && searchQuery.trim() && (
                <div className="hidden sm:block absolute right-0 top-12 w-72 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                  <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    Quick Jump
                  </p>
                  {filteredLinks.length > 0 ? (
                    filteredLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery("");
                        }}
                        className="flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#FFF4ED] hover:text-[#FF5500] transition-colors"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                      </Link>
                    ))
                  ) : (
                    <p className="px-3.5 py-2 text-xs text-[#64748B]">
                      No matching admin sections found.
                    </p>
                  )}
                </div>
              )}

              {/* Mobile search toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="sm:hidden h-10 w-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-colors flex items-center justify-center cursor-pointer"
                aria-label="Toggle mobile search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Notification Bell + Interactive Popover */}
          <div ref={notifRef} className="relative shrink-0">
            <button
              type="button"
              onClick={handleToggleNotifications}
              className={`h-10 w-10 rounded-xl border transition-all relative flex items-center justify-center cursor-pointer ${
                notifOpen
                  ? "bg-[#FFF4ED] border-[#FFD0B8] text-[#FF5500]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A] hover:bg-white hover:border-[#CBD5E1]"
              }`}
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="w-4 h-4" />
              {hasUnread && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF5500] ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 sm:w-80 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-3 border-b border-[#F1F5F9] bg-[#FAFBFC] flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#0F172A]">Admin Notifications</span>
                  <button
                    type="button"
                    onClick={() => setHasUnread(false)}
                    className="text-[11px] font-bold text-[#FF5500] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                </div>

                <div className="p-2 space-y-1">
                  <Link
                    href="/admin/mentors"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#FF5500] flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0F172A]">Mentor KYC &amp; Access</p>
                      <p className="text-[11px] text-[#64748B]">
                        {notifLoading
                          ? "Checking pending reviews..."
                          : `${notifStats?.pendingMentors ?? 0} pending approvals`}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link
                    href="/admin/support"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0F172A]">Support Tickets</p>
                      <p className="text-[11px] text-[#64748B]">
                        {notifLoading
                          ? "Checking open tickets..."
                          : `${notifStats?.openTickets ?? 0} open student tickets`}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link
                    href="/admin/users"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0F172A]">Student Directory</p>
                      <p className="text-[11px] text-[#64748B]">
                        {notifLoading
                          ? "Syncing count..."
                          : `${notifStats?.totalStudents ?? 0} registered learners`}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>

                <div className="px-4 py-2.5 border-t border-[#F1F5F9] bg-[#FAFBFC]">
                  <Link
                    href="/admin"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-bold text-[#0F172A] hover:text-[#FF5500] inline-flex items-center gap-1.5"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>View Platform Operations Overview</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search expanded dropdown */}
      {showSearch && mobileSearchOpen && (
        <div className="absolute top-full left-0 right-0 p-3 bg-white border-b border-[#E2E8F0] shadow-md sm:hidden z-40 animate-in slide-in-from-top-2 duration-150">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              placeholder={searchPlaceholder}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filteredLinks.length > 0 && !onSearch) {
                  setMobileSearchOpen(false);
                  router.push(filteredLinks[0].href);
                }
              }}
              className="w-full h-10 pl-9 pr-3 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-base text-[#0F172A] placeholder-[#94A3B8] outline-none"
            />
          </div>
          {!onSearch && searchQuery.trim() && (
            <div className="mt-2 pt-2 border-t border-[#F1F5F9] space-y-1">
              {filteredLinks.length > 0 ? (
                filteredLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setMobileSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center justify-between px-2 py-2 rounded-lg text-xs font-semibold text-[#0F172A] hover:bg-[#FFF4ED] hover:text-[#FF5500]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                ))
              ) : (
                <p className="px-2 py-1.5 text-xs text-[#64748B]">No matching admin sections found.</p>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
