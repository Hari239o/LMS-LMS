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
  ListVideo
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

  // Settings menu states
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [activeSubMenu, setActiveSubMenu] = useState<'main' | 'speed' | 'quality'>('main');

  // Controls visibility (autohide on inactivity)
  const [showControls, setShowControls] = useState<boolean>(true);
  const hideControlsTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Hover / drag scrub time
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<number>(0);
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);

  // Helper to read the most accurate live duration from <video> or state
  const getLiveDuration = useCallback((): number => {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      return video.duration;
    }
    return Number.isFinite(duration) && duration > 0 ? duration : 0;
  }, [duration]);

  // Restart hide controls timer
  const triggerActivity = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimerRef.current) {
      clearTimeout(hideControlsTimerRef.current);
    }
    if (isPlaying && !settingsOpen && !isScrubbing) {
      hideControlsTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3500);
    }
  }, [isPlaying, settingsOpen, isScrubbing]);

  const syncVideoDuration = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setDuration(video.duration);
      onDurationDetected?.(formatTimeMMSS(video.duration), video.duration);
    }
  }, [onDurationDetected]);

  // Handle WebM duration calculation workaround
  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsBuffering(false);

    if (video.duration === Infinity) {
      // Chrome WebM duration fix: seek to end to read true duration then restore to 0
      video.currentTime = 1e101;
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked);
        const trueDur = video.duration;
        video.currentTime = 0;
        if (Number.isFinite(trueDur) && trueDur > 0) {
          setDuration(trueDur);
          onDurationDetected?.(formatTimeMMSS(trueDur), trueDur);
        }
      };
      video.addEventListener('seeked', onSeeked);
    } else {
      syncVideoDuration();
    }
  }, [onDurationDetected, syncVideoDuration]);

  // Time update and buffer monitoring
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const cur = video.currentTime;
    setCurrentTime(cur);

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

  // Play / Pause toggle
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
      setIsPlaying(false);
    }
    triggerActivity();
  }, [triggerActivity]);

  // Skip backward 10 seconds
  const skipBackward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Math.max(0, video.currentTime - 10);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
    triggerActivity();
  }, [triggerActivity]);

  // Skip forward 10 seconds
  const skipForward = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const liveDur = getLiveDuration();
    const nextTime = liveDur > 0 ? Math.min(liveDur, video.currentTime + 10) : video.currentTime + 10;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
    triggerActivity();
  }, [getLiveDuration, triggerActivity]);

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

  // Pointer & Touch Scrubber Seeking (works smoothly on mobile drag + desktop click/drag)
  const seekToClientX = useCallback((clientX: number, commitToVideo: boolean) => {
    const video = videoRef.current;
    const progressEl = progressContainerRef.current;
    const liveDur = getLiveDuration();
    if (!video || !progressEl || liveDur <= 0) return;

    const rect = progressEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetTime = pos * liveDur;

    setHoverPosition(pos * 100);
    setHoverTime(targetTime);
    if (commitToVideo) {
      video.currentTime = targetTime;
      setCurrentTime(targetTime);
    }
    triggerActivity();
  }, [getLiveDuration, triggerActivity]);

  const handleScrubPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsScrubbing(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    seekToClientX(e.clientX, true);
  }, [seekToClientX]);

  const handleScrubPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const progressEl = progressContainerRef.current;
    const liveDur = getLiveDuration();
    if (!progressEl || liveDur <= 0) return;
    const rect = progressEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverPosition(pos * 100);
    setHoverTime(pos * liveDur);
    if (isScrubbing) {
      seekToClientX(e.clientX, true);
    }
  }, [getLiveDuration, isScrubbing, seekToClientX]);

  const handleScrubPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    e.stopPropagation();
    setIsScrubbing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    seekToClientX(e.clientX, true);
    if (e.pointerType === 'touch') {
      setHoverTime(null);
    }
  }, [isScrubbing, seekToClientX]);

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

  const playedPercent = Number.isFinite(duration) && duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={triggerActivity}
      onTouchStart={triggerActivity}
      onMouseLeave={() => {
        if (isPlaying && !settingsOpen) setShowControls(false);
      }}
      className="relative w-full aspect-video bg-black rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl select-none group max-h-[560px] flex items-center justify-center"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={src}
        autoPlay={autoPlay}
        preload="metadata"
        playsInline
        controlsList="nodownload"
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={syncVideoDuration}
        onCanPlay={() => {
          setIsBuffering(false);
          syncVideoDuration();
        }}
        onSeeked={() => setIsBuffering(false)}
        onSeeking={() => setIsBuffering(true)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => {
          setIsBuffering(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Buffering Spinner */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none z-10">
          <div className="w-14 h-14 border-4 border-white/20 border-t-[#FF5500] rounded-full animate-spin"></div>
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

      {/* Bottom Floating Control Overlay (Image 2 & Image 3 match) */}
      <div
        className={`absolute bottom-0 left-0 right-0 p-2.5 sm:p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-300 z-20 flex flex-col justify-end gap-2 sm:gap-2.5 ${
          showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Full-width Scrubber Bar with generous mobile touch target & pointer drag */}
        <div
          ref={progressContainerRef}
          onPointerDown={handleScrubPointerDown}
          onPointerMove={handleScrubPointerMove}
          onPointerUp={handleScrubPointerUp}
          onPointerCancel={handleScrubPointerUp}
          onPointerLeave={() => {
            if (!isScrubbing) setHoverTime(null);
          }}
          onClick={(e) => e.stopPropagation()}
          className="py-2.5 -my-1.5 cursor-pointer touch-none select-none group/scrubber"
          role="slider"
          aria-label="Seek video timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 0)}
          aria-valuenow={Math.round(currentTime)}
        >
          <div className="relative w-full h-2 sm:h-1.5 sm:group-hover/scrubber:h-2.5 bg-white/30 rounded-full transition-all flex items-center">
            {/* Buffered Progress */}
            <div
              style={{ width: `${Math.min(100, Math.max(0, bufferedPercent))}%` }}
              className="absolute left-0 top-0 bottom-0 bg-white/45 rounded-full pointer-events-none"
            />

            {/* Played Progress */}
            <div
              style={{ width: `${Math.min(100, Math.max(0, playedPercent))}%` }}
              className="absolute left-0 top-0 bottom-0 bg-[#FF5500] rounded-full pointer-events-none"
            />

            {/* Seeker Thumb */}
            <div
              style={{ left: `${Math.min(100, Math.max(0, playedPercent))}%` }}
              className={`absolute -translate-x-1/2 rounded-full bg-white shadow-lg ring-2 ring-[#FF5500] pointer-events-none transition-transform ${
                isScrubbing ? 'w-4 h-4 scale-110' : 'w-3.5 h-3.5 sm:w-3 sm:h-3'
              }`}
            />

            {/* Hover / Drag Timestamp Tooltip */}
            {hoverTime !== null && (
              <div
                style={{ left: `${hoverPosition}%` }}
                className="absolute -top-9 -translate-x-1/2 bg-black/95 backdrop-blur-md text-white text-[11px] font-mono font-bold px-2 py-0.5 rounded-md shadow pointer-events-none border border-white/15 whitespace-nowrap"
              >
                {formatTimeMMSS(hoverTime)}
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
              <span>{formatTimeMMSS(currentTime)}</span>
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
                      {/* Picture-in-picture */}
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
