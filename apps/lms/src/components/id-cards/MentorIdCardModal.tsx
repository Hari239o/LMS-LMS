"use client";

import React, { useState } from "react";
import MentorIdFront from "./MentorIdFront";
import MentorIdBack from "./MentorIdBack";
import { X, RotateCw, Printer, Download, CheckCircle, ShieldCheck } from "lucide-react";

interface MentorIdCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: {
    displayName?: string;
    name?: string;
    contactEmail?: string;
    email?: string;
    professionalTitle?: string;
    expertise?: string;
    mentorIdNumber?: string;
    avatarUrl?: string;
    profileCompletion?: number;
    issueDate?: string;
    validThrough?: string;
  } | null;
}

export default function MentorIdCardModal({ isOpen, onClose, mentor }: MentorIdCardModalProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  if (!isOpen || !mentor) return null;

  const name = mentor.displayName || mentor.name || "Curriculum Mentor";
  const title = mentor.professionalTitle || "Faculty Educator";
  const idNumber = mentor.mentorIdNumber || "GNX-MN-001";
  const email = mentor.contactEmail || mentor.email || "";
  const expertise = mentor.expertise || "Software Engineering & Cloud Architecture";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] tracking-tight">
                Official Educator ID Card
              </h3>
              <p className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                100% Profile Complete · Verified Credential
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Card Viewport */}
        <div className="p-6 flex flex-col items-center justify-center bg-gradient-to-b from-slate-100/60 to-slate-200/40 overflow-y-auto">
          {/* Flip Control */}
          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setIsFlipped(false)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                !isFlipped ? "bg-[#2D5A43] text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              Front Side
            </button>
            <button
              onClick={() => setIsFlipped(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isFlipped ? "bg-[#2D5A43] text-white shadow-sm" : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              Back Side
            </button>
            <button
              onClick={() => setIsFlipped((prev) => !prev)}
              className="p-1.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl transition-colors ml-1"
              title="Flip Card"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Render Card with scale for modal */}
          <div className="transform scale-[0.88] sm:scale-100 origin-center transition-all duration-300">
            {!isFlipped ? (
              <MentorIdFront
                name={name}
                title={title}
                idNumber={idNumber}
                email={email}
                avatarUrl={mentor.avatarUrl}
                issueDate={mentor.issueDate || ((mentor as { createdAt?: number | string }).createdAt ? new Date((mentor as { createdAt?: number | string }).createdAt!).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : undefined)}
                isOfficial={true}
              />
            ) : (
              <MentorIdBack
                name={name}
                idNumber={idNumber}
                email={email}
                courseScope={expertise}
                issueDate={mentor.issueDate || ((mentor as { createdAt?: number | string }).createdAt ? new Date((mentor as { createdAt?: number | string }).createdAt!).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : undefined)}
                validThrough={mentor.validThrough || "Until Leaving GEONIXA"}
              />
            )}
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-white flex items-center justify-between gap-3">
          <div className="text-left">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assigned Mentor ID</span>
            <span className="text-xs font-mono font-bold text-[#0F172A]">{idNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Badge</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#2D5A43] hover:bg-[#1B3B2B] text-white text-xs font-bold rounded-xl transition-all shadow-sm hover:shadow flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
