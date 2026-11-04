"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminExamsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/courses");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F8FAFC]">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-[#FF5500] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500">Redirecting to courses...</p>
      </div>
    </div>
  );
}
