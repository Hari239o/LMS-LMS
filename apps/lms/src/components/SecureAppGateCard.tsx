"use client";

import React from "react";
import { ShieldCheck, Smartphone, Monitor, ExternalLink, Lock } from "lucide-react";
import { buildGeonixaDeepLink, getSecureAppDownloadUrls } from "@/lib/secure-client";

interface SecureAppGateCardProps {
  /** "banner" for compact dashboard prompt, "stage" for locked class video/PDF replacement */
  variant?: "banner" | "stage";
  /** Target path inside the LMS to deep-link into via geonixa://open?path=... */
  deepLinkPath?: string;
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function SecureAppGateCard({
  variant = "banner",
  deepLinkPath = "/student",
  title,
  subtitle,
  className = "",
}: SecureAppGateCardProps) {
  const { androidApkUrl, windowsExeUrl, releasesPageUrl } = getSecureAppDownloadUrls();
  const deepLink = buildGeonixaDeepLink(deepLinkPath);

  if (variant === "banner") {
    return (
      <div
        className={`bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${className}`}
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#FF5500]/10 text-[#FF5500] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-900">
                {title || "Watch Classes in Geonixa Secure App"}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-wider">
                <Lock size={10} />
                Protected Player
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              {subtitle ||
                "Course videos and PDF notes are protected against screenshots & screen recording and open exclusively inside our Android (.apk) or Windows (.exe) app."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={deepLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF5500] hover:bg-[#e04800] text-white text-xs font-bold shadow-xs transition-colors"
          >
            <ExternalLink size={14} />
            Open in App
          </a>
          <a
            href={androidApkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 text-xs font-bold transition-colors"
          >
            <Smartphone size={14} className="text-[#FF5500]" />
            Android (.apk)
          </a>
          <a
            href={windowsExeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 text-xs font-bold transition-colors"
          >
            <Monitor size={14} className="text-gray-700" />
            Windows (.exe)
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-2xl bg-slate-950 border border-slate-800 text-white p-6 sm:p-10 flex flex-col items-center justify-center text-center min-h-[280px] sm:min-h-[380px] ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[#FF5500]/15 border border-[#FF5500]/30 text-[#FF5500] flex items-center justify-center mb-4">
        <ShieldCheck size={28} />
      </div>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-slate-200 text-[11px] font-bold uppercase tracking-wider mb-3">
        <Lock size={12} className="text-[#FF5500]" />
        Screen Capture Protection Active
      </span>
      <h3 className="text-lg sm:text-xl font-extrabold text-white max-w-md">
        {title || "Open in Geonixa Secure App to Watch"}
      </h3>
      <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-lg leading-relaxed">
        {subtitle ||
          "To block screenshots and screen recording at the OS level without compromising playback quality, this class video and notes only unlock inside the official Geonixa Android or Windows app."}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6">
        <a
          href={deepLink}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#e04800] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#FF5500]/25 transition-colors"
        >
          <ExternalLink size={15} />
          Open in Geonixa App
        </a>
        <a
          href={androidApkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs sm:text-sm font-bold transition-colors"
        >
          <Smartphone size={15} className="text-[#FF5500]" />
          Download Android (.apk)
        </a>
        <a
          href={windowsExeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs sm:text-sm font-bold transition-colors"
        >
          <Monitor size={15} />
          Download Windows (.exe)
        </a>
      </div>

      <a
        href={releasesPageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 text-[11px] font-semibold text-slate-400 hover:text-white underline underline-offset-4 transition-colors"
      >
        All installers &amp; macOS build instructions
      </a>
    </div>
  );
}
