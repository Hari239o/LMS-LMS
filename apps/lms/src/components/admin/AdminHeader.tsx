"use client";

import React, { ReactNode } from "react";
import { Menu } from "lucide-react";

interface AdminHeaderProps {
  title?: string;
  subtitle?: string;
  onOpenMobile?: () => void;
  actions?: ReactNode;
  showSearch?: boolean;
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
}

export default function AdminHeader({
  onOpenMobile,
  actions,
}: AdminHeaderProps) {
  // Desktop: completely hidden when page has no action buttons; otherwise render only compact right-aligned actions without header chrome
  if (!actions && !onOpenMobile) {
    return null;
  }

  return (
    <div
      className={`shrink-0 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 ${
        actions
          ? "pt-4 sm:pt-5 pb-1 lg:justify-end"
          : "py-3 lg:hidden border-b border-[#E2E8F0] bg-white/90"
      }`}
    >
      {onOpenMobile && (
        <button
          type="button"
          onClick={onOpenMobile}
          className="h-10 w-10 rounded-xl border border-[#E2E8F0] bg-white text-slate-600 hover:text-slate-900 hover:bg-[#F8FAFC] lg:hidden flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {actions && (
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
