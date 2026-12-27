"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isProfileCompleted, setIsProfileCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    let token: string | null = null;
    let userStr: string | null = null;

    if (typeof window !== "undefined") {
      try {
        token = localStorage.getItem("token");
        userStr = localStorage.getItem("user");
      } catch {
        token = null;
        userStr = null;
      }
    }

    if (!token || !userStr) {
      setIsAuthenticated(false);
      const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/student")}`;
      router.replace(redirectUrl);
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (!user || (!user.email && !user.id)) {
        setIsAuthenticated(false);
        router.replace(`/login?redirect=${encodeURIComponent(pathname || "/student")}`);
        return;
      }
    } catch {
      setIsAuthenticated(false);
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/student")}`);
      return;
    }

    // Keep token in cookie for server-side authorization
    if (typeof document !== "undefined" && !document.cookie.includes("token=")) {
      document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    }

    setIsAuthenticated(true);

    if (
      pathname?.startsWith("/student/exams") ||
      pathname?.startsWith("/student/attendance") ||
      pathname?.startsWith("/student/messages") ||
      pathname?.startsWith("/student/resources")
    ) {
      router.replace("/student");
    }
  }, [router, pathname]);

  // Check student profile completeness whenever authenticated or navigating or updated
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchProfileStatus = () => {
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
        })
        .catch(() => {});
    };
    fetchProfileStatus();
    window.addEventListener("geonixa_profile_updated", fetchProfileStatus);
    return () => window.removeEventListener("geonixa_profile_updated", fetchProfileStatus);
  }, [isAuthenticated, pathname]);

  if (isAuthenticated === null || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center gap-3 font-['Outfit',sans-serif]">
        <div className="w-9 h-9 border-3 border-[#FF5500] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-500">
          {isAuthenticated === false ? "Redirecting to sign in..." : "Verifying student access..."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Persistent Profile Incomplete Alert Banner */}
      {isProfileCompleted === false && pathname !== "/student/settings" && (
        <div className="lg:pl-[260px] w-full bg-gradient-to-r from-amber-500 via-orange-500 to-[#FF5500] text-white px-4 py-2 text-xs font-bold shadow-xs flex items-center justify-between gap-3 sticky top-0 z-30 transition-all">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <AlertTriangle size={15} className="text-white shrink-0 animate-bounce" />
            <span className="truncate sm:whitespace-normal">
              Action Required: Your student profile is incomplete! Complete all details to activate your student ID.
            </span>
          </div>
          <Link
            href="/student/settings"
            className="bg-white text-orange-600 hover:bg-orange-50 px-3 py-1 rounded-lg font-extrabold text-xs shrink-0 flex items-center gap-1 shadow-xs transition-colors"
          >
            <span>Complete Profile</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
}
