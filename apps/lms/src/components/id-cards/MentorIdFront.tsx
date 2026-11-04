"use client";
import React from "react";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export interface MentorIdFrontProps {
  name?: string;
  title?: string;
  idNumber?: string;
  avatarUrl?: string;
  email?: string;
  issueDate?: string;
  isOfficial?: boolean;
}

export default function MentorIdFront({
  name = "Dr. Sarah Jenkins",
  title = "Lead Mentor",
  idNumber = "GNX-MN-001",
  avatarUrl,
  email,
  issueDate,
  isOfficial = true,
}: MentorIdFrontProps) {
  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const initials = (name || "Mentor")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className="bg-[#fffcf4] border-2 border-[#d5e1ce] border-solid overflow-hidden relative rounded-[24px] w-[360px] h-[650px] shadow-2xl font-['Outfit',sans-serif] select-none text-left"
      data-node-id="64:2144"
      data-name="mentor-id-front"
    >
      {/* Faculty margin decoration on left */}
      <div className="absolute bg-[#e7efe3] h-[444px] left-[-1px] top-[113px] w-[20px] rounded-r-lg border-r border-[#d5e1ce]" />

      {/* Holographic Header Bar */}
      <div className="absolute h-[28px] left-[27px] top-[24px] w-[160px] flex items-center gap-2">
        <span className="font-extrabold text-[#456a50] tracking-widest text-lg">GEONIXA</span>
        <span className="px-1.5 py-0.5 bg-[#e7efe3] text-[#456a50] text-[9px] font-black rounded uppercase tracking-wider">
          FACULTY
        </span>
      </div>

      <div className="absolute right-[24px] top-[24px] flex items-center gap-1 text-[#456a50] text-[11px] font-bold">
        <span>FRONT</span>
      </div>

      <p className="absolute font-bold tracking-wider leading-[1.3] left-[27px] text-[#456a50] text-[16px] top-[66px] uppercase">
        CERTIFIED MENTOR
      </p>

      {/* Arch Portrait */}
      <div className="absolute bg-[#d5e3d1] h-[316px] left-[65px] rounded-bl-[12px] rounded-br-[12px] rounded-tl-[126px] rounded-tr-[126px] top-[96px] w-[240px] shadow-inner" />
      <div className="absolute h-[300px] left-[73px] rounded-bl-[8px] rounded-br-[8px] rounded-tl-[118px] rounded-tr-[118px] top-[104px] w-[224px] overflow-hidden bg-slate-900 flex items-center justify-center border-2 border-[#fffcf4] relative">
        {avatarUrl && avatarUrl.startsWith("http") ? (
          <Image alt={name} className="object-cover" src={avatarUrl} fill sizes="224px" unoptimized />
        ) : avatarUrl && avatarUrl.startsWith("/") ? (
          <Image alt={name} className="object-cover" src={avatarUrl} fill sizes="224px" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2D5A43] via-[#1B3B2B] to-[#0D1F16] flex flex-col items-center justify-center text-white p-4">
            <div className="w-24 h-24 rounded-full bg-white/10 border-2 border-emerald-400/40 flex items-center justify-center text-3xl font-black tracking-wider text-emerald-200 shadow-xl mb-3">
              {initials}
            </div>
            <span className="text-[10px] tracking-widest uppercase font-mono text-emerald-300/80">GEONIXA ID</span>
          </div>
        )}
      </div>

      {/* Admin Verified badge */}
      <div className="absolute right-[30px] top-[420px] flex items-center gap-1.5 bg-[#e7efe3] px-2.5 py-1 rounded-full text-[#456a50] text-[11px] font-bold border border-[#d5e1ce]">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>{isOfficial ? "Official Faculty" : "100% KYC Verified"}</span>
      </div>

      {/* Name and Designation */}
      <div className="absolute left-[27px] top-[452px] w-[304px]">
        <p className="font-extrabold leading-[1.1] text-[#2D5A43] text-[24px] truncate" title={name}>
          {name}
        </p>
        <p className="font-semibold text-[#456a50] text-[14px] mt-1 truncate" title={title}>
          {title}
        </p>
        {email && (
          <p className="text-[11px] text-[#627c62] truncate mt-0.5 font-medium" title={email}>
            {email}
          </p>
        )}
      </div>

      {/* Identifier & Teaching scope */}
      <div className="absolute left-[27px] top-[532px] w-[304px] pt-2 border-t border-[#d5e1ce]/80 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider">Credential ID</p>
          <p className="font-mono font-bold text-[#2D5A43] text-[15px]">{idNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider">Issued Date</p>
          <p className="text-[12px] font-semibold text-[#456a50]">{displayIssueDate}</p>
        </div>
      </div>

      {/* Official Footer Verification Notice */}
      <div className="absolute left-[27px] right-[27px] bottom-[18px] text-[#627c62] text-[10px] leading-tight flex items-center justify-between border-t border-[#d5e1ce] pt-2">
        <div>
          <p className="font-bold text-[#2D5A43]">GEONIXA EDUCATOR RECORD</p>
          <p className="text-[9px] text-slate-500">Verified Teaching Faculty · Profile 100% Validated</p>
        </div>
        <div className="w-6 h-6 rounded bg-[#2D5A43] text-white flex items-center justify-center font-bold text-[10px]">
          ✓
        </div>
      </div>
    </div>
  );
}
