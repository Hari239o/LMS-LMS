"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

export default function MentorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      let token = localStorage.getItem("token");
      if (!token && typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
        if (match) {
          token = decodeURIComponent(match[1]);
          localStorage.setItem("token", token);
        }
      }

      const userRaw = localStorage.getItem("user");
      let user: Record<string, any> | null = null;
      if (userRaw) {
        try {
          user = JSON.parse(userRaw);
        } catch {
          user = null;
        }
      }

      // Self-heal user object from token payload if user object was not hydrated yet
      if ((!user || !user.role) && token) {
        try {
          const parts = token.split(".");
          if (parts.length === 3) {
            const base64Url = parts[1];
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
            );
            const decoded = JSON.parse(jsonPayload);
            user = {
              id: decoded.id || "",
              email: decoded.email || decoded.sub || "",
              name: decoded.name || "Mentor",
              role: (decoded.role || (Array.isArray(decoded.roles) ? decoded.roles[0] : "") || "MENTOR").replace(/^ROLE_/, ""),
            };
            localStorage.setItem("user", JSON.stringify(user));
          }
        } catch {
          // ignore decode error
        }
      }

      if (!token || !user) {
        setAuthorized(false);
        const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/mentor")}`;
        router.replace(redirectUrl);
        return;
      }

      const role = String(user.role || (Array.isArray(user.roles) ? user.roles[0] : "") || "").toUpperCase();
      const isMentorOrAdmin = role.includes("MENTOR") || role.includes("ADMIN");

      if (isMentorOrAdmin) {
        setAuthorized(true);
        if (typeof document !== "undefined" && !document.cookie.includes("token=")) {
          document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
        }
      } else {
        setAuthorized(false);
        const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/mentor")}`;
        router.replace(redirectUrl);
      }
    } catch {
      setAuthorized(false);
      const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/mentor")}`;
      router.replace(redirectUrl);
    }
  }, [router, pathname]);

  if (authorized === null) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC] font-['Outfit',sans-serif]">
        <div className="flex flex-col items-center gap-3 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-md">
          <Loader2 className="w-8 h-8 text-[#FF5500] animate-spin" />
          <p className="text-xs font-bold text-slate-700">Verifying mentor portal access...</p>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC] font-['Outfit',sans-serif]">
        <div className="flex flex-col items-center gap-3 p-8 bg-white rounded-2xl border border-red-200 shadow-md max-w-sm text-center">
          <ShieldAlert className="w-10 h-10 text-red-500" />
          <h2 className="text-base font-extrabold text-[#0F172A]">Mentor Access Restricted</h2>
          <p className="text-xs text-slate-500">Redirecting to login portal...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
