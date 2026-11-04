"use client";
import React from "react";

interface AdminIdBackProps {
  name?: string;
  idNumber?: string;
  issueDate?: string;
  validThrough?: string;
  scopeSummary?: string;
  scopeSubtitle?: string;
}

export default function AdminIdBack({
  name = "Alexander Mercer",
  idNumber = "GNX-ADM-S001",
  issueDate,
  validThrough,
  scopeSummary = "Users, courses & finance",
  scopeSubtitle = "2FA protection · Privileged actions audited",
}: AdminIdBackProps) {
  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const displayValidThrough = validThrough || "Until Leaving GEONIXA";
  return (
    <div
      className="bg-[#fff8f2] border border-[#eacabc] border-solid overflow-clip relative rounded-[12px] w-[360px] h-[650px] font-outfit select-none shadow-xl"
      data-node-id="64:2233"
      data-name="admin-id-back"
    >
      {/* Chamfer corner tab on top right */}
      <div
        className="absolute h-[76px] left-[284px] top-[-1px] w-[75px] bg-[#eacabc] rounded-bl-3xl flex items-start justify-center pt-8"
        data-node-id="64:2283"
        data-name="Chamfer corner tab"
      >
        <span className="font-semibold text-[#965c50] text-[11px] tracking-wider">BACK</span>
      </div>

      {/* Header Logo */}
      <div className="absolute h-[28px] left-[27px] top-[27px] w-[140px] flex items-center" data-node-id="64:2282">
        <span className="font-bold text-[#965c50] tracking-widest text-lg">GEONIXA</span>
      </div>

      {/* Role */}
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#965c50] text-[12px] top-[86px] w-[240px] uppercase tracking-wider" data-node-id="64:2279">
        Admin / Operations Record
      </p>

      {/* Holder Name */}
      <p className="absolute font-bold leading-[1.2] left-[27px] text-[#965c50] text-[30px] top-[114px] w-[240px]" data-node-id="64:2278">
        {name}
      </p>

      {/* Sample ID */}
      <p className="absolute font-normal leading-[1.3] left-[27px] text-[#a36b5d] text-[13px] top-[154px] w-[240px]" data-node-id="64:2277">
        {idNumber} · Sample ID
      </p>

      {/* Divider */}
      <div className="absolute bg-[#eacabc] h-px left-[27px] top-[188px] w-[304px]" />

      {/* Dates with Vertical Rule */}
      <div className="absolute left-[27px] top-[204px] w-[130px]">
        <p className="text-[10px] font-semibold text-[#a36b5d] uppercase tracking-wider">Issued Date</p>
        <p className="text-[14px] font-bold text-[#965c50] mt-1">{displayIssueDate}</p>
      </div>
      <div className="absolute bg-[#eacabc] w-px h-[42px] left-[165px] top-[204px]" />
      <div className="absolute left-[175px] top-[204px] w-[155px]">
        <p className="text-[10px] font-semibold text-[#a36b5d] uppercase tracking-wider">Valid Through</p>
        <p className="text-[12px] font-bold text-[#965c50] mt-1 leading-snug">{displayValidThrough}</p>
      </div>

      {/* Divider */}
      <div className="absolute bg-[#eacabc] h-px left-[27px] top-[266px] w-[304px]" />

      {/* Chamfer Scope Panel */}
      <div className="absolute bg-[#f9e9e1] border border-[#f0d4c7] rounded-tl-xl rounded-bl-xl rounded-tr-3xl rounded-br-xl left-[27px] top-[284px] w-[304px] p-4">
        <p className="text-[10px] font-bold text-[#a36b5d] tracking-wider uppercase">Full Platform</p>
        <p className="text-[19px] font-bold text-[#965c50] mt-1 leading-snug">{scopeSummary}</p>
        <p className="text-[11px] font-medium text-[#a36b5d] mt-2">{scopeSubtitle}</p>
      </div>

      {/* Security Warning Instructions */}
      <p className="absolute font-medium leading-[1.4] left-[27px] text-[#965c50] text-[13px] top-[410px] w-[304px]">
        Keep credentials private. Report loss, review active sessions and notify your platform administrator.
      </p>

      {/* Divider */}
      <div className="absolute bg-[#eacabc] h-px left-[27px] top-[486px] w-[304px]" />

      {/* Return Instructions */}
      <p className="absolute font-normal leading-[1.4] left-[27px] text-[#a36b5d] text-[12px] top-[504px] w-[304px]">
        Lost card? Contact GEONIXA LMS Support or your platform administrator. If found, return to the holder or administrator.
      </p>

      {/* Micro Pattern on right */}
      <div className="absolute right-[28px] top-[566px] flex gap-1.5 text-[#965c50]/50 text-[10px]">
        <span>◇</span><span>◇</span><span>◇</span><span>◇</span><span>◇</span>
      </div>

      {/* Footer disclaimer */}
      <div className="absolute flex flex-col gap-0.5 items-start left-[27px] text-[#a36b5d] text-[10px] top-[604px] w-[304px]">
        <p className="font-semibold text-[#965c50]">SAMPLE / ILLUSTRATIVE ONLY</p>
        <p className="font-normal">Not a working verification or security credential.</p>
      </div>
    </div>
  );
}
