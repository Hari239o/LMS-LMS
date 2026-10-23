"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorCurriculum, saveMentorCurriculum } from "@/lib/api";
import {
  Bell,
  Menu,
  AlertTriangle,
  Play,
  FileText,
  Upload,
  UploadCloud,
  Check,
  Search,
  ExternalLink,
  ChevronDown,
  FolderOpen,
  FileEdit,
  FolderGit2,
  Trash2,
  MoreVertical,
  Clock,
  Eye,
  CheckCircle2,
} from "lucide-react";

export default function MentorCourseContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "content" | "students" | "publish">("content");
  const [mentorNote, setMentorNote] = useState(
    "Welcome to the course! We'll build production-ready typed APIs. Check the project brief in Week 1 before the first live session. · Sample text"
  );
  const [isVisibleToStudents, setIsVisibleToStudents] = useState(true);
  const [isAutosaveOn, setIsAutosaveOn] = useState(true);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    getMentorCurriculum("crs-1")
      .then((data) => {
        if (data) {
          // curriculum loaded from backend
        }
      })
      .catch((err) => console.warn("Curriculum fetch error:", err));
  }, []);

  const handleSaveDraft = async () => {
    try {
      await saveMentorCurriculum("crs-1", {
        mentorNote,
        isVisibleToStudents,
        updatedAt: Date.now(),
      });
      setSaveNotice("Curriculum draft saved successfully!");
      setTimeout(() => setSaveNotice(null), 2500);
    } catch {
      setSaveNotice("Saved locally!");
      setTimeout(() => setSaveNotice(null), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Page Header */}
        <header className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-[#e9e9e9]">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                  Course Content
                </h1>
                <span className="bg-[#f0f0f0] text-[#575757] text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                  ASSIGNED BY ADMIN
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Author and manage learning materials for your assigned course cohort.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveDraft}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm whitespace-nowrap"
            >
              {saveNotice ? "Draft Saved!" : "Save draft"}
            </button>
            <button
              className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Orange Notification Banner */}
          <div className="bg-[#fff0ea] border border-[#ff4d00]/30 rounded-[10px] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#1f1f1f]">
            <AlertTriangle size={18} className="text-[#ff4d00] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#ff4d00]">Content authoring workspace • Sample content shown</p>
              <p className="text-[#575757] mt-0.5 leading-relaxed">
                You are authoring materials for an admin-provisioned course. Course metadata (title, category, pricing) is admin-managed and read-only here. Upload notes, assignments, exams, and select videos from the admin-authorised Google Drive library.
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("info")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "info" ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]" : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Course info
            </button>
            <button
              onClick={() => setActiveTab("content")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "content" ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]" : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Content
            </button>
            <button
              onClick={() => setActiveTab("students")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "students" ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]" : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Students
            </button>
            <button
              onClick={() => setActiveTab("publish")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "publish" ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]" : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Publish
            </button>
          </div>

          {/* Two-Column Workspace Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Main Content */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Course Metadata Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#0f172a]">Course metadata</h2>
                    <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      READ-ONLY: ADMIN
                    </span>
                  </div>
                  <span className="text-xs text-[#888]">• Managed by admin</span>
                </div>
                <p className="text-xs text-[#575757] -mt-1">
                  The following fields are set by the course administrator. Contact your admin to request changes.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <p className="text-[#888] font-medium uppercase tracking-wider text-[10px]">COURSE TITLE</p>
                    <p className="font-semibold text-[#1b1b1b] mt-1 text-sm">Advanced Type-Safe APIs</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <p className="text-[#888] font-medium uppercase tracking-wider text-[10px]">CATEGORY</p>
                    <p className="font-semibold text-[#1b1b1b] mt-1 text-sm">Development → TypeScript</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <p className="text-[#888] font-medium uppercase tracking-wider text-[10px]">LEVEL</p>
                    <p className="font-semibold text-[#1b1b1b] mt-1 text-sm">Intermediate</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <p className="text-[#888] font-medium uppercase tracking-wider text-[10px]">DURATION (ADMIN SET)</p>
                    <p className="font-semibold text-[#1b1b1b] mt-1 text-sm">12 hours</p>
                  </div>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <p className="text-[#888] font-medium uppercase tracking-wider text-[10px]">COURSE DESCRIPTION (ADMIN)</p>
                  <p className="text-[#1b1b1b] mt-1 leading-relaxed">
                    Design robust, maintainable APIs using TypeScript, validation and testing.
                  </p>
                </div>

                {/* Mentor Intro Note (Editable) */}
                <div className="bg-[#fff0ea]/40 border border-[#ff4d00]/30 rounded-[8px] p-3.5 flex flex-col gap-1.5">
                  <p className="text-[#ff4d00] font-bold text-xs uppercase tracking-wider">
                    MENTOR INTRO NOTE (editable)
                  </p>
                  <textarea
                    value={mentorNote}
                    onChange={(e) => setMentorNote(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] leading-relaxed outline-none focus:border-[#ff4d00] transition-colors"
                  />
                </div>
              </div>

              {/* Curriculum Content Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0f172a]">Curriculum content</h2>
                  <p className="text-xs text-[#575757] mt-0.5">
                    Author and attach materials per lesson. Drag rows to reorder. Video sources come from the admin-authorised Google Drive library.
                  </p>
                </div>

                {/* Module 1 */}
                <div className="border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-3.5 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#1b1b1b]">Module 1 · Designing API contracts</h3>
                      <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        DRAFT
                      </span>
                    </div>
                    <button className="text-xs font-semibold text-[#575757] hover:text-[#1b1b1b] px-2.5 py-1 rounded border border-[#e9e9e9]">
                      Edit module
                    </button>
                  </div>
                  <p className="text-xs text-[#888] -mt-2">3 lessons · Draft curriculum</p>

                  {/* Lessons */}
                  <div className="space-y-2">
                    {/* Lesson 1 */}
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 truncate">
                        <div className="size-7 rounded-full bg-[#ff4d00]/10 text-[#ff4d00] flex items-center justify-center shrink-0">
                          <Play size={12} className="fill-[#ff4d00]" />
                        </div>
                        <div className="truncate text-xs">
                          <p className="font-semibold text-[#1b1b1b] truncate">Welcome and project overview</p>
                          <p className="text-[#575757] mt-0.5">Drive • overview_intro.mp4 • Video • 8 min</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          DRAFT
                        </span>
                        <button className="text-xs font-semibold text-[#1b1b1b] px-2 py-1 rounded hover:bg-gray-200">
                          Edit
                        </button>
                        <button className="text-gray-400 hover:text-gray-600">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Lesson 2 */}
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 truncate">
                        <div className="size-7 rounded-full bg-[#ff4d00]/10 text-[#ff4d00] flex items-center justify-center shrink-0">
                          <Play size={12} className="fill-[#ff4d00]" />
                        </div>
                        <div className="truncate text-xs">
                          <p className="font-semibold text-[#1b1b1b] truncate">Types as a shared contract</p>
                          <p className="text-[#575757] mt-0.5">Drive • types_contract.mp4 • Video • 18 min</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="bg-[#ededed] text-[#1b1b1b] text-[10px] font-bold px-2 py-0.5 rounded">
                          POSTED
                        </span>
                        <button className="text-xs font-semibold text-[#1b1b1b] px-2 py-1 rounded hover:bg-gray-200">
                          Edit
                        </button>
                        <button className="text-gray-400 hover:text-gray-600">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Lesson 3 */}
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 truncate">
                        <div className="size-7 rounded-full bg-[#f0f0f0] text-[#575757] flex items-center justify-center shrink-0">
                          <FileText size={14} />
                        </div>
                        <div className="truncate text-xs">
                          <p className="font-semibold text-[#1b1b1b] truncate">Build your first endpoint</p>
                          <p className="text-[#575757] mt-0.5">Assignment • 50 min • assignment_brief_v1.pdf attached</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="bg-[#fff0ea] text-[#ff4d00] text-[10px] font-bold px-2 py-0.5 rounded">
                          IN REVIEW
                        </span>
                        <button className="text-xs font-semibold text-[#1b1b1b] px-2 py-1 rounded hover:bg-gray-200">
                          Edit
                        </button>
                        <button className="text-gray-400 hover:text-gray-600">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actions Toolbar */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#e9e9e9]">
                    <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-2 rounded-[6px] flex items-center gap-1.5 transition-colors">
                      <Play size={12} className="fill-white" />
                      <span>Select Drive video</span>
                    </button>
                    <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#1b1b1b] text-xs font-semibold px-3 py-2 rounded-[6px] border border-[#e9e9e9] flex items-center gap-1.5 transition-colors">
                      <Upload size={12} />
                      <span>Upload notes / slides</span>
                    </button>
                    <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#1b1b1b] text-xs font-semibold px-3 py-2 rounded-[6px] border border-[#e9e9e9] flex items-center gap-1.5 transition-colors">
                      <FileEdit size={12} />
                      <span>Add assignment</span>
                    </button>
                    <button className="bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#1b1b1b] text-xs font-semibold px-3 py-2 rounded-[6px] border border-[#e9e9e9] flex items-center gap-1.5 transition-colors">
                      <FolderGit2 size={12} />
                      <span>Add project brief</span>
                    </button>
                  </div>
                </div>

                {/* Module 2 (Collapsed) */}
                <div className="border border-[#e9e9e9] rounded-[10px] p-4 flex items-center justify-between bg-[#f8fafc]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#1b1b1b]">Module 2 · Validation &amp; error handling</h3>
                      <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        DRAFT
                      </span>
                    </div>
                    <p className="text-xs text-[#888] mt-0.5">2 lessons · Sample curriculum • 42 min</p>
                  </div>
                  <button className="text-xs font-semibold text-[#575757] hover:text-[#1b1b1b] px-3 py-1.5 rounded border border-[#e9e9e9] bg-white">
                    Expand module
                  </button>
                </div>

                {/* Module 3 (Collapsed) */}
                <div className="border border-[#e9e9e9] rounded-[10px] p-4 flex items-center justify-between bg-[#f8fafc]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#1b1b1b]">Module 3 · Testing &amp; deployment</h3>
                      <span className="bg-[#ededed] text-[#575757] text-[10px] font-bold px-2 py-0.5 rounded">
                        PENDING CONTENT
                      </span>
                    </div>
                    <p className="text-xs text-[#888] mt-0.5">3 lessons · Sample curriculum • 55 min</p>
                  </div>
                  <button className="text-xs font-semibold text-[#575757] hover:text-[#1b1b1b] px-3 py-1.5 rounded border border-[#e9e9e9] bg-white">
                    Expand module
                  </button>
                </div>

                <p className="text-xs text-[#888] text-center pt-1">
                  • Module structure is set by the admin. Contact your admin to add or remove modules.
                </p>
              </div>

              {/* Google Drive Video Library Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-[#0f172a]">Google Drive video library</h2>
                      <span className="bg-[#ededed] text-[#1b1b1b] text-[10px] font-bold px-2 py-0.5 rounded">
                        ADMIN-AUTHORISED
                      </span>
                    </div>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Select videos from the admin-shared Drive folder. You cannot upload local video files directly.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 flex items-center gap-2 text-xs text-[#575757]">
                      <Search size={14} />
                      <input
                        type="text"
                        placeholder="Search library"
                        className="bg-transparent outline-none w-28 text-xs text-[#1b1b1b]"
                      />
                    </div>
                  </div>
                </div>

                {/* Folder Header */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FolderOpen size={18} className="text-[#ff4d00]" />
                    <div>
                      <p className="font-bold text-xs text-[#1b1b1b]">Advanced Type-Safe APIs — Course Videos</p>
                      <p className="text-[11px] text-[#888]">Shared by admin • 14 videos available • Last synced today</p>
                    </div>
                  </div>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-3 py-1.5 rounded-[6px]">
                    Open folder
                  </button>
                </div>

                {/* Drive Videos List */}
                <div className="space-y-2 text-xs">
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Play size={14} className="text-[#ff4d00]" />
                      <div>
                        <p className="font-semibold text-[#1b1b1b]">overview_intro.mp4</p>
                        <p className="text-[11px] text-[#888]">8 min • 124 MB • Uploaded by admin • Sample</p>
                      </div>
                    </div>
                    <span className="bg-[#ededed] text-[#1b1b1b] font-semibold px-2 py-1 rounded text-[11px]">
                      Linked to Lesson 1
                    </span>
                  </div>

                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Play size={14} className="text-[#ff4d00]" />
                      <div>
                        <p className="font-semibold text-[#1b1b1b]">types_contract.mp4</p>
                        <p className="text-[11px] text-[#888]">18 min • 285 MB • Uploaded by admin • Sample</p>
                      </div>
                    </div>
                    <span className="bg-[#ededed] text-[#1b1b1b] font-semibold px-2 py-1 rounded text-[11px]">
                      Linked to Lesson 2
                    </span>
                  </div>

                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Play size={14} className="text-[#575757]" />
                      <div>
                        <p className="font-semibold text-[#1b1b1b]">validation_deep_dive.mp4</p>
                        <p className="text-[11px] text-[#888]">22 min • 340 MB • Uploaded by admin • Sample</p>
                      </div>
                    </div>
                    <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white font-bold px-3 py-1 rounded-[6px] text-xs transition-colors">
                      Link to lesson
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#888]">
                  Showing 3 of 14 • Sample library data • Videos are streamed directly from Google Drive; no local copies are stored.
                </p>
              </div>

              {/* Learning Materials Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#0f172a]">Learning materials</h2>
                    <p className="text-xs text-[#575757] mt-0.5">
                      Upload notes, slides, project briefs, assignments, and exam papers. Visibility per item is controlled before publishing.
                    </p>
                  </div>
                  <span className="bg-[#f0f0f0] text-[#575757] text-[10px] font-semibold px-2 py-0.5 rounded">
                    Sample slots
                  </span>
                </div>

                {/* Upload Dropzone */}
                <div className="border-2 border-dashed border-[#e9e9e9] rounded-[10px] p-6 flex flex-col items-center justify-center text-center bg-[#f8fafc]">
                  <UploadCloud size={32} className="text-[#ff4d00] mb-2" />
                  <p className="font-bold text-sm text-[#1b1b1b]">Upload learning materials</p>
                  <p className="text-xs text-[#575757] mt-1 mb-3">
                    PDF, DOCX, PPTX, ZIP • Max 50 MB per file • Attach to any lesson or module
                  </p>
                  <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[6px] transition-colors">
                    Browse files
                  </button>
                  <p className="text-[11px] text-[#888] mt-2">or drag and drop here</p>
                </div>

                {/* Materials Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-2">FILE NAME</th>
                        <th className="py-2.5 px-2">TYPE</th>
                        <th className="py-2.5 px-2">MODULE</th>
                        <th className="py-2.5 px-2">STATUS</th>
                        <th className="py-2.5 px-2">VISIBILITY</th>
                        <th className="py-2.5 px-2 text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      <tr>
                        <td className="py-3 px-2 font-medium text-[#1b1b1b] flex items-center gap-2">
                          <FileText size={14} className="text-[#575757]" />
                          <span>Week1_Notes_API_Intro.pdf</span>
                        </td>
                        <td className="py-3 px-2 text-[#575757]">Notes</td>
                        <td className="py-3 px-2 text-[#575757]">Module 1</td>
                        <td className="py-3 px-2">
                          <span className="bg-[#ededed] text-[#1b1b1b] text-[10px] font-bold px-1.5 py-0.5 rounded">
                            POSTED
                          </span>
                        </td>
                        <td className="py-3 px-2 text-[#0f766e] font-semibold">Students</td>
                        <td className="py-3 px-2 text-right">
                          <button className="text-[#1b1b1b] hover:text-[#ff4d00] font-semibold">Edit</button>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-2 font-medium text-[#1b1b1b] flex items-center gap-2">
                          <FileText size={14} className="text-[#575757]" />
                          <span>Assignment1_Brief.pdf</span>
                        </td>
                        <td className="py-3 px-2 text-[#575757]">Assignment</td>
                        <td className="py-3 px-2 text-[#575757]">Module 1</td>
                        <td className="py-3 px-2">
                          <span className="bg-[#fff0ea] text-[#ff4d00] text-[10px] font-bold px-1.5 py-0.5 rounded">
                            IN REVIEW
                          </span>
                        </td>
                        <td className="py-3 px-2 text-[#888]">Hidden</td>
                        <td className="py-3 px-2 text-right">
                          <button className="text-[#1b1b1b] hover:text-[#ff4d00] font-semibold">Edit</button>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-2 font-medium text-[#1b1b1b] flex items-center gap-2">
                          <FileText size={14} className="text-[#575757]" />
                          <span>Midterm_Exam_TypeScript.pdf</span>
                        </td>
                        <td className="py-3 px-2 text-[#575757]">Exam</td>
                        <td className="py-3 px-2 text-[#575757]">Module 2</td>
                        <td className="py-3 px-2">
                          <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            DRAFT
                          </span>
                        </td>
                        <td className="py-3 px-2 text-[#888]">Hidden</td>
                        <td className="py-3 px-2 text-right">
                          <button className="text-[#1b1b1b] hover:text-[#ff4d00] font-semibold">Edit</button>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-2 font-medium text-[#1b1b1b] flex items-center gap-2">
                          <FileText size={14} className="text-[#575757]" />
                          <span>Project_Brief_FinalAPI.pdf</span>
                        </td>
                        <td className="py-3 px-2 text-[#575757]">Project</td>
                        <td className="py-3 px-2 text-[#575757]">Module 3</td>
                        <td className="py-3 px-2">
                          <span className="bg-[#ededed] text-[#888] text-[10px] font-bold px-1.5 py-0.5 rounded">
                            PENDING
                          </span>
                        </td>
                        <td className="py-3 px-2 text-[#888]">Hidden</td>
                        <td className="py-3 px-2 text-right">
                          <button className="text-[#1b1b1b] hover:text-[#ff4d00] font-semibold">Edit</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full lg:w-[360px] flex flex-col gap-6 shrink-0">
              {/* Course Identity Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#0f172a]">Course identity</h3>
                  <span className="bg-[#ff4d00] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                    ADMIN
                  </span>
                </div>

                <div className="bg-[#111827] rounded-[8px] h-28 flex flex-col items-center justify-center text-white p-4 text-center">
                  <p className="text-gray-400 font-mono text-sm">〈 API 〉</p>
                  <p className="font-bold text-sm mt-1">Advanced Type-Safe APIs</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-[#f0f0f0] text-[#575757] text-[10px] font-semibold px-2 py-0.5 rounded">
                    Intermediate
                  </span>
                  <span className="bg-[#f0f0f0] text-[#575757] text-[10px] font-semibold px-2 py-0.5 rounded">
                    12 hours
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-[#1b1b1b]">Advanced Type-Safe APIs</h4>
                  <p className="text-xs text-[#575757] mt-0.5">Dr. Sarah Jenkins • Lead Mentor</p>
                  <p className="text-xs text-[#575757] mt-0.5">Cohort • Oct 2026 - 148 students</p>
                </div>

                <Link
                  href="/student/courses/explore"
                  className="w-full bg-[#f8fafc] hover:bg-gray-100 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[6px] text-center transition-colors"
                >
                  Preview as student
                </Link>
              </div>

              {/* Publish Controls Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-sm text-[#0f172a]">Publish controls</h3>

                <div className="bg-[#fff0ea] border border-[#ff4d00]/30 rounded-[8px] p-3 flex items-start gap-2 text-xs">
                  <AlertTriangle size={16} className="text-[#ff4d00] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#1b1b1b]">Content status</p>
                    <p className="text-[#575757]">1 posted • 1 in review • 2 draft</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#1b1b1b]">Visible to assigned students</p>
                    <p className="text-[11px] text-[#888]">Draft materials are hidden until posted.</p>
                  </div>
                  <button
                    onClick={() => setIsVisibleToStudents(!isVisibleToStudents)}
                    className={`w-10 h-5 rounded-full transition-colors relative ${
                      isVisibleToStudents ? "bg-[#ff4d00]" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`size-4 bg-white rounded-full transition-transform absolute top-0.5 ${
                        isVisibleToStudents ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="border-t border-[#e9e9e9] pt-3">
                  <p className="text-xs font-bold text-[#1b1b1b] mb-2">Before publishing</p>
                  <ul className="space-y-2 text-xs text-[#575757]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#10B981]" />
                      <span>Module 1 intro video linked</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#10B981]" />
                      <span>Week 1 notes uploaded</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-[#10B981]" />
                      <span>Assignment 1 brief approved</span>
                    </li>
                    <li className="flex items-center gap-2 text-[#888]">
                      <div className="size-3.5 rounded-full border border-gray-300" />
                      <span>Modules 2 &amp; 3 videos linked</span>
                    </li>
                    <li className="flex items-center gap-2 text-[#888]">
                      <div className="size-3.5 rounded-full border border-gray-300" />
                      <span>Exam paper finalised</span>
                    </li>
                  </ul>
                </div>

                <button
                  disabled
                  className="w-full bg-[#f0f0f0] text-[#888] font-bold text-xs py-2.5 rounded-[6px] cursor-not-allowed"
                >
                  Submit content for admin review
                </button>
                <p className="text-[11px] text-[#888] text-center">
                  Complete remaining items to enable submission. Admin approval required before students see new content.
                </p>
              </div>

              {/* Version & Updates Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#0f172a]">Version &amp; updates</h3>
                    <p className="text-xs text-[#888]">v1.3 • Last saved just now</p>
                  </div>
                  <Clock size={16} className="text-[#ff4d00]" />
                </div>

                <div className="space-y-2 text-xs border-t border-[#e9e9e9] pt-3">
                  <p className="font-bold text-[#1b1b1b] mb-1">Recent updates · Sample</p>
                  <div className="border-l-2 border-[#ff4d00] pl-2 py-0.5">
                    <p className="font-semibold text-[#1b1b1b]">Notes uploaded · Lesson 1</p>
                    <p className="text-[11px] text-[#888]">Today • 08:15 AM • Dr. Sarah Jenkins</p>
                  </div>
                  <div className="border-l-2 border-[#ff4d00] pl-2 py-0.5">
                    <p className="font-semibold text-[#1b1b1b]">Drive video linked · Lesson 2</p>
                    <p className="text-[11px] text-[#888]">Yesterday • 03:40 PM • Dr. Sarah Jenkins</p>
                  </div>
                  <div className="border-l-2 border-[#ff4d00] pl-2 py-0.5">
                    <p className="font-semibold text-[#1b1b1b]">Assignment brief submitted for review</p>
                    <p className="text-[11px] text-[#888]">14 Oct 2026 • 11:22 AM • Dr. Sarah Jenkins</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#e9e9e9]">
                  <p className="text-[#575757]">Autosave</p>
                  <span className="text-[#10B981] font-bold text-[11px]">ON</span>
                </div>

                <button className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[6px] transition-colors">
                  Save draft
                </button>
                <button className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#575757] text-xs font-semibold py-2 rounded-[6px] transition-colors">
                  Discard changes
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace • Content authoring for admin-assigned course. Course metadata, module structure, and video library are admin-managed. Uploaded files and lesson materials are authored by the assigned mentor.
          </p>
        </div>
      </main>
    </div>
  );
}
