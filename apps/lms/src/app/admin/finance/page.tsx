"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminFinanceRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin");
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
      <p className="text-sm font-semibold text-slate-500">Redirecting to Admin Dashboard...</p>
    </div>
  );
}
