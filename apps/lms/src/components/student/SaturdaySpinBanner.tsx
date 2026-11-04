"use client";
import React, { useState, useEffect, useCallback } from "react";
import { 
  Sparkles, 
  Gift, 
  X, 
  Copy, 
  Check, 
  Users, 
  UserPlus, 
  BookOpen, 
  ShieldAlert, 
  Clock3, 
  CheckCircle2, 
  Headphones, 
  Tag
} from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

interface SpinSlice {
  id: string;
  label: string;
  discount: number;
  code: string;
  color: string;
  probabilityWeight: number;
  type: string;
  badge?: string;
}

interface CourseOption {
  id: string;
  title: string;
  price: number;
  halfPrice: number;
}

export interface AwardedGift {
  giftId: string;
  title: string;
  code: string;
  giftType: string;
  awardedAt: number;
  leadId?: string;
  friendName?: string;
  courseTitle?: string;
  note?: string;
}

export interface ReferredFriend {
  leadId: string;
  friendName: string;
  friendEmail?: string;
  friendPhone: string;
  courseTitle: string;
  halfPrice: number;
  discountCode: string;
  status: 'NEW_LEAD' | 'CONTACTED' | 'COURSE_PURCHASED' | 'DISQUALIFIED';
  bonusAwarded?: boolean;
  createdAt: number;
}

interface SpinWheelData {
  isLive: boolean;
  isSaturday: boolean;
  config: {
    bannerHeadline: string;
    bannerSubtext: string;
    offerValidityHours: number;
    slices: SpinSlice[];
    maxSpinsPerUser: number;
  };
  spinsUsed: number;
  spinsLeft: number;
  totalAllowedSpins: number;
  bonusSpins: number;
  hasSpunToday: boolean;
  isRevoked?: boolean;
  revokeType?: 'PERMANENT' | 'TEMPORARY' | null;
  revokeMessage?: string;
  awardedGifts?: AwardedGift[];
  referredFriends?: ReferredFriend[];
  previousClaims?: Array<{
    code: string;
    label: string;
    discount: number;
    claimedAt: number;
  }>;
  courses?: CourseOption[];
}

export default function SaturdaySpinBanner() {
  const [data, setData] = useState<SpinWheelData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winningSlice, setWinningSlice] = useState<SpinSlice | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedGiftCode, setCopiedGiftCode] = useState<string | null>(null);
  const [, setClaimCode] = useState<string | null>(null);

  // Referral Modal / Drawer State
  const [referralOpen, setReferralOpen] = useState(false);
  const [activeReferralTab, setActiveReferralTab] = useState<'refer' | 'status'>('refer');
  const [friendName, setFriendName] = useState("");
  const [friendPhone, setFriendPhone] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [submittingReferral, setSubmittingReferral] = useState(false);
  const [referralSuccessMsg, setReferralSuccessMsg] = useState<string | null>(null);

  const fetchStatus = useCallback(() => {
    fetch("/api/student/spin-wheel")
      .then((res) => res.json())
      .then((json) => {
        if (json && !json.error) {
          setData(json);
          if (json.courses && json.courses.length > 0 && !selectedCourseId) {
            setSelectedCourseId(json.courses[0].id);
          }
        }
      })
      .catch((err) => console.warn("Spin wheel fetch error:", err));
  }, [selectedCourseId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  if (!data || !data.isLive) {
    return null;
  }

  const slices = data.config.slices || [];
  const numSlices = slices.length || 8;
  const sliceAngle = 360 / numSlices;
  const courses = data.courses || [
    { id: "c1", title: "JAVA Full Stack Track", price: 4999, halfPrice: 2499 },
    { id: "c2", title: "Python Data Science Track", price: 4999, halfPrice: 2499 },
  ];
  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const isRevoked = Boolean(data.isRevoked);

  const handleSpin = async () => {
    if (isSpinning || isRevoked || data.spinsLeft <= 0) {
      if (data.spinsLeft <= 0) {
        setReferralOpen(true);
      }
      return;
    }

    setIsSpinning(true);
    setWinningSlice(null);

    try {
      const res = await fetch("/api/student/spin-wheel", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const result = await res.json();

      if (res.status === 403) {
        setIsSpinning(false);
        fetchStatus();
        return;
      }

      if (res.status === 429 || result.needsReferral) {
        setIsSpinning(false);
        setReferralOpen(true);
        return;
      }

      let targetSliceIndex = 0;
      if (result && result.winningSlice) {
        targetSliceIndex = slices.findIndex((s) => s.id === result.winningSlice.id);
        if (targetSliceIndex === -1) targetSliceIndex = 0;
        setClaimCode(result.winningSlice.code);
      } else {
        targetSliceIndex = Math.floor(Math.random() * numSlices);
        setClaimCode(slices[targetSliceIndex]?.code || "SATSPIN20");
      }

      // 5 full loops + target alignment
      const extraSpins = 5 * 360;
      const sliceCenter = targetSliceIndex * sliceAngle + sliceAngle / 2;
      const targetDegree = rotation + extraSpins + (360 - sliceCenter) + 270;

      setRotation(targetDegree);

      setTimeout(() => {
        setIsSpinning(false);
        const won = slices[targetSliceIndex] || result.winningSlice;
        setWinningSlice(won);
        setData((prev) => {
          if (!prev) return prev;
          const newSpinsLeft = Math.max(0, (result.spinsLeft ?? prev.spinsLeft - 1));
          return {
            ...prev,
            spinsUsed: (prev.spinsUsed || 0) + 1,
            spinsLeft: newSpinsLeft,
            hasSpunToday: newSpinsLeft <= 0,
          };
        });
      }, 3500);
    } catch {
      // Fallback
      const randomIndex = Math.floor(Math.random() * numSlices);
      const targetDegree = rotation + 5 * 360 + (360 - (randomIndex * sliceAngle + sliceAngle / 2)) + 270;
      setRotation(targetDegree);
      setTimeout(() => {
        setIsSpinning(false);
        setWinningSlice(slices[randomIndex]);
        setClaimCode(slices[randomIndex]?.code || "SATSPIN20");
        setData((prev) => (prev ? { ...prev, spinsLeft: Math.max(0, prev.spinsLeft - 1) } : prev));
      }, 3500);
    }
  };

  const handleFriendReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim() || !friendPhone.trim()) return;

    setSubmittingReferral(true);
    setReferralSuccessMsg(null);

    try {
      const res = await fetch("/api/student/spin-wheel/refer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          friendName: friendName.trim(),
          friendPhone: friendPhone.trim(),
          friendEmail: friendEmail.trim(),
          courseId: selectedCourse.id,
          courseTitle: selectedCourse.title,
          coursePrice: selectedCourse.price,
        }),
      });

      if (res.ok) {
        setReferralSuccessMsg(
          `🎉 Lead registered! Our backend counseling team will call ${friendName} (${friendPhone}) with the 50% OFF (₹${selectedCourse.halfPrice}) deal on ${selectedCourse.title}. Once enrolled, your bonus spin + special gift will be unlocked by Admin!`
        );

        // Add to local referred list
        const newRef: ReferredFriend = {
          leadId: 'ref_' + Date.now(),
          friendName: friendName.trim(),
          friendPhone: friendPhone.trim(),
          friendEmail: friendEmail.trim(),
          courseTitle: selectedCourse.title,
          halfPrice: selectedCourse.halfPrice,
          discountCode: `HALF50-${friendName.trim().toUpperCase().slice(0, 4)}`,
          status: 'NEW_LEAD',
          bonusAwarded: false,
          createdAt: Date.now(),
        };

        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            referredFriends: [newRef, ...(prev.referredFriends || [])],
          };
        });

        // Clear form
        setFriendName("");
        setFriendPhone("");
        setFriendEmail("");

        setTimeout(() => {
          setActiveReferralTab('status');
          setReferralSuccessMsg(null);
        }, 4000);
      }
    } catch (err) {
      console.error("Referral failed:", err);
    } finally {
      setSubmittingReferral(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyGiftCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedGiftCode(code);
    setTimeout(() => setCopiedGiftCode(null), 2000);
  };

  const totalGiftsCount = (data.awardedGifts?.length || 0);
  const totalReferralsCount = (data.referredFriends?.length || 0);

  return (
    <>
      {/* Dynamic Announcement Banner */}
      {isRevoked ? (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 p-4 sm:p-5 text-white shadow-lg border border-rose-500/30 mb-6">
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-rose-500/40 text-rose-400">
                <ShieldAlert size={26} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-black uppercase tracking-wider border border-rose-500/30 flex items-center gap-1">
                    Spins Suspended ({data.revokeType === 'PERMANENT' ? 'Permanent' : 'Temporary'})
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-black tracking-tight mt-1 text-rose-100">
                  Spin privileges are currently paused by administration.
                </h4>
                <p className="text-xs text-rose-300/80 mt-0.5">
                  Reason: {data.revokeMessage || 'Administrative policy review'}. You can still view your referral rewards.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setIsOpen(true);
                setActiveReferralTab('status');
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all shrink-0 flex items-center gap-2 cursor-pointer border border-slate-700"
            >
              <span>View Referrals &amp; Status</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 via-amber-500 to-rose-600 p-4 sm:p-5 text-white shadow-lg shadow-orange-500/20 border border-orange-400/30 mb-6">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 text-white shadow-inner animate-pulse">
                <Gift size={26} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-white/25 text-[11px] font-black uppercase tracking-wider backdrop-blur-sm border border-white/20 flex items-center gap-1">
                    <Sparkles size={12} className="text-yellow-300" />
                    {data.config.bannerHeadline || "Saturday Special Wheel"}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-900/40 text-[10px] font-bold text-amber-200">
                    {data.spinsLeft > 0 ? `${data.spinsLeft} Free Spins Ready` : "Refer for More Spins"}
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-black tracking-tight mt-1">
                  2 Free Spins for Every Student! Refer friends for 50% course fee discounts &amp; unlock bonus spins + gifts!
                </h4>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-white text-orange-600 hover:bg-orange-50 font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles size={16} />
              <span>{data.spinsLeft > 0 ? `Spin Wheel (${data.spinsLeft} Left)` : "Open Wheel"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Full-Screen Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-3xl border border-slate-800 p-5 sm:p-8 shadow-2xl my-auto text-white max-h-[92vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors z-30 cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Revocation Banner if suspended */}
            {isRevoked && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border-2 border-rose-500/40 text-left flex items-start gap-3">
                <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-sm text-rose-300">
                    Wheel Access {data.revokeType === 'PERMANENT' ? 'Permanently Revoked' : 'Temporarily Paused'} by Admin
                  </h4>
                  <p className="text-xs text-rose-200/80 mt-1">
                    <strong>Reason:</strong> {data.revokeMessage || 'Administrative policy review or irregular activity.'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    You cannot spin the wheel currently. To appeal or restore privileges, please contact student support. You can still access your earned gifts &amp; track referrals below.
                  </p>
                </div>
              </div>
            )}

            {/* Header with 2-Spin Counter */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-2">
                <Sparkles size={14} />
                <span>Saturday Special Wheel of Fortune</span>
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                <span className="text-amber-300 font-extrabold">{data.spinsLeft} / {data.totalAllowedSpins} Spins Available</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Spin &amp; Win Special Offer</h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl mx-auto">
                Every student gets 2 free spins! When you want more spins, refer your friends: they pay only <strong>half the course price (50% OFF)</strong> and our backend team contacts them. Once they enroll, admin unlocks your <strong>+1 bonus spin &amp; special gift</strong>!
              </p>
            </div>

            {/* Unified Mascot + Wheel Stage */}
            <div className="w-full flex flex-col items-center justify-center mb-6">
              
              {/* Dynamic Speech Bubble */}
              <div className="relative z-30 mb-2">
                <AnimatePresence mode="wait">
                  {isRevoked ? (
                    <motion.div
                      key="revoked-bubble"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="px-4 py-2 bg-rose-700 text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                    >
                      <ShieldAlert size={14} />
                      <span>Spin access is currently suspended. Check your referrals &amp; gifts below!</span>
                    </motion.div>
                  ) : isSpinning ? (
                    <motion.div
                      key="spin-bubble"
                      initial={{ scale: 0.8, opacity: 0, y: 10 }}
                      animate={{ scale: [1, 1.06, 1], opacity: 1, y: 0 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ repeat: Infinity, duration: 0.8 }}
                      className="px-4 py-2 bg-[#FF5500] text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                    >
                      <Sparkles size={14} className="fill-current animate-spin" />
                      <span>⚡ WHOOSH! Full power spin!</span>
                    </motion.div>
                  ) : winningSlice ? (
                    <motion.div
                      key="win-bubble"
                      initial={{ scale: 0.6, opacity: 0, y: 15 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                    >
                      <span>🎉 BOOM! You won {winningSlice.label}!</span>
                    </motion.div>
                  ) : data.spinsLeft <= 0 ? (
                    <motion.div
                      key="no-spins-bubble"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="px-4 py-2 bg-pink-600 text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                    >
                      <Users size={14} />
                      <span>Used your 2 spins? Refer a friend below for 50% deal &amp; earn gifts!</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle-bubble"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="px-3.5 py-1.5 bg-white text-slate-900 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
                    >
                      <Sparkles size={13} className="text-[#FF5500]" />
                      <span>Click SPIN &amp; watch me spin the wheel! ({data.spinsLeft} spins left)</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Light Illuminated Stage Arena for Mascot & Wheel */}
              <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#F8FAFC] via-white to-[#F1F5F9] rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/20 flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-radial from-amber-400/15 via-transparent to-transparent pointer-events-none blur-xl" />

                {/* Combined Mascot & Wheel */}
                <div className="relative flex items-center justify-center">
                  <div className="absolute -bottom-4 w-[420px] h-8 bg-slate-900/10 rounded-full blur-xl pointer-events-none" />

                  {/* 3D Student Boy Avatar animated with Framer Motion */}
                  <motion.div
                    animate={
                      isSpinning
                        ? {
                            x: [0, -22, 36, 18, 28, 12, 0],
                            y: [0, -8, 8, -6, 6, -2, 0],
                            rotate: [0, -14, 18, 10, -6, 4, 0],
                            scale: [1, 0.97, 1.09, 1.05, 1.02, 1],
                          }
                        : winningSlice
                        ? {
                            y: [0, -38, 0, -18, 0],
                            scale: [1, 1.24, 0.96, 1.1, 1],
                            rotate: [0, -8, 8, -4, 4, 0],
                          }
                        : {
                            y: [0, -5, 0],
                            rotate: [0, 1.2, 0],
                          }
                    }
                    transition={
                      isSpinning
                        ? {
                            duration: 3.5,
                            times: [0, 0.15, 0.35, 0.55, 0.75, 0.9, 1],
                            ease: "easeInOut",
                          }
                        : winningSlice
                        ? {
                            duration: 0.9,
                            ease: "easeOut",
                          }
                        : {
                            repeat: Infinity,
                            duration: 2.8,
                            ease: "easeInOut",
                          }
                    }
                    className="relative z-20 w-40 sm:w-52 h-56 sm:h-68 -mr-10 sm:-mr-14 shrink-0 flex items-end justify-center select-none pointer-events-none"
                  >
                    <div className="relative w-full h-full">
                      <Image
                        src={
                          winningSlice
                            ? "/images/geonixa_boy_win.png"
                            : isSpinning
                            ? "/images/geonixa_boy_spin_action.png"
                            : "/images/geonixa_boy_idle.png"
                        }
                        alt="Geonixa Student Mascot"
                        fill
                        unoptimized
                        className="object-contain object-bottom filter drop-shadow-xl"
                      />
                    </div>
                  </motion.div>

                  {/* The Rotating Wheel Container */}
                  <div className="relative z-10 w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] flex items-center justify-center shrink-0">
                    <motion.div
                      animate={isSpinning ? { rotate: [-18, 18, -18] } : { rotate: 0 }}
                      transition={isSpinning ? { repeat: Infinity, duration: 0.12, ease: "linear" } : {}}
                      className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-slate-900 drop-shadow-md origin-top"
                    />

                    {/* Wheel Disk with Framer Motion */}
                    <motion.div
                      animate={{ rotate: rotation }}
                      transition={{
                        duration: 3.5,
                        ease: [0.12, 0.85, 0.25, 1],
                      }}
                      className="w-full h-full rounded-full relative overflow-hidden shadow-2xl border-4 border-slate-900 bg-white"
                    >
                      <svg viewBox="0 0 200 200" className="w-full h-full">
                        {slices.map((slice, idx) => {
                          const startAngle = idx * sliceAngle;
                          const endAngle = startAngle + sliceAngle;
                          const rad1 = (startAngle * Math.PI) / 180;
                          const rad2 = (endAngle * Math.PI) / 180;
                          const x1 = 100 + 100 * Math.cos(rad1);
                          const y1 = 100 + 100 * Math.sin(rad1);
                          const x2 = 100 + 100 * Math.cos(rad2);
                          const y2 = 100 + 100 * Math.sin(rad2);
                          const midAngle = startAngle + sliceAngle / 2;
                          const textRad = (midAngle * Math.PI) / 180;
                          const tx = 100 + 62 * Math.cos(textRad);
                          const ty = 100 + 62 * Math.sin(textRad);

                          return (
                            <g key={slice.id || idx}>
                              <path
                                d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                                fill={slice.color || "#FF5500"}
                                stroke="#FFFFFF"
                                strokeWidth="1"
                              />
                              <text
                                x={tx}
                                y={ty}
                                fill="#FFFFFF"
                                fontSize="7"
                                fontWeight="900"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                                className="select-none filter drop-shadow"
                              >
                                {slice.label}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </motion.div>

                    {/* Center Knob */}
                    <button
                      onClick={handleSpin}
                      disabled={isSpinning || isRevoked || data.spinsLeft <= 0}
                      className={`absolute z-30 w-16 h-16 sm:w-18 sm:h-18 rounded-full border-4 border-white flex flex-col items-center justify-center font-black text-[11px] uppercase tracking-wider shadow-2xl transition-all cursor-pointer ${
                        isRevoked 
                          ? 'bg-slate-700 text-slate-400 opacity-60 cursor-not-allowed'
                          : isSpinning 
                          ? 'bg-amber-500 text-white animate-pulse'
                          : data.spinsLeft <= 0
                          ? 'bg-pink-600 text-white hover:bg-pink-500'
                          : 'bg-[#FF5500] hover:bg-[#E64D00] text-white hover:scale-105 active:scale-95'
                      }`}
                    >
                      {isRevoked ? (
                        <span>LOCKED</span>
                      ) : isSpinning ? (
                        <span>SPIN...</span>
                      ) : data.spinsLeft <= 0 ? (
                        <span className="text-[9px] leading-tight text-center">REFER FRIENDS</span>
                      ) : (
                        <>
                          <Sparkles size={14} className="mb-0.5" />
                          <span>SPIN</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Winning Result Card */}
            {winningSlice && (
              <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950/80 to-slate-900 border-2 border-emerald-500/50 rounded-2xl text-center mb-6 animate-in zoom-in-95 duration-200">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider">
                  🎉 Congratulations! You Won
                </span>
                <h4 className="text-xl sm:text-2xl font-black text-white mt-1.5">{winningSlice.label}</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Use coupon code at checkout within {data.config.offerValidityHours || 24} hours:
                </p>

                {winningSlice.code && (
                  <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-slate-950 border border-emerald-500/40 rounded-xl">
                    <span className="font-mono font-black text-emerald-400 text-base tracking-widest">
                      {winningSlice.code}
                    </span>
                    <button
                      onClick={() => copyCode(winningSlice.code)}
                      className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-xs"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-center gap-4 text-xs font-bold">
                  {data.spinsLeft > 0 ? (
                    <button
                      onClick={handleSpin}
                      disabled={isSpinning || isRevoked}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles size={14} />
                      <span>Spin Again ({data.spinsLeft} Free Spin Left!)</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setReferralOpen(true);
                        setActiveReferralTab('refer');
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-[#FF5500] to-pink-500 hover:opacity-95 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus size={14} />
                      <span>Refer a Friend for 50% Course Discount &amp; Unlock More Spins!</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Quick Action Buttons Below Wheel */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
              <button
                onClick={() => {
                  setReferralOpen(true);
                  setActiveReferralTab('refer');
                }}
                className="px-4 py-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-300 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <UserPlus size={14} />
                <span>Refer Friend (50% Course Deal)</span>
              </button>

              <button
                onClick={() => {
                  setReferralOpen(true);
                  setActiveReferralTab('status');
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Gift size={14} className="text-amber-400" />
                <span>My Referrals &amp; Won Gifts ({totalReferralsCount + totalGiftsCount})</span>
              </button>
            </div>

            {/* Referral Trigger Bar when Spins are Exhausted */}
            {data.spinsLeft <= 0 && !winningSlice && !isRevoked && (
              <div className="w-full bg-slate-800/80 border border-amber-500/30 rounded-2xl p-5 text-center mb-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-left">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                      Free Spins Completed ({data.spinsUsed}/{data.totalAllowedSpins})
                    </span>
                    <h4 className="text-base font-black text-white mt-1">Want more spins to win instant cash &amp; courses?</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Refer your friend! They pay only <strong>half the course price (50% OFF)</strong>. Our backend counseling team will contact them, and once they enroll, Admin gives your <strong>+1 bonus spin &amp; special gifts</strong>!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setReferralOpen(true);
                      setActiveReferralTab('refer');
                    }}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#FF5500] to-amber-500 hover:opacity-95 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <UserPlus size={16} />
                    <span>Refer Friends (50% Course Deal)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Referral Drawer Modal */}
            {referralOpen && (
              <div className="mt-4 p-5 sm:p-6 bg-slate-800/95 border-2 border-[#FF5500]/50 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black uppercase tracking-wider">
                      Admissions Referral &amp; Reward Portal
                    </span>
                    <h4 className="text-lg font-black text-white mt-1 flex items-center gap-2">
                      <UserPlus size={20} className="text-[#FF5500]" />
                      <span>Referral Pipeline &amp; Won Gifts</span>
                    </h4>
                  </div>
                  <button onClick={() => setReferralOpen(false)} className="text-slate-400 hover:text-white p-1">
                    <X size={18} />
                  </button>
                </div>

                {/* Tabs: Refer vs Status */}
                <div className="flex items-center gap-2 border-b border-slate-700/80 mb-5 pb-2">
                  <button
                    onClick={() => setActiveReferralTab('refer')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeReferralTab === 'refer'
                        ? 'bg-[#FF5500] text-white shadow'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    <UserPlus size={14} />
                    <span>Refer a Friend (50% Off)</span>
                  </button>

                  <button
                    onClick={() => setActiveReferralTab('status')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeReferralTab === 'status'
                        ? 'bg-[#FF5500] text-white shadow'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                  >
                    <Gift size={14} />
                    <span>My Referrals &amp; Won Gifts ({totalReferralsCount + totalGiftsCount})</span>
                  </button>
                </div>

                {/* TAB 1: REFERRAL FORM */}
                {activeReferralTab === 'refer' && (
                  <div>
                    {/* Process Explainer Banner */}
                    <div className="mb-5 p-3.5 bg-slate-900/90 rounded-xl border border-slate-700 text-xs text-slate-300 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#FF5500] text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">1</span>
                        <p><strong>Submit Details:</strong> Send your friend&apos;s contact details &amp; desired track.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">2</span>
                        <p><strong>Counseling Outreach:</strong> Our backend team calls them with the <strong>50% Half Price</strong> deal.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">3</span>
                        <p><strong>Unlock Rewards:</strong> Once enrolled, Admin awards your <strong>bonus spin + gifts</strong>!</p>
                      </div>
                    </div>

                    {referralSuccessMsg ? (
                      <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-center space-y-2">
                        <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                        <p className="text-sm font-black text-white">{referralSuccessMsg}</p>
                        <p className="text-xs text-emerald-300 font-bold">You can track outreach status in the &quot;My Referrals &amp; Won Gifts&quot; tab.</p>
                      </div>
                    ) : (
                      <form onSubmit={handleFriendReferral} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">Friend&apos;s Full Name *</label>
                            <input
                              type="text"
                              required
                              value={friendName}
                              onChange={(e) => setFriendName(e.target.value)}
                              placeholder="e.g. Rahul Sharma"
                              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">Friend&apos;s WhatsApp / Phone *</label>
                            <input
                              type="tel"
                              required
                              value={friendPhone}
                              onChange={(e) => setFriendPhone(e.target.value)}
                              placeholder="e.g. +91 98765 43210"
                              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">Friend&apos;s Email (Optional)</label>
                            <input
                              type="email"
                              value={friendEmail}
                              onChange={(e) => setFriendEmail(e.target.value)}
                              placeholder="e.g. rahul@gmail.com"
                              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-[#FF5500]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">Select Course (Friend Pays Half Price!) *</label>
                            <select
                              value={selectedCourseId}
                              onChange={(e) => setSelectedCourseId(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white font-bold focus:outline-none focus:border-[#FF5500] cursor-pointer"
                            >
                              {courses.map((course) => (
                                <option key={course.id} value={course.id}>
                                  {course.title} (Listed ₹{course.price} ➔ Friend Pays ₹{course.halfPrice})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Price Discount Live Preview Banner */}
                        <div className="p-3 bg-slate-900/90 border border-amber-500/30 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <BookOpen size={16} className="text-[#FF5500]" />
                            <span className="text-xs font-bold text-white">{selectedCourse.title}</span>
                          </div>
                          <div className="text-right">
                            <span className="line-through text-slate-500 text-xs mr-2">₹{selectedCourse.price}</span>
                            <span className="text-sm font-black text-amber-400">Friend Pays Half: ₹{selectedCourse.halfPrice}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setReferralOpen(false)}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold text-xs rounded-xl"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={submittingReferral}
                            className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            <Headphones size={14} />
                            <span>{submittingReferral ? "Registering Lead..." : "Send to Admissions Team & Claim 50% Deal"}</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* TAB 2: MY REFERRALS & REWARDS STATUS */}
                {activeReferralTab === 'status' && (
                  <div className="space-y-6">
                    {/* Awarded Gifts Section */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-extrabold text-sm text-white flex items-center gap-2">
                          <Gift size={16} className="text-amber-400" />
                          <span>Admin Awarded Referral Gifts ({totalGiftsCount})</span>
                        </h5>
                        <span className="text-[11px] text-slate-400">Granted by Admin when friends purchase</span>
                      </div>

                      {data.awardedGifts && data.awardedGifts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {data.awardedGifts.map((gift) => (
                            <div key={gift.giftId} className="p-3.5 bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/30 rounded-xl relative overflow-hidden">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-black uppercase tracking-wider">
                                    Special Reward
                                  </span>
                                  <h6 className="font-bold text-sm text-white mt-1">{gift.title}</h6>
                                  {gift.friendName && (
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                      For referral: <strong className="text-slate-300">{gift.friendName}</strong> ({gift.courseTitle})
                                    </p>
                                  )}
                                  {gift.note && (
                                    <p className="text-[10px] text-slate-400 italic mt-0.5">&ldquo;{gift.note}&rdquo;</p>
                                  )}
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-950 border border-amber-500/30 rounded-lg">
                                    <span className="font-mono text-xs font-black text-amber-300">{gift.code}</span>
                                    <button
                                      onClick={() => copyGiftCode(gift.code)}
                                      className="p-0.5 text-slate-400 hover:text-white"
                                      title="Copy Code"
                                    >
                                      {copiedGiftCode === gift.code ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/60 text-center text-xs text-slate-400">
                          No gifts awarded yet. When your referred friends enroll in a course at 50% discount, the Admin will credit your exclusive gifts and extra spins here!
                        </div>
                      )}
                    </div>

                    {/* Referred Friends Outreach Status */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-extrabold text-sm text-white flex items-center gap-2">
                          <Users size={16} className="text-[#FF5500]" />
                          <span>Referred Friends Pipeline ({totalReferralsCount})</span>
                        </h5>
                        <span className="text-[11px] text-slate-400">Counseling outreach status</span>
                      </div>

                      {data.referredFriends && data.referredFriends.length > 0 ? (
                        <div className="space-y-2.5">
                          {data.referredFriends.map((ref) => {
                            let badgeStyle = "bg-amber-500/20 text-amber-300 border-amber-500/30";
                            let statusText = "Counseling Outreach Pending";
                            let StatusIcon = Clock3;

                            if (ref.status === 'CONTACTED') {
                              badgeStyle = "bg-blue-500/20 text-blue-300 border-blue-500/30";
                              statusText = "In Counseling Discussion";
                              StatusIcon = Headphones;
                            } else if (ref.status === 'COURSE_PURCHASED') {
                              badgeStyle = "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
                              statusText = "Enrolled at 50% OFF (Reward Granted!)";
                              StatusIcon = CheckCircle2;
                            } else if (ref.status === 'DISQUALIFIED') {
                              badgeStyle = "bg-slate-700 text-slate-300 border-slate-600";
                              statusText = "Offer Expired / Closed";
                              StatusIcon = X;
                            }

                            return (
                              <div
                                key={ref.leadId}
                                className="p-3 bg-slate-900/80 border border-slate-700/70 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-white text-sm">{ref.friendName}</span>
                                    <span className="text-slate-400">({ref.friendPhone})</span>
                                  </div>
                                  <p className="text-slate-400">
                                    Course: <span className="text-slate-200 font-semibold">{ref.courseTitle}</span> · 50% Deal: <span className="text-amber-400 font-black">₹{ref.halfPrice}</span>
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${badgeStyle}`}>
                                    <StatusIcon size={12} />
                                    <span>{statusText}</span>
                                  </span>
                                  <div className="px-2 py-0.5 rounded bg-slate-950 font-mono text-[10px] text-slate-400 flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>{ref.discountCode}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/60 text-center text-xs text-slate-400">
                          You haven&apos;t referred any friends yet. Use the &quot;Refer a Friend&quot; tab to send details and unlock 50% course fee discounts for your friends!
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
