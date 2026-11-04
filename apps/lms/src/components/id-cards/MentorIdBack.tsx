"use client";
import React from "react";

export interface MentorIdBackProps {
  name?: string;
  idNumber?: string;
  issueDate?: string;
  validThrough?: string;
  courseCount?: number;
  courseScope?: string;
  permissions?: string;
  email?: string;
}

export default function MentorIdBack({
  name = "Dr. Sarah Jenkins",
  idNumber = "GNX-MN-001",
  issueDate,
  validThrough,
  courseCount = 4,
  courseScope = "Fullstack Web & AI Architecture",
  permissions = "Teach, publish curriculum, conduct live classes and grade assigned cohorts.",
  email,
}: MentorIdBackProps) {
  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const displayValidThrough = validThrough || "Until Leaving GEONIXA";
  return (
    <div
      className="bg-[#fffcf4] border-2 border-[#d5e1ce] border-solid overflow-hidden relative rounded-[24px] w-[360px] h-[650px] font-['Outfit',sans-serif] select-none shadow-2xl text-left"
      data-node-id="64:2161"
      data-name="mentor-id-back"
    >
      {/* Left Faculty Margin Tab */}
      <div
        className="absolute bg-[#e7efe3] h-[444px] left-[-1px] top-[113px] w-[14px] rounded-r-md border-r border-[#d5e1ce]"
        data-node-id="64:2185"
      />

      {/* Header Logo */}
      <div className="absolute h-[28px] left-[27px] top-[24px] w-[160px] flex items-center gap-2">
        <span className="font-extrabold text-[#456a50] tracking-widest text-lg">GEONIXA</span>
        <span className="px-1.5 py-0.5 bg-[#e7efe3] text-[#456a50] text-[9px] font-black rounded uppercase tracking-wider">
          FACULTY
        </span>
      </div>

      {/* Top right "BACK" label */}
      <div className="absolute right-[24px] top-[24px] text-[#456a50] text-[11px] font-bold">
        <span>BACK</span>
      </div>

      {/* Role Tag */}
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#456a50] text-[12px] top-[66px] w-[304px] uppercase tracking-wider">
        Mentor / Teaching Record
      </p>

      {/* Holder Name */}
      <p className="absolute font-extrabold leading-[1.1] left-[27px] text-[#2D5A43] text-[24px] top-[90px] w-[304px] truncate" title={name}>
        {name}
      </p>

      {/* Official ID */}
      <p className="absolute font-mono font-semibold text-[#627c62] text-[12px] top-[122px] left-[27px] w-[304px]">
        {idNumber} · Verified Credential
      </p>

      {/* Divider */}
      <div className="absolute bg-[#d5e1ce] h-px left-[27px] top-[148px] w-[304px]" />

      {/* Issue Dates */}
      <div className="absolute left-[27px] top-[158px] w-[130px]">
        <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider">Issued Date</p>
        <p className="text-[13px] font-bold text-[#2D5A43] mt-0.5">{displayIssueDate}</p>
      </div>
      <div className="absolute left-[165px] top-[158px] w-[165px]">
        <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider">Valid Through</p>
        <p className="text-[12px] font-bold text-[#2D5A43] mt-0.5 leading-snug">{displayValidThrough}</p>
      </div>

      {/* QR Code & Verification Block */}
      <div className="absolute left-[27px] top-[214px] w-[304px] bg-[#f3f7f0] border border-[#dce8d8] rounded-[16px] p-3 flex items-center gap-3">
        {/* Verification QR Representation */}
        <div className="w-[72px] h-[72px] bg-white p-1 rounded-xl border border-[#cbdec6] flex items-center justify-center shrink-0 shadow-sm">
          <svg className="w-full h-full text-[#2D5A43]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm-2 10h8v8H2v-8zm2 2v4h4v-4H4zm10-14h8v8h-8V2zm2 2v4h4V4h-4zm2 14v4h4v-4h-4zm-2-4h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h-2v2h2v-2zm4 2h2v2h-2v-2zM5 5h2v2H5V5zm0 12h2v2H5v-2zm12-12h2v2h-2V5z"/>
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#2D5A43] uppercase tracking-wide">Digital Security Badge</p>
          <p className="text-[11px] text-[#456a50] leading-snug mt-0.5 font-medium truncate">
            {email || `${idNumber.toLowerCase()}@faculty.geonixa.com`}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black rounded uppercase tracking-wider">
            Active · 100% KYC Approved
          </span>
        </div>
      </div>

      {/* Teaching Permissions */}
      <div className="absolute left-[27px] top-[320px] w-[304px]">
        <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider">Teaching Scope & Domain</p>
        <p className="text-[12px] font-semibold text-[#2D5A43] mt-1 leading-snug">
          {courseScope} {courseCount ? `(${courseCount} Modules)` : ''}
        </p>
        
        <p className="text-[10px] font-bold text-[#627c62] uppercase tracking-wider mt-3">Teaching Permissions</p>
        <p className="text-[11px] font-medium text-[#456a50] leading-snug mt-1">{permissions}</p>
      </div>

      {/* Divider */}
      <div className="absolute bg-[#d5e1ce] h-px left-[27px] top-[460px] w-[304px]" />

      {/* Return Instructions */}
      <div className="absolute left-[27px] top-[472px] w-[304px] space-y-1">
        <p className="font-bold text-[#2D5A43] text-[11px]">GEONIXA ACADEMIC OPERATIONS</p>
        <p className="text-[#627c62] text-[11px] leading-relaxed">
          This digital credential is tied to active GEONIXA curriculum authorization. If found or lost, contact security@geonixa.com.
        </p>
      </div>

      {/* Footer disclaimer */}
      <div className="absolute left-[27px] right-[27px] bottom-[18px] pt-2 border-t border-[#d5e1ce] text-[#627c62] text-[10px] flex items-center justify-between">
        <p className="font-bold text-[#2D5A43]">OFFICIAL GEONIXA CREDENTIAL</p>
        <span className="font-mono text-[9px]">SEC-AUTH-2026</span>
      </div>
    </div>
  );
}
