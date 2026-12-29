'use client';

import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Laptop,
  Download,
  ExternalLink,
  Lock,
} from 'lucide-react';
import {
  buildAppDeepLink,
  detectSecurePlayerClient,
  DOWNLOAD_ANDROID_APK_URL,
  DOWNLOAD_MAC_DMG_URL,
  DOWNLOAD_WINDOWS_EXE_URL,
  SecureAppPlatform,
} from '@/lib/secure-app';

export default function SecurePlayerBanner() {
  const [status, setStatus] = useState<{
    checked: boolean;
    isSecureApp: boolean;
    platform: SecureAppPlatform;
  }>({ checked: false, isSecureApp: false, platform: null });

  useEffect(() => {
    const info = detectSecurePlayerClient();
    setStatus({ checked: true, isSecureApp: info.isSecureApp, platform: info.platform });
  }, []);

  if (!status.checked) return null;

  if (status.isSecureApp) {
    return (
      <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-emerald-900 truncate">
              Geonixa Secure Player Verified ({status.platform === 'android' ? 'Android FLAG_SECURE' : 'Desktop Content Protection'})
            </p>
            <p className="text-[11px] text-emerald-700">
              Hardware anti-screenshot &amp; screen-recording protection is active for your classes and PDFs.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
          Protected Session
        </span>
      </div>
    );
  }

  return (
    <div className="bg-white border border-orange-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#FFF4ED] border border-orange-200/70 text-[#FF5500] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Download Geonixa Secure Player App
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[10px] font-extrabold text-[#C2410C] uppercase tracking-wide">
                Required for Classes &amp; PDFs
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Video classes &amp; PDFs are locked outside regular web browsers to enforce strict OS-level screenshot and screen-recording protection. Install once on your 1 Laptop + 1 Mobile device.
            </p>
          </div>
        </div>

        <a
          href={buildAppDeepLink()}
          className="px-3.5 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04604] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-2xs shrink-0 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Open in App</span>
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
        <a
          href={DOWNLOAD_ANDROID_APK_URL}
          download="Geonixa-Secure-Player.apk"
          className="px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#FF5500]" />
          <span>Android App (.apk)</span>
          <Download className="w-3 h-3 text-slate-400" />
        </a>
        <a
          href={DOWNLOAD_WINDOWS_EXE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <Laptop className="w-3.5 h-3.5 text-[#FF5500]" />
          <span>Windows App (.exe)</span>
          <Download className="w-3 h-3 text-slate-400" />
        </a>
        <a
          href={DOWNLOAD_MAC_DMG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-xl bg-white hover:bg-orange-50 border border-slate-200 hover:border-[#FF5500]/50 text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <Laptop className="w-3.5 h-3.5 text-[#FF5500]" />
          <span>macOS App (.dmg)</span>
          <Download className="w-3 h-3 text-slate-400" />
        </a>
      </div>
    </div>
  );
}
