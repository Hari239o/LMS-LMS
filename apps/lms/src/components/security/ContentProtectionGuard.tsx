'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ShieldAlert, Lock, EyeOff } from 'lucide-react';
import AppOnlyGate from '@/components/security/AppOnlyGate';
import { detectSecurePlayerClient } from '@/lib/secure-app';

export interface ContentProtectionGuardProps {
  enabled: boolean;
  requireSecureApp?: boolean;
  userEmail?: string;
  userId?: string;
  children: React.ReactNode;
}

export default function ContentProtectionGuard({
  enabled,
  requireSecureApp = false,
  userEmail,
  userId,
  children,
}: ContentProtectionGuardProps) {
  const [lockedReason, setLockedReason] = useState<string | null>(null);
  const [isBlurred, setIsBlurred] = useState<boolean>(false);
  const [violationCount, setViolationCount] = useState<number>(0);
  const [isSecureClient, setIsSecureClient] = useState<boolean | null>(null);

  useEffect(() => {
    const detected = detectSecurePlayerClient();
    setIsSecureClient(detected.isSecureApp);
  }, []);

  const pauseAllMedia = useCallback(() => {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('video, audio').forEach((el) => {
      try {
        (el as HTMLMediaElement).pause();
      } catch {}
    });
  }, []);

  const triggerViolation = useCallback(
    (reason: string) => {
      pauseAllMedia();
      setViolationCount((c) => c + 1);
      setLockedReason(reason);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard
            .writeText('Protected Geonixa Academy Content — Screenshots & Screen Recording Prohibited')
            .catch(() => {});
        }
      } catch {}
    },
    [pauseAllMedia]
  );

  useEffect(() => {
    if (!enabled) {
      setLockedReason(null);
      setIsBlurred(false);
      return;
    }

    const handleVisibility = () => {
      if (document.hidden) {
        pauseAllMedia();
        setIsBlurred(true);
        setLockedReason(
          'Tab switch, screen switcher, or background capture detected. Playback and course materials have been hidden.'
        );
      } else {
        setIsBlurred(false);
      }
    };

    const handleWindowBlur = () => {
      setTimeout(() => {
        // Clicking inside an embedded course PDF iframe focuses the iframe without leaving the app
        if (document.activeElement?.tagName === 'IFRAME' && !document.hidden) {
          return;
        }
        pauseAllMedia();
        setIsBlurred(true);
      }, 0);
    };

    const handleWindowFocus = () => {
      setIsBlurred(false);
    };

    const handlePageHide = () => {
      pauseAllMedia();
      setIsBlurred(true);
    };

    const handleKeyGuard = (e: KeyboardEvent) => {
      const key = (e.key || '').toLowerCase();
      const code = e.code || '';

      const isPrintScreen = e.key === 'PrintScreen' || code === 'PrintScreen';
      // Trigger pre-emptively on Win/Cmd key so Win+Shift+S / Win+Alt+R / Cmd+Shift+3/4/5 blacks out BEFORE OS freezes frame
      const isMetaCaptureKey =
        e.key === 'Meta' || e.key === 'OS' || code === 'MetaLeft' || code === 'MetaRight';
      const isShortcutCapture =
        ((e.metaKey || e.ctrlKey) && e.shiftKey && ['s', 'r', '3', '4', '5', '6'].includes(key)) ||
        (e.altKey && isPrintScreen);
      const isSavePrintCopy =
        (e.ctrlKey || e.metaKey) && ['p', 's', 'u', 'c', 'x'].includes(key);
      const isDevTools =
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 'k'].includes(key));

      // Allow copying inside explicit search/text input fields only
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if ((key === 'c' || key === 'x') && !e.shiftKey && (targetTag === 'INPUT' || targetTag === 'TEXTAREA')) {
        return;
      }

      if (isPrintScreen || isMetaCaptureKey || isShortcutCapture || isSavePrintCopy || isDevTools) {
        e.preventDefault();
        e.stopPropagation();
        if (isPrintScreen || isMetaCaptureKey || isShortcutCapture) {
          triggerViolation(
            'STRICT WARNING: Screenshots & screen recording shortcuts are strictly blocked across courses, classes, and PDFs.'
          );
        } else if (isSavePrintCopy) {
          triggerViolation(
            'STRICT WARNING: Printing, saving, or copying protected course materials and PDFs is strictly prohibited.'
          );
        } else {
          triggerViolation(
            'STRICT WARNING: Developer tools / inspection is blocked while viewing protected classes and PDFs.'
          );
        }
      }
    };

    // Detect Android/mobile 3-finger or multi-finger screenshot swipe gestures
    const handleTouchGuard = (e: TouchEvent) => {
      if (e.touches && e.touches.length >= 3) {
        e.preventDefault();
        e.stopPropagation();
        triggerViolation(
          'STRICT WARNING: Multi-finger mobile screenshot gesture blocked while viewing protected classes & PDFs.'
        );
      }
    };

    // Guard browser getDisplayMedia tab/window capture APIs
    const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    const originalGetDisplayMedia = mediaDevices?.getDisplayMedia?.bind(mediaDevices);
    if (mediaDevices && originalGetDisplayMedia) {
      try {
        mediaDevices.getDisplayMedia = async () => {
          triggerViolation(
            'STRICT WARNING: Browser screen recording / screen sharing is blocked on protected Geonixa course pages.'
          );
          throw new DOMException('Screen capture is strictly disabled.', 'NotAllowedError');
        };
      } catch {}
    }

    // Desktop docked DevTools heuristic
    const handleResize = () => {
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) return;
      const widthDiff = window.outerWidth - window.innerWidth;
      const heightDiff = window.outerHeight - window.innerHeight;
      if (widthDiff > 210 || heightDiff > 210) {
        triggerViolation(
          'STRICT WARNING: Close browser Developer Tools or screen overlays to continue viewing protected course materials.'
        );
      }
    };

    // Track whether the page actually held focus, and check visibilitychange/hidden cleanly
    let hadFocus = typeof document !== 'undefined' ? document.hasFocus() : true;
    const focusPoll = setInterval(() => {
      if (document.hasFocus()) {
        hadFocus = true;
      }
      const inOwnIframe = document.activeElement?.tagName === 'IFRAME' && !document.hidden;
      if (document.hidden || (hadFocus && !document.hasFocus() && !inOwnIframe)) {
        pauseAllMedia();
        setIsBlurred(true);
      }
    }, 300);

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('freeze', handlePageHide as EventListener);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('keydown', handleKeyGuard, { capture: true });
    window.addEventListener('keyup', handleKeyGuard, { capture: true });
    window.addEventListener('touchstart', handleTouchGuard, { capture: true, passive: false });
    window.addEventListener('touchmove', handleTouchGuard, { capture: true, passive: false });
    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(focusPoll);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('freeze', handlePageHide as EventListener);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('keydown', handleKeyGuard, { capture: true });
      window.removeEventListener('keyup', handleKeyGuard, { capture: true });
      window.removeEventListener('touchstart', handleTouchGuard, { capture: true });
      window.removeEventListener('touchmove', handleTouchGuard, { capture: true });
      window.removeEventListener('resize', handleResize);
      if (mediaDevices && originalGetDisplayMedia) {
        try {
          mediaDevices.getDisplayMedia = originalGetDisplayMedia;
        } catch {}
      }
    };
  }, [enabled, pauseAllMedia, triggerViolation]);

  if (!enabled) {
    return <>{children}</>;
  }

  if (requireSecureApp) {
    if (isSecureClient === null) {
      return (
        <div className="min-h-screen w-full bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-8 h-8 border-3 border-[#FF5500] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold text-slate-500">
              Verifying Geonixa Secure Player protection...
            </p>
          </div>
        </div>
      );
    }

    if (!isSecureClient) {
      return <AppOnlyGate userEmail={userEmail} />;
    }
  }

  const shieldActive = isBlurred || Boolean(lockedReason);
  const identityLabel = userEmail
    ? `${userEmail}${userId ? ` • ID:${userId.slice(-6)}` : ''}`
    : 'AUTHENTICATED STUDENT';

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
      }}
      onCut={(e) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
      }}
      onDragStart={(e) => e.preventDefault()}
      className="geonixa-protected-stage relative min-h-screen flex flex-col select-none"
      style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' }}
    >
      {/* Hide protected DOM subtree cleanly while blackout shield is active */}
      <div className={shieldActive ? 'opacity-0 invisible pointer-events-none select-none' : 'flex-1 flex flex-col'}>
        {children}
      </div>

      {/* Subtle Forensic Page Watermark Overlay across courses & PDFs */}
      {!shieldActive && (
        <div
          aria-hidden="true"
          className="fixed bottom-20 right-4 lg:bottom-4 lg:right-6 z-30 pointer-events-none select-none px-2.5 py-1 rounded-lg bg-slate-900/75 text-white/90 text-[10px] font-mono font-bold tracking-wide shadow-md backdrop-blur-xs border border-white/10 flex items-center gap-1.5"
        >
          <Lock className="w-3 h-3 text-[#FF5500]" />
          <span>PROTECTED • {identityLabel}</span>
        </div>
      )}

      {/* Full-Viewport Strict Security Blackout Curtain */}
      {shieldActive && (
        <div className="fixed inset-0 z-[9999] bg-black text-white flex flex-col items-center justify-center p-6 text-center select-none">
          <div className="max-w-md w-full bg-[#111111] border border-red-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-400">
              {lockedReason ? <ShieldAlert className="w-7 h-7" /> : <EyeOff className="w-7 h-7" />}
            </div>

            <div className="space-y-1.5">
              <span className="inline-block px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-[10px] font-black uppercase tracking-widest text-red-300">
                Strict Security Policy {violationCount > 0 ? `• Warning #${violationCount}` : ''}
              </span>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                Screenshots &amp; Screen Recording Blocked
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                {lockedReason ||
                  'Course content, PDFs, and class videos are hidden while this window is unfocused or capture tools are active.'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono text-white/70 break-all">
              Account Tracked: {identityLabel}
            </div>

            {lockedReason ? (
              <button
                type="button"
                onClick={() => {
                  setLockedReason(null);
                  setIsBlurred(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                I Understand — Return to Course
              </button>
            ) : (
              <p className="text-[11px] text-white/50">
                Click back inside the Geonixa window to resume viewing.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
