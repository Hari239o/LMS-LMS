"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import ContentProtectionGuard from "@/components/security/ContentProtectionGuard";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [studentIdentity, setStudentIdentity] = useState<{ email?: string; id?: string; role?: string }>({});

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
      setStudentIdentity({
        email: user.email,
        id: String(user.id || user._id || ""),
        role: String(user.role || "STUDENT"),
      });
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

    // Live session & revocation check (ensures revoked or device-reset students cannot stay logged in)
    let cancelled = false;
    let lastCheckedAt = 0;

    const verifyLiveSession = (force = false) => {
      if (cancelled) return;
      const now = Date.now();
      if (!force && now - lastCheckedAt < 5000) return;
      lastCheckedAt = now;

      const latestToken = typeof window !== "undefined" ? localStorage.getItem("token") || token : token;
      fetch("/api/auth/me", {
        cache: "no-store",
        headers: { Authorization: `Bearer ${latestToken}` },
      })
        .then((res) => {
          if (cancelled) return;
          if (res.status === 401 || res.status === 403) {
            try {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              document.cookie = "token=; path=/; max-age=0";
            } catch {}
            setIsAuthenticated(false);
            const errParam = res.status === 403 ? "revoked" : "device_reset";
            router.replace(`/login?error=${errParam}`);
          }
        })
        .catch(() => {});
    };

    verifyLiveSession(true);

    const onFocusOrVisible = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      verifyLiveSession(false);
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    const intervalId = window.setInterval(() => verifyLiveSession(false), 30000);

    if (
      pathname?.startsWith("/student/exams") ||
      pathname?.startsWith("/student/attendance") ||
      pathname?.startsWith("/student/messages") ||
      pathname?.startsWith("/student/resources")
    ) {
      router.replace("/student");
    }

    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.clearInterval(intervalId);
    };
  }, [router, pathname]);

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

  const isProtectedRoute = Boolean(
    pathname?.startsWith("/student/courses") ||
      pathname?.startsWith("/student/live-classes") ||
      pathname?.startsWith("/student/resources") ||
      pathname?.startsWith("/student/assignments") ||
      pathname?.startsWith("/student/projects")
  );

  const normalizedRole = (studentIdentity.role || "").toUpperCase().replace(/^ROLE_/, "");
  const isStaff = ["ADMIN", "SUPER_ADMIN", "MENTOR"].includes(normalizedRole);
  const isAppLockedRoute = Boolean(
    /^\/student\/courses\/(?!explore(?:\/|$))[^/]+/.test(pathname || "") ||
      pathname?.startsWith("/student/live-classes") ||
      pathname?.startsWith("/student/resources")
  );

  return (
    <ContentProtectionGuard
      enabled={isProtectedRoute}
      requireSecureApp={isAppLockedRoute && !isStaff}
      userEmail={studentIdentity.email}
      userId={studentIdentity.id}
    >
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex flex-col">
          {children}
        </div>
      </div>
    </ContentProtectionGuard>
  );
}
