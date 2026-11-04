"use client";
import React from "react";

interface StudentIdBackProps {
  name?: string;
  idNumber?: string;
  issueDate?: string;
  validThrough?: string;
  enrolledCourses?: number;
  learningHours?: number;
  certificates?: number;
  streakDays?: number;
}

export default function StudentIdBack({
  name = "Alex Carter",
  idNumber = "GNX-ST-0001",
  issueDate,
  validThrough,
  enrolledCourses = 12,
  learningHours = 148,
  certificates = 5,
  streakDays = 23,
}: StudentIdBackProps) {
  const displayIssueDate = issueDate || new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const displayValidThrough = validThrough || "Until Leaving GEONIXA";
  return (
    <div
      className="bg-[#f8f5ff] border border-[#dcd2ef] border-solid overflow-clip relative rounded-[18px] w-[360px] h-[650px] font-outfit select-none shadow-xl"
      data-node-id="64:2094"
      data-name="student-id-back"
    >
      {/* Top right Paper cut block with "BACK" */}
      <div
        className="absolute bg-[#e9e2fb] h-[145px] left-[277px] top-[-1px] w-[82px] flex items-start justify-center pt-8"
        data-node-id="64:2095"
        data-name="Paper cut block"
      >
        <span className="font-semibold text-[#544480] text-[11px] tracking-wider">BACK</span>
      </div>

      {/* Header Logo */}
      <div className="absolute h-[28px] left-[27px] top-[27px] w-[140px] flex items-center" data-node-id="64:2096">
        <span className="font-bold text-[#544480] tracking-widest text-lg">GEONIXA</span>
      </div>

      {/* Subtitle / Role Tag */}
      <p className="absolute font-semibold leading-[1.3] left-[27px] text-[#544480] text-[12px] top-[80px] w-[240px] uppercase tracking-wider">
        Student / Learning Record
      </p>

      {/* Holder Name */}
      <p className="absolute font-bold leading-[1.2] left-[27px] text-[#544480] text-[30px] top-[108px] w-[240px]">
        {name}
      </p>

      {/* Sample ID */}
      <p className="absolute font-normal leading-[1.3] left-[27px] text-[#736294] text-[13px] top-[148px] w-[240px]">
        {idNumber} · Sample ID
      </p>

      {/* Divider */}
      <div className="absolute bg-[#dcd2ef] h-px left-[27px] top-[182px] w-[304px]" />

      {/* Issue Dates */}
      <div className="absolute left-[27px] top-[198px] w-[130px]">
        <p className="text-[10px] font-semibold text-[#736294] uppercase tracking-wider">Issued Date</p>
        <p className="text-[14px] font-bold text-[#544480] mt-1">{displayIssueDate}</p>
      </div>
      <div className="absolute left-[165px] top-[198px] w-[165px]">
        <p className="text-[10px] font-semibold text-[#736294] uppercase tracking-wider">Valid Through</p>
        <p className="text-[12px] font-bold text-[#544480] mt-1 leading-snug">{displayValidThrough}</p>
      </div>

      {/* Assigned Learning Box */}
      <div className="absolute bg-[#ece6fa] border border-[#d9ceee] rounded-[12px] left-[27px] top-[256px] w-[304px] p-4">
        <p className="text-[10px] font-bold text-[#736294] tracking-wider uppercase">Assigned Learning</p>
        <p className="text-[20px] font-extrabold text-[#544480] mt-1">{enrolledCourses} enrolled courses</p>
        
        <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#dfd5f2]">
          <div>
            <p className="text-[18px] font-bold text-[#544480] leading-none">{learningHours}</p>
            <p className="text-[11px] text-[#736294] mt-0.5">hours</p>
          </div>
          <div>
            <p className="text-[18px] font-bold text-[#544480] leading-none">{certificates}</p>
            <p className="text-[11px] text-[#736294] mt-0.5">certificates</p>
          </div>
          <div>
            <p className="text-[18px] font-bold text-[#544480] leading-none">{streakDays}-day</p>
            <p className="text-[11px] text-[#736294] mt-0.5">streak</p>
          </div>
        </div>
      </div>

      {/* Access Permission Scope + 4x4 dots */}
      <div className="absolute left-[27px] top-[408px] w-[220px]">
        <p className="text-[13px] font-medium text-[#544480] leading-snug">
          Access to assigned, published learning content only.
        </p>
      </div>

      {/* 4x4 Dot matrix */}
      <div className="absolute right-[29px] top-[408px] grid grid-cols-4 gap-2">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#8270c9]/40" />
        ))}
      </div>

      {/* Divider */}
      <div className="absolute bg-[#dcd2ef] h-px left-[27px] top-[480px] w-[304px]" />

      {/* Return instructions */}
      <p className="absolute font-normal leading-[1.4] left-[27px] text-[#736294] text-[12px] top-[496px] w-[304px]">
        Lost card? Contact GEONIXA LMS Support or your platform administrator. If found, return to the holder or administrator.
      </p>

      {/* Footer disclaimer */}
      <div className="absolute flex flex-col gap-0.5 items-start left-[27px] text-[#736294] text-[10px] top-[604px] w-[304px]">
        <p className="font-semibold text-[#544480]">SAMPLE / ILLUSTRATIVE ONLY</p>
        <p className="font-normal">Not a working verification or security credential.</p>
      </div>
    </div>
  );
}
