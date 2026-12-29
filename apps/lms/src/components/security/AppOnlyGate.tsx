'use client';

import React, { useMemo } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Laptop,
  ExternalLink,
  Download,
  Lock,
  MonitorDown,
} from 'lucide-react';
import {
  buildAppDeepLink,
  DOWNLOAD_ANDROID_APK_URL,
  DOWNLOAD_MAC_DMG_URL,
  DOWNLOAD_WINDOWS_EXE_URL,
  GITHUB_RELEASES_URL,
} from '@/lib/secure-app';

export interface AppOnlyGateProps {
  userEmail?: string;
}

export default function AppOnlyGate({ userEmail }: AppOnlyGateProps) {
  const deepLinkHref = useMemo(() => buildAppDeepLink(), []);

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6 font-['Outfit',sans-serif]">
      <div className="max-w-xl w-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.10)] space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF4ED] border border-orange-200/80 text-[#FF5500] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-extrabold uppercase tracking-wider text-red-700">
              Browser Playback Blocked
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight mt-1.5">
              Open in Geonixa Secure Player
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              Class videos, live classes, and PDF notes cannot be viewed inside Chrome, Safari, or Edge. Download and open our protected app to enforce OS-level anti-screenshot &amp; screen-recording protection.
            </p>
          </div>
        </div>

        {/* Protection Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white flex items-start gap-2.5">
            <Smartphone className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#0F172A]">Android App (`FLAG_SECURE`)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Blocks Android screenshots &amp; turns screen recordings completely black.
              </p>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-white flex items-start gap-2.5">
            <Laptop className="w-4 h-4 text-[#FF5500] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#0F172A]">Desktop App (Windows &amp; Mac)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Enforces hardware `setContentProtection` to black out Snipping Tool &amp; OBS.
              </p>
            </div>
          </div>
        </div>

        {/* Primary Launch Action */}
        <div className="space-y-2.5">
          <a
            href={deepLinkHref}
            className="w-full py-3 px-4 rounded-xl bg-[#FF5500] hover:bg-[#E04604] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Already Installed? Open in Geonixa Secure Player</span>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a
              href={DOWNLOAD_ANDROID_APK_URL}
              download="Geonixa-Secure-Player.apk"
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>Android (.apk)</span>
            </a>
            <a
              href={DOWNLOAD_WINDOWS_EXE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <MonitorDown className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>Windows (.exe)</span>
            </a>
            <a
              href={DOWNLOAD_MAC_DMG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Laptop className="w-3.5 h-3.5 text-[#FF5500]" />
              <span>macOS (.dmg)</span>
            </a>
          </div>
        </div>

        {/* Footer guidance */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sign in with {userEmail || 'your student email'} inside the app</span>
          </span>
          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#FF5500] hover:underline"
          >
            All App Releases
          </a>
        </div>
      </div>
    </div>
  );
}
