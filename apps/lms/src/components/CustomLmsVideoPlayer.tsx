'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Settings,
  RotateCcw,
  RotateCw,
  Sliders,
  Gauge,
  FileText,
  PictureInPicture,
  Check,
  ChevronRight,
  ListVideo,
  ShieldAlert,
  RefreshCw
} from 'lucide-react';

export interface CustomLmsVideoPlayerProps {
  src: string;
  title?: string;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onDurationDetected?: (durationFormatted: string, durationSec: number) => void;
  onOpenTranscript?: () => void;
  onOpenChapters?: () => void;
  onEnded?: () => void;
  autoPlay?: boolean;
  protectContent?: boolean;
  watermarkText?: string;
}

export function formatTimeMMSS(sec: number): string {
  if (!sec || isNaN(sec) || !isFinite(sec) || sec < 0) return '0:00';
  const totalSec = Math.floor(sec);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

export default function CustomLmsVideoPlayer({
  src,
  title,
  onTimeUpdate,
  onDurationDetected,
  onOpenTranscript,
  onOpenChapters,
  onEnded,
  autoPlay = true,
  protectContent = true,
  watermarkText,
}: CustomLmsVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressContainerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [bufferedPercent, setBufferedPercent] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<string>('Auto (1080p)');
  const [isCaptionsOn, setIsCaptionsOn] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(true);
  const [hasLoadError, setHasLoadError] = useState<boolean>(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const resumeTimeRef = useRef<number>(0);
  const autoRetryCountRef = useRef<number>(0);
  const autoRetryTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    resumeTimeRef.current = 0;
    autoRetryCountRef.current = 0;
    return () => {
      if (autoRetryTimerRef.current) clearTimeout(autoRetryTimerRef.current);
    };
  }, [src]);

  // Content protection (anti-screenshot / anti-screen-recording blackout shield + watermark)
  const [securityShieldReason, setSecurityShieldReason] = useState<string | null>(null);
  const [privacyCurtain, setPrivacyCurtain] = useState<boolean>(false);
  const [watermarkSlot, setWatermarkSlot] = useState<number>(0);

  // Settings menu states
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [activeSubMenu, setActiveSubMenu] = useState<'main' | 'speed' | 'quality'>('main');

  // Controls visibility (autohide on inactivity)
  const [showControls, setShowControls] = useState<boolean>(true);
  const hideControlsTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Hover & pointer scrub state
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<number>(0);
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  const [scrubTime, setScrubTime] = useState<number>(0);
  const isScrubbingRef = useRef<boolean>(false);
  const scrubTimeRef = useRef<number>(0);

  // Restart hide controls timer
  const triggerActivity = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimerRef.current) {
      clearTimeout(hideControlsTimerRef.current);
    }
    if (isPlaying && !settingsOpen && !isScrubbingRef.current) {
      hideControlsTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3500);
    }
  }, [isPlaying, settingsOpen]);

  // Read true duration once available without triggering an EOF 1e101 seek that stalls initial playback
  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsBuffering(false);

    if (resumeTimeRef.current > 1 && Number.isFinite(video.duration) && resumeTimeRef.current < video.duration - 1) {
      try {
        video.currentTime = resumeTimeRef.current;
      } catch {}
    }

    if (Number.isFinite(video.duration) && video.duration > 0) {
      setDuration(video.duration);
      onDurationDetected?.(formatTimeMMSS(video.duration), video.duration);
    } else if (video.seekable && video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) {
        setDuration(end);
        onDurationDetected?.(formatTimeMMSS(end), end);
      }
    }
  }, [onDurationDetected]);

  // Time update and buffer monitoring
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const cur = video.currentTime;
    if (Number.isFinite(cur) && cur > 0) {
      resumeTimeRef.current = cur;
    }
    if (!isScrubbingRef.current) {
      setCurrentTime(cur);
    }

    if (Number.isFinite(video.duration) && video.duration > 0) {
      setDuration(video.duration);
      onTimeUpdate?.(cur, video.duration);
    } else {
      onTimeUpdate?.(cur, 0);
    }

    // Update buffer progress
    if (video.buffered.length > 0 && Number.isFinite(video.duration) && video.duration > 0) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      setBufferedPercent((bufferedEnd / video.duration) * 100);
    }
  }, [onTimeUpdate]);

  // Track whether user explicitly paused so autoPlay/onCanPlay resumes immediately on initial load
  const userPausedRef = useRef<boolean>(false);

  // Play / Pause toggle
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      userPausedRef.current = false;
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
    triggerActivity();
  }, [triggerActivity]);

  // Skip backward 10 seconds
  const skipBackward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, video.currentTime - 10);
    triggerActivity();
  }, [triggerActivity]);

  // Skip forward 10 seconds
  const skipForward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const maxDur = Number.isFinite(video.duration) ? video.duration : Infinity;
    video.currentTime = Math.min(maxDur, video.currentTime + 10);
    triggerActivity();
  }, [triggerActivity]);

  // Volume & Mute control
  const handleVolumeChange = useCallback((newVol: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = newVol;
    setVolume(newVol);
    setIsMuted(newVol === 0);
    video.muted = newVol === 0;
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      video.muted = false;
      video.volume = volume > 0 ? volume : 1;
      setIsMuted(false);
      if (volume === 0) setVolume(1);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Speed selection
  const changeSpeed = useCallback((spd: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = spd;
    setPlaybackSpeed(spd);
    setActiveSubMenu('main');
    setSettingsOpen(false);
  }, []);

  // Picture in picture toggle
  const togglePip = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {
      // PIP failed or not supported
    }
    setSettingsOpen(false);
  }, []);

  // Scrubber seeking (works seamlessly on mouse click, mouse drag, and mobile touch drag)
  const getEffectiveDuration = useCallback((): number => {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      return video.duration;
    }
    if (Number.isFinite(duration) && duration > 0) {
      return duration;
    }
    if (video && video.seekable && video.seekable.length > 0) {
      const end = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) return end;
    }
    return 0;
  }, [duration]);

  const computeTimeFromClientX = useCallback((clientX: number): { time: number; percent: number } | null => {
    const progressEl = progressContainerRef.current;
    const effectiveDur = getEffectiveDuration();
    if (!progressEl || effectiveDur <= 0) return null;
    const rect = progressEl.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return { time: pos * effectiveDur, percent: pos * 100 };
  }, [getEffectiveDuration]);

  const commitSeekTime = useCallback((targetTime: number) => {
    const video = videoRef.current;
    if (!video) return;
    const effectiveDur = getEffectiveDuration();
    const clamped = effectiveDur > 0 ? Math.max(0, Math.min(effectiveDur, targetTime)) : Math.max(0, targetTime);
    try {
      if (typeof video.fastSeek === 'function' && isScrubbingRef.current) {
        video.fastSeek(clamped);
      } else {
        video.currentTime = clamped;
      }
    } catch {
      video.currentTime = clamped;
    }
    setCurrentTime(clamped);
    triggerActivity();
  }, [getEffectiveDuration, triggerActivity]);

  const handleScrubPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const calc = computeTimeFromClientX(e.clientX);
    if (!calc) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    isScrubbingRef.current = true;
    scrubTimeRef.current = calc.time;
    setIsScrubbing(true);
    setScrubTime(calc.time);
    setHoverPosition(calc.percent);
    setHoverTime(calc.time);
    commitSeekTime(calc.time);
  }, [computeTimeFromClientX, commitSeekTime]);

  const handleScrubPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const calc = computeTimeFromClientX(e.clientX);
    if (!calc) return;
    setHoverPosition(calc.percent);
    setHoverTime(calc.time);
    if (isScrubbingRef.current) {
      e.stopPropagation();
      scrubTimeRef.current = calc.time;
      setScrubTime(calc.time);
    }
  }, [computeTimeFromClientX]);

  const handleScrubPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    e.stopPropagation();
    const calc = computeTimeFromClientX(e.clientX);
    const finalTime = calc ? calc.time : scrubTimeRef.current;
    isScrubbingRef.current = false;
    setIsScrubbing(false);
    setHoverTime(null);
    commitSeekTime(finalTime);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}
  }, [computeTimeFromClientX, commitSeekTime]);

  const handleScrubPointerCancel = useCallback(() => {
    if (!isScrubbingRef.current) return;
    isScrubbingRef.current = false;
    setIsScrubbing(false);
    setHoverTime(null);
  }, []);

  // Anti-screenshot, anti-screen-recording, focus blackout & forensic watermark rotation
  useEffect(() => {
    if (!protectContent) return;

    const triggerSecurityLock = (reason: string) => {
      const video = videoRef.current;
      if (video && !video.paused) {
        video.pause();
      }
      setIsPlaying(false);
      setSecurityShieldReason(reason);
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText('Protected Geonixa Academy Video').catch(() => {});
        }
      } catch {}
    };

    const handleVisibility = () => {
      if (document.hidden) {
        const video = videoRef.current;
        if (video && !video.paused) video.pause();
        setIsPlaying(false);
        setPrivacyCurtain(true);
      } else {
        setPrivacyCurtain(false);
      }
    };

    const handleWindowBlur = () => {
      setTimeout(() => {
        if (document.activeElement?.tagName === 'IFRAME' && !document.hidden) return;
        const video = videoRef.current;
        if (video && !video.paused) video.pause();
        setIsPlaying(false);
        setPrivacyCurtain(true);
      }, 0);
    };

    const handleWindowFocus = () => {
      setPrivacyCurtain(false);
    };

    const handleCaptureKey = (e: KeyboardEvent) => {
      const key = (e.key || '').toLowerCase();
      const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44;
      const isWinKey = !isMac && (e.key === 'Meta' || e.key === 'OS' || e.code === 'MetaLeft' || e.code === 'MetaRight');
      const isWinSnip = (e.metaKey || e.ctrlKey) && e.shiftKey && ['s', 'r'].includes(key);
      const isWinRecordOrGameBar = (e.metaKey && ['g', 'r'].includes(key)) || (e.altKey && ['r', 'f9', 'f10'].includes(key));
      const isMacCapture = e.metaKey && e.shiftKey && ['3', '4', '5', '6'].includes(key);
      const isPrintOrSave = (e.ctrlKey || e.metaKey) && ['p', 's', 'u'].includes(key);
      const isDevTools =
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key));

      if (isWinKey) {
        // Pre-emptively hide video frame the moment Windows key is touched (catches Win+G, Win+Alt+R, Win+Shift+S)
        const video = videoRef.current;
        if (video && !video.paused) video.pause();
        setIsPlaying(false);
        setPrivacyCurtain(true);
      }

      if (isPrintScreen || isWinSnip || isWinRecordOrGameBar || isMacCapture || isPrintOrSave || isDevTools) {
        e.preventDefault();
        e.stopPropagation();
        triggerSecurityLock(
          isPrintScreen || isWinSnip || isWinRecordOrGameBar || isMacCapture
            ? 'Screenshots & screen capture are blocked during class playback.'
            : 'Saving, printing, or inspecting protected class video is disabled.'
        );
      }
    };

    // Guard against browser getDisplayMedia tab/screen recording attempts
    const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    const originalGetDisplayMedia = mediaDevices?.getDisplayMedia?.bind(mediaDevices);
    if (mediaDevices && originalGetDisplayMedia) {
      try {
        mediaDevices.getDisplayMedia = async () => {
          triggerSecurityLock('Screen recording is disabled while watching protected classes.');
          throw new DOMException('Screen capture is disabled for protected course videos.', 'NotAllowedError');
        };
      } catch {}
    }

    // Catch capture overlays only after document has held focus (avoids false blackout on initial load)
    let hadFocus = typeof document !== 'undefined' ? document.hasFocus() : true;
    const focusPoll = setInterval(() => {
      if (document.hasFocus()) {
        hadFocus = true;
      }
      const inOwnIframe = document.activeElement?.tagName === 'IFRAME' && !document.hidden;
      if (document.hidden || (hadFocus && !document.hasFocus() && !inOwnIframe)) {
        const video = videoRef.current;
        if (video && !video.paused) video.pause();
        setIsPlaying(false);
        setPrivacyCurtain(true);
      }
    }, 300);

    const handleTouchGuard = (e: TouchEvent) => {
      if (e.touches && e.touches.length >= 3) {
        e.preventDefault();
        e.stopPropagation();
        triggerSecurityLock('Multi-finger screenshot gesture blocked during class playback.');
      }
    };

    const watermarkTimer = setInterval(() => {
      setWatermarkSlot((prev) => (prev + 1) % 6);
    }, 7000);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('keydown', handleCaptureKey, { capture: true });
    window.addEventListener('keyup', handleCaptureKey, { capture: true });
    window.addEventListener('touchstart', handleTouchGuard, { capture: true, passive: false });
    window.addEventListener('touchmove', handleTouchGuard, { capture: true, passive: false });

    return () => {
      clearInterval(focusPoll);
      clearInterval(watermarkTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('keydown', handleCaptureKey, { capture: true });
      window.removeEventListener('keyup', handleCaptureKey, { capture: true });
      window.removeEventListener('touchstart', handleTouchGuard, { capture: true });
      window.removeEventListener('touchmove', handleTouchGuard, { capture: true });
      if (mediaDevices && originalGetDisplayMedia) {
        try {
          mediaDevices.getDisplayMedia = originalGetDisplayMedia;
        } catch {}
      }
    };
  }, [protectContent]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space' || e.code === 'KeyK') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyJ') {
        e.preventDefault();
        skipBackward();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyL') {
        e.preventDefault();
        skipForward();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, skipBackward, skipForward, toggleFullscreen, toggleMute]);

  const displayedTime = isScrubbing ? scrubTime : currentTime;
  const playedPercent = Number.isFinite(duration) && duration > 0 ? Math.max(0, Math.min(100, (displayedTime / duration) * 100)) : 0;
  const effectiveSrc = retryCount > 0 ? `${src}${src.includes('?') ? '&' : '?'}retry=${retryCount}` : src;
  const watermarkPositions = [
    'top-6 left-6',
    'top-6 right-6',
    'top-1/2 left-1/4 -translate-y-1/2',
    'top-1/3 right-1/4',
    'bottom-20 left-6',
    'bottom-20 right-6',
  ];
  const isProtectedShieldActive = protectContent && (privacyCurtain || Boolean(securityShieldReason));

  return (
    <div
      ref={containerRef}
      onMouseMove={triggerActivity}
      onTouchStart={triggerActivity}
      onContextMenu={(e) => protectContent && e.preventDefault()}
      onCopy={(e) => protectContent && e.preventDefault()}
      onCut={(e) => protectContent && e.preventDefault()}
      onDragStart={(e) => protectContent && e.preventDefault()}
      onMouseLeave={() => {
        if (isPlaying && !settingsOpen && !isScrubbing) setShowControls(false);
      }}
      style={
        protectContent
          ? { WebkitTouchCallout: 'none', WebkitUserSelect: 'none', userSelect: 'none' }
          : undefined
      }
      className="geonixa-protected-media relative w-full aspect-video bg-black rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl select-none group max-h-[560px] flex items-center justify-center"
    >
      {/* Video Element (pointer-events blocked directly; clicks handled by protective overlay shield) */}
      <video
        ref={videoRef}
        src={effectiveSrc}
        autoPlay={autoPlay}
        preload={autoPlay ? 'auto' : 'metadata'}
        playsInline
        draggable={false}
        controlsList="nodownload"
        disablePictureInPicture={protectContent}
        disableRemotePlayback={protectContent}
        onContextMenu={(e) => protectContent && e.preventDefault()}
        onDragStart={(e) => protectContent && e.preventDefault()}
        onLoadedMetadata={handleLoadedMetadata}
        onLoadedData={() => {
          setIsBuffering(false);
          setHasLoadError(false);
        }}
        onCanPlay={() => {
          setIsBuffering(false);
          setHasLoadError(false);
          if (autoPlay && !userPausedRef.current && !isProtectedShieldActive && videoRef.current?.paused) {
            videoRef.current.play().catch(() => {});
          }
        }}
        onCanPlayThrough={() => setIsBuffering(false)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => {
          autoRetryCountRef.current = 0;
          setErrorDetail(null);
          setIsBuffering(false);
          setHasLoadError(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onError={async () => {
          const cur = videoRef.current?.currentTime;
          if (typeof cur === 'number' && Number.isFinite(cur) && cur > 0) {
            resumeTimeRef.current = cur;
          }

          // Check whether the endpoint returned a non-transient error (401/403/404)
          let diagnosedMessage: string | null = null;
          let isPermanentPermissionIssue = false;
          if (effectiveSrc.includes('/api/video-stream')) {
            try {
              const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
              const diag = await fetch(effectiveSrc, {
                headers: {
                  Range: 'bytes=0-1',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
              });
              if (diag.status === 401) {
                isPermanentPermissionIssue = true;
                diagnosedMessage = 'Session expired. Please sign in again to watch this class.';
              } else if (diag.status === 403 || diag.status === 404) {
                isPermanentPermissionIssue = true;
                const txt = await diag.text().catch(() => '');
                diagnosedMessage =
                  txt && txt.length < 240
                    ? txt
                    : 'Video file access is restricted or missing on Google Drive. Please notify your Admin/Mentor.';
              } else if (diag.status === 502) {
                const txt = await diag.text().catch(() => '');
                if (txt && txt.length < 240) diagnosedMessage = txt;
              }
            } catch {}
          }

          // Automatically retry transient stream interruptions up to 2 times before showing error UI
          if (!isPermanentPermissionIssue && autoRetryCountRef.current < 2) {
            const nextAttempt = autoRetryCountRef.current + 1;
            autoRetryCountRef.current = nextAttempt;
            setIsBuffering(true);
            setHasLoadError(false);
            if (autoRetryTimerRef.current) clearTimeout(autoRetryTimerRef.current);
            autoRetryTimerRef.current = setTimeout(() => {
              setRetryCount((c) => c + 1);
            }, nextAttempt * 800);
            return;
          }

          setIsBuffering(false);
          setErrorDetail(diagnosedMessage);
          setHasLoadError(true);
        }}
        className={`w-full h-full object-contain pointer-events-none select-none transition-opacity duration-75 ${
          isProtectedShieldActive ? 'opacity-0 invisible' : 'opacity-100 visible'
        }`}
      />

      {/* Transparent Protective Input Shield (blocks mobile long-press save & raw video inspect while supporting play/fullscreen) */}
      <div
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onContextMenu={(e) => protectContent && e.preventDefault()}
        onDragStart={(e) => protectContent && e.preventDefault()}
        className="absolute inset-0 z-10 cursor-pointer select-none"
      />

      {/* Multi-Layer Drifting Forensic Watermark (visible in normal + fullscreen mode) */}
      {protectContent && watermarkText && !isProtectedShieldActive && (
        <>
          <div
            aria-hidden="true"
            className={`absolute ${watermarkPositions[watermarkSlot]} pointer-events-none select-none z-10 px-2.5 py-1 rounded bg-black/25 backdrop-blur-[1px] text-[10px] sm:text-[11px] font-mono font-semibold text-white/55 tracking-wide transition-all duration-1000`}
          >
            {watermarkText}
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none select-none z-10 flex items-center justify-center overflow-hidden"
          >
            <span className="rotate-[-20deg] text-[11px] sm:text-sm font-mono font-bold text-white/15 tracking-widest whitespace-nowrap">
              {watermarkText}
            </span>
          </div>
        </>
      )}

      {/* Buffering Spinner */}
      {isBuffering && !hasLoadError && !isProtectedShieldActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none z-10">
          <div className="w-14 h-14 border-4 border-white/20 border-t-[#FF5500] rounded-full animate-spin"></div>
        </div>
      )}

      {/* Stream Error & Instant Retry Overlay */}
      {hasLoadError && !isProtectedShieldActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 text-white p-4 text-center z-30 gap-3">
          <p className="text-xs sm:text-sm font-semibold text-white/90 max-w-md leading-relaxed">
            {errorDetail || 'Video stream interrupted. Click retry to reconnect immediately.'}
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              autoRetryCountRef.current = 0;
              setErrorDetail(null);
              setHasLoadError(false);
              setIsBuffering(true);
              setRetryCount((c) => c + 1);
            }}
            className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Stream</span>
          </button>
        </div>
      )}

      {/* Anti-Screenshot & Anti-Screen-Recording Blackout Curtain */}
      {isProtectedShieldActive && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 bg-black flex flex-col items-center justify-center text-white p-5 text-center z-40 gap-3 select-none"
        >
          <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-md">
            <h4 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
              Content Protected · Capture Restricted
            </h4>
            <p className="text-xs text-white/70 leading-relaxed">
              {securityShieldReason ||
                'Video playback paused and hidden while window focus left or capture tools were detected.'}
            </p>
          </div>
          {securityShieldReason && (
            <button
              type="button"
              onClick={() => {
                setSecurityShieldReason(null);
                setPrivacyCurtain(false);
                videoRef.current?.play().catch(() => {});
              }}
              className="mt-1 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold cursor-pointer transition-colors"
            >
              Resume Class
            </button>
          )}
        </div>
      )}

      {/* Top Gradient Shadow with Title if available */}
      <div
        className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none transition-opacity duration-300 z-20 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {title && (
          <h4 className="text-white font-extrabold text-sm sm:text-base drop-shadow-md tracking-tight">
            {title}
          </h4>
        )}
      </div>

      {/* Bottom Floating Control Overlay */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 left-0 right-0 p-2.5 sm:p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-300 z-20 flex flex-col justify-end gap-2 sm:gap-2.5 ${
          showControls || !isPlaying || isScrubbing ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Full-width Scrubber Bar with generous touch hit area */}
        <div
          ref={progressContainerRef}
          role="slider"
          aria-label="Seek video"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 0)}
          aria-valuenow={Math.round(displayedTime || 0)}
          onPointerDown={handleScrubPointerDown}
          onPointerMove={handleScrubPointerMove}
          onPointerUp={handleScrubPointerUp}
          onPointerCancel={handleScrubPointerCancel}
          onPointerLeave={() => {
            if (!isScrubbingRef.current) setHoverTime(null);
          }}
          className="py-3 -my-2 cursor-pointer touch-none flex items-center group/scrubber select-none"
        >
          <div className="relative w-full h-1.5 sm:h-2 group-hover/scrubber:h-2.5 bg-white/25 group-hover/scrubber:bg-white/35 rounded-full transition-all flex items-center">
            {/* Buffered Progress */}
            <div
              style={{ width: `${bufferedPercent}%` }}
              className="absolute left-0 top-0 bottom-0 bg-white/40 rounded-full pointer-events-none"
            />

            {/* Played Progress */}
            <div
              style={{ width: `${playedPercent}%` }}
              className="absolute left-0 top-0 bottom-0 bg-[#FF5500] rounded-full pointer-events-none"
            />

            {/* Circular Seeker Knob */}
            <div
              style={{ left: `${playedPercent}%` }}
              className={`absolute -translate-x-1/2 rounded-full bg-white shadow-lg pointer-events-none transition-transform ${
                isScrubbing ? 'w-4 h-4 scale-110 ring-4 ring-[#FF5500]/40' : 'w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/scrubber:scale-125'
              }`}
            />

            {/* Hover / Scrubbing Timestamp Tooltip */}
            {(hoverTime !== null || isScrubbing) && (
              <div
                style={{ left: `${isScrubbing ? playedPercent : hoverPosition}%` }}
                className="absolute -top-9 -translate-x-1/2 bg-black/95 backdrop-blur-md text-white text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg shadow-lg pointer-events-none border border-white/15 whitespace-nowrap"
              >
                {formatTimeMMSS(isScrubbing ? scrubTime : (hoverTime ?? 0))}
              </div>
            )}
          </div>
        </div>

        {/* Floating Controls Bar: Left Pill, Center Chapters, Right Controls Pill */}
        <div className="flex items-center justify-between gap-1 sm:gap-2 text-white">
          {/* LEFT SECTION: Play/Pause Pill, 10s Rewind, 10s Forward, Time */}
          <div className="flex items-center gap-0.5 sm:gap-3 min-w-0">
            {/* Play / Pause Button matching Image 2 & Image 3 */}
            {isPlaying ? (
              <button
                type="button"
                onClick={togglePlay}
                title="Pause (k)"
                className="bg-black/60 hover:bg-black/80 backdrop-blur-md px-2 sm:px-4 py-1 sm:py-2 rounded-full border border-white/15 text-white flex items-center justify-center transition-all cursor-pointer shadow-md active:scale-95 shrink-0 touch-manipulation"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={togglePlay}
                title="Play (k)"
                className="bg-white hover:bg-slate-100 text-black font-extrabold px-2.5 sm:px-5 py-1 sm:py-2 rounded-full flex items-center justify-center gap-1.5 shadow-2xl transition-all cursor-pointer active:scale-95 shrink-0 touch-manipulation"
              >
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span className="text-xs hidden sm:inline">Play</span>
              </button>
            )}

            {/* Rewind 10s Button (10) */}
            <button
              type="button"
              onClick={skipBackward}
              title="Rewind 10s (j)"
              className="p-1 sm:p-2 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-all cursor-pointer relative flex items-center justify-center shrink-0 touch-manipulation"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute text-[7px] sm:text-[8px] font-black -bottom-0.5">10</span>
            </button>

            {/* Forward 10s Button (10) */}
            <button
              type="button"
              onClick={skipForward}
              title="Forward 10s (l)"
              className="p-1 sm:p-2 rounded-full text-white/90 hover:text-white hover:bg-white/15 transition-all cursor-pointer relative flex items-center justify-center shrink-0 touch-manipulation"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute text-[7px] sm:text-[8px] font-black -bottom-0.5">10</span>
            </button>

            {/* Dynamic Time Counter */}
            <div className="text-[10px] sm:text-xs font-mono font-medium text-white/90 tabular-nums px-0.5 sm:px-1 whitespace-nowrap truncate">
              <span>{formatTimeMMSS(displayedTime)}</span>
              <span className="mx-0.5 sm:mx-1 text-white/50">/</span>
              <span>{Number.isFinite(duration) && duration > 0 ? formatTimeMMSS(duration) : '0:00'}</span>
            </div>
          </div>

          {/* CENTER SECTION: Chapters Pill Button matching Image 2 & 3 */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={onOpenChapters || onOpenTranscript}
              className="bg-black/60 hover:bg-black/80 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold text-white/90 border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer hover:border-white/30"
            >
              <ListVideo className="w-4 h-4 text-white/80" />
              <span>Chapters</span>
            </button>
          </div>

          {/* RIGHT SECTION: Sleek Glass Pill with Volume, CC, Speed, Settings, Fullscreen */}
          <div className="relative flex items-center bg-black/70 backdrop-blur-md px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full border border-white/10 text-white shadow-xl gap-1.5 sm:gap-3 shrink-0">
            {/* Volume with expand on hover */}
            <div className="flex items-center gap-1.5 group/vol">
              <button
                type="button"
                onClick={toggleMute}
                title="Mute / Unmute (m)"
                className="text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
                ) : (
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="hidden sm:block w-0 opacity-0 group-hover/vol:w-16 group-hover/vol:opacity-100 transition-all duration-200 h-1 bg-white/30 rounded-full appearance-none accent-white cursor-pointer"
              />
            </div>

            {/* CC Toggle (inline on >= sm; also available inside Settings menu on mobile) */}
            <button
              type="button"
              onClick={() => setIsCaptionsOn(!isCaptionsOn)}
              title="Closed Captions / Subtitles"
              className={`hidden sm:inline-flex px-1.5 py-0.5 rounded text-[10px] font-black border transition-colors cursor-pointer ${
                isCaptionsOn
                  ? 'border-[#FF5500] text-[#FF5500] bg-orange-500/10'
                  : 'border-white/30 text-white/70 hover:text-white hover:border-white/60'
              }`}
            >
              CC
            </button>

            {/* Current Speed Badge (inline on >= sm; also available inside Settings menu on mobile) */}
            <button
              type="button"
              onClick={() => {
                const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
                const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
                changeSpeed(speeds[nextIdx]);
              }}
              title="Playback Speed"
              className="hidden sm:inline-block text-xs font-semibold text-white/80 hover:text-white transition-colors cursor-pointer px-1"
            >
              {playbackSpeed}x
            </button>

            {/* Settings Gear Button (Image 3) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(!settingsOpen);
                  setActiveSubMenu('main');
                }}
                title="Settings"
                className={`p-0.5 sm:p-1 rounded-full text-white/80 hover:text-white transition-all cursor-pointer touch-manipulation ${
                  settingsOpen ? 'text-white rotate-45' : ''
                }`}
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200" />
              </button>

              {/* Floating Settings Menu directly matching Image 3 */}
              {settingsOpen && (
                <div
                  onMouseLeave={() => setSettingsOpen(false)}
                  className="absolute bottom-9 sm:bottom-10 right-0 bg-[#1f1f1f]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-2 w-[min(220px,calc(100vw-48px))] max-h-[140px] sm:max-h-[260px] overflow-y-auto custom-scrollbar text-white text-xs space-y-1 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  {activeSubMenu === 'main' && (
                    <>
                      {/* Picture-in-picture (hidden when content protection is enabled) */}
                      {!protectContent && (
                        <button
                          type="button"
                          onClick={togglePip}
                          className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2.5">
                            <PictureInPicture className="w-4 h-4 text-white/70" />
                            <span className="font-medium">Picture-in-picture</span>
                          </div>
                        </button>
                      )}

                      {/* Subtitles/CC */}
                      <button
                        type="button"
                        onClick={() => setIsCaptionsOn(!isCaptionsOn)}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-4 h-4 border border-white/50 text-[9px] font-black flex items-center justify-center rounded">CC</span>
                          <span className="font-medium">Subtitles/CC</span>
                        </div>
                        <span className="text-[11px] text-white/50 font-semibold">{isCaptionsOn ? 'English' : 'Off'}</span>
                      </button>

                      {/* Quality */}
                      <button
                        type="button"
                        onClick={() => setActiveSubMenu('quality')}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Sliders className="w-4 h-4 text-white/70" />
                          <span className="font-medium">Quality</span>
                        </div>
                        <div className="flex items-center gap-1 text-white/50">
                          <span className="text-[11px] font-semibold">{quality}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </button>

                      {/* Playback speed */}
                      <button
                        type="button"
                        onClick={() => setActiveSubMenu('speed')}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <Gauge className="w-4 h-4 text-white/70" />
                          <span className="font-medium">Playback speed</span>
                        </div>
                        <div className="flex items-center gap-1 text-white/50">
                          <span className="text-[11px] font-semibold">{playbackSpeed === 1 ? 'Normal' : `${playbackSpeed}x`}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </button>

                      {/* Transcript */}
                      <button
                        type="button"
                        onClick={() => {
                          setSettingsOpen(false);
                          onOpenTranscript?.();
                        }}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-white/70" />
                          <span className="font-medium">Transcript</span>
                        </div>
                      </button>
                    </>
                  )}

                  {/* Playback Speed Sub-menu */}
                  {activeSubMenu === 'speed' && (
                    <div className="space-y-0.5">
                      <div
                        onClick={() => setActiveSubMenu('main')}
                        className="p-1.5 text-white/50 font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:text-white border-b border-white/10 pb-2 mb-1"
                      >
                        <span>← Back to Settings</span>
                      </div>
                      {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => changeSpeed(spd)}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-left text-xs"
                        >
                          <span>{spd === 1 ? 'Normal (1x)' : `${spd}x`}</span>
                          {playbackSpeed === spd && <Check className="w-3.5 h-3.5 text-[#FF5500]" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quality Sub-menu */}
                  {activeSubMenu === 'quality' && (
                    <div className="space-y-0.5">
                      <div
                        onClick={() => setActiveSubMenu('main')}
                        className="p-1.5 text-white/50 font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:text-white border-b border-white/10 pb-2 mb-1"
                      >
                        <span>← Back to Settings</span>
                      </div>
                      {['Auto (1080p)', '1080p Ultra HD', '720p HD', '480p SD', '360p'].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setQuality(q);
                            setActiveSubMenu('main');
                            setSettingsOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-left text-xs"
                        >
                          <span>{q}</span>
                          {quality === q && <Check className="w-3.5 h-3.5 text-[#FF5500]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Fullscreen Toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Fullscreen (f)"
              className="text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
