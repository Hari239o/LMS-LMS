"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

export default function AdminLayout({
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
      const token = localStorage.getItem("token");
      const userRaw = localStorage.getItem("user");

      if (!token || !userRaw) {
        setAuthorized(false);
        const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/admin")}`;
        router.replace(redirectUrl);
        return;
      }

      const user = JSON.parse(userRaw);
      const role = String(user.role || "").toUpperCase();

      // Only administrators are allowed inside the Admin Portal
      const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN" || role === "ROLE_ADMIN";

      if (!isAdmin) {
        // If a student or mentor tries to access /admin, redirect them to login or their own portal
        setAuthorized(false);
        const redirectUrl = `/login?redirect=${encodeURIComponent(pathname || "/admin")}`;
        router.replace(redirectUrl);
        return;
      }

      // Sync cookie so server edge middleware recognizes active session
      if (!document.cookie.includes("token=")) {
        document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
      }

      setAuthorized(true);
    } catch (e) {
      console.error("Admin authorization check failed:", e);
      setAuthorized(false);
      router.replace("/login?redirect=/admin");
    }
  }, [router, pathname]);

  // While checking auth, display a clean verification state
  if (authorized === null) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC] font-['Outfit',sans-serif]">
        <div className="flex flex-col items-center gap-3 p-8 bg-white rounded-2xl border border-slate-200/80 shadow-md">
          <Loader2 className="w-8 h-8 text-[#FF5500] animate-spin" />
          <p className="text-xs font-bold text-slate-700">Verifying administrator authorization...</p>
        </div>
      </div>
    );
  }

  // If unauthorized, show security denial notice while redirect executes
  if (!authorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8FAFC] font-['Outfit',sans-serif]">
        <div className="flex flex-col items-center gap-3 p-8 bg-white rounded-2xl border border-red-200 shadow-md max-w-sm text-center">
          <ShieldAlert className="w-10 h-10 text-red-500" />
          <h2 className="text-base font-extrabold text-[#0F172A]">Administrator Access Restricted</h2>
          <p className="text-xs text-slate-500">Redirecting to administrator login portal...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
