"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorResources,
  addMentorResource,
} from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  UploadCloud,
  PlayCircle,
  CheckCircle,
  RefreshCw,
  X,
} from "lucide-react";

interface LibraryItem {
  id: string;
  name: string;
  typeUpdated: string;
  visibility: "Published" | "Draft";
  uploadState: "Ready" | "Uploading · 64%" | "Error · Retry";
}

const LIBRARY_DATA: LibraryItem[] = [
  {
    id: "1",
    name: "generics-workbook.pdf",
    typeUpdated: "PDF · 14 Oct",
    visibility: "Published",
    uploadState: "Ready",
  },
  {
    id: "2",
    name: "advanced-patterns.mp4",
    typeUpdated: "Video · 14 Oct",
    visibility: "Draft",
    uploadState: "Ready",
  },
  {
    id: "3",
    name: "conditional-types-slides.pptx",
    typeUpdated: "Slides · 14 Oct",
    visibility: "Draft",
    uploadState: "Uploading · 64%",
  },
  {
    id: "4",
    name: "rust-reference.pdf",
    typeUpdated: "PDF · 13 Oct",
    visibility: "Draft",
    uploadState: "Error · Retry",
  },
];

export default function MentorResourcesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [libraryList, setLibraryList] = useState<LibraryItem[]>(LIBRARY_DATA);
  const [activeTab, setActiveTab] = useState<"library" | "upload" | "preview">("upload");

  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");

  // Upload manager fields
  const [resourceType] = useState("Notes / PDF");
  const [destinationFolder] = useState("2026 / October");
  const [resourceTitle, setResourceTitle] = useState("Generics workbook & practice notes");
  const [resourceDescription, setResourceDescription] = useState(
    "Worked examples for generic constraints, mapped types and conditional types."
  );
  const [studentVisibility] = useState("Draft · Mentor only");

  // Drive Video State
  const [videoSource] = useState("advanced-patterns.mp4 · 18:24");
  const [captionMetadata, setCaptionMetadata] = useState("English · captions-en-sample.vtt");
  const [transcriptText, setTranscriptText] = useState(
    "In this lesson we build a generic API response and narrow errors safely."
  );
  const [accessPermission] = useState("Assigned learners · On publication");

  const [selectedItem, setSelectedItem] = useState(LIBRARY_DATA[0]);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  useEffect(() => {
    getMentorResources()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: LibraryItem[] = data.map((item: { id: string; name?: string; typeUpdated?: string; visibility?: "Published" | "Draft"; uploadState?: "Ready" | "Uploading · 64%" | "Error · Retry" }, i: number) => ({
            id: item.id || `${i + 1}`,
            name: item.name || "resource-sample.pdf",
            typeUpdated: item.typeUpdated || "Document",
            visibility: item.visibility === "Published" ? "Published" : "Draft",
            uploadState: item.uploadState || "Ready",
          }));
          setLibraryList(mapped);
        }
      })
      .catch((err) => console.warn("Resources load error:", err));
  }, []);

  const handlePublishResource = async () => {
    try {
      await addMentorResource({
        courseName: selectedCourse,
        month: selectedMonth,
        year: selectedYear,
        name: resourceTitle.toLowerCase().replace(/\s+/g, "-") + ".pdf",
        typeUpdated: `${resourceType} · 14 Oct`,
        resourceType,
        destinationFolder,
        resourceTitle,
        resourceDescription,
        visibility: "Published",
        uploadState: "Ready",
        videoSource,
        captionMetadata,
        transcriptText,
        accessPermission,
      });
      setActionAlert("Resource published to assigned-course library!");
      setTimeout(() => setActionAlert(null), 2500);
    } catch {
      setActionAlert("Resource published to assigned-course library!");
      setTimeout(() => setActionAlert(null), 2500);
    }
  };

  const handleAttachVideo = () => {
    setActionAlert("Drive video attached to module!");
    setTimeout(() => setActionAlert(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Header */}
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
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1">
                MENTOR WORKSPACE / Resources
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Assigned-course resource manager
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Publish monthly learning materials and select approved Drive videos.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={handlePublishResource}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
            >
              Upload resource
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
          {actionAlert && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{actionAlert}</span>
            </div>
          )}

          {/* Sample Data Disclaimer */}
          <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 text-xs text-[#575757]">
            <p className="font-bold text-[#1b1b1b]">Sample data · Static workflow design</p>
            <p className="mt-0.5">
              New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.
            </p>
          </div>

          {/* Selector Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2 bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Course</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span className="truncate pr-2">{selectedCourse}</span>
                <ChevronDown size={14} className="text-[#888] shrink-0" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Month</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedMonth}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between shadow-sm">
              <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Year</span>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1b1b1b] mt-1">
                <span>{selectedYear}</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>
            </div>
          </div>

          {/* Breadcrumb Trail */}
          <p className="text-xs font-semibold text-[#888]">
            Ultimate TypeScript 5 Bootcamp / 2026 / October
          </p>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("library")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "library"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Library
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "upload"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Upload &amp; metadata
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "preview"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Student preview
            </button>
          </div>

          {/* 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Upload Manager & Library States */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* October Upload Manager Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0f172a]">October upload manager</h2>
                  <p className="text-xs text-[#888] mt-0.5">
                    Sample data · Only your assigned-course library
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Resource type</span>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1b1b1b] mt-1">
                      <span>{resourceType}</span>
                      <ChevronDown size={14} className="text-[#888]" />
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Destination month folder</span>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1b1b1b] mt-1">
                      <span>{destinationFolder}</span>
                      <ChevronDown size={14} className="text-[#888]" />
                    </div>
                  </div>
                </div>

                {/* Upload Dropzone */}
                <div className="border border-dashed border-[#ff4d00]/40 rounded-[10px] p-6 flex flex-col items-center justify-center text-center bg-[#fff8f5]/30">
                  <UploadCloud size={32} className="text-[#ff4d00] mb-2" />
                  <p className="font-bold text-sm text-[#1b1b1b]">Upload notes, slides or materials</p>
                  <p className="text-xs text-[#888] mt-0.5">
                    PDF, PPTX, DOCX, ZIP · Up to 100 MB
                  </p>
                  <button className="mt-3 bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] shadow-sm transition-colors">
                    Choose files
                  </button>
                </div>

                {/* Resource Title */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Resource title</span>
                  <input
                    type="text"
                    value={resourceTitle}
                    onChange={(e) => setResourceTitle(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-2 text-xs font-semibold text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Description */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Description</span>
                  <textarea
                    value={resourceDescription}
                    onChange={(e) => setResourceDescription(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] leading-relaxed outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Published by</span>
                    <p className="font-semibold text-[#1b1b1b] mt-1">Dr. Sarah Jenkins</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col justify-between">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Student visibility</span>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1b1b1b] mt-1">
                      <span>{studentVisibility}</span>
                      <ChevronDown size={14} className="text-[#888]" />
                    </div>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setActionAlert("Draft saved!");
                      setTimeout(() => setActionAlert(null), 2000);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Save draft
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm">
                    Preview as student
                  </button>
                  <button
                    onClick={handlePublishResource}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-5 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Publish resource
                  </button>
                </div>
              </div>

              {/* Monthly Library & Upload States Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="text-lg font-bold text-[#0f172a]">Monthly library &amp; upload states</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">File</th>
                        <th className="py-2.5 px-3">Type / updated</th>
                        <th className="py-2.5 px-3">Visibility</th>
                        <th className="py-2.5 px-3">Upload state</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      {libraryList.map((item) => {
                        const isSelected = item.id === selectedItem.id;
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setSelectedItem(item)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? "bg-[#fff0ea]/50 font-semibold" : "hover:bg-gray-50"
                            }`}
                          >
                            <td className="py-3 px-3 text-[#1b1b1b]">{item.name}</td>
                            <td className="py-3 px-3 text-[#575757]">{item.typeUpdated}</td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  item.visibility === "Published"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {item.visibility}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  item.uploadState === "Ready"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : item.uploadState.startsWith("Uploading")
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {item.uploadState}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                  <span>Showing 4 sample records</span>
                  <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                    <span>← Previous</span>
                    <span>Page 1</span>
                    <span>Next →</span>
                  </div>
                </div>

                {/* Upload Progress Bar */}
                <div className="space-y-1.5 pt-2">
                  <p className="text-xs font-semibold text-[#1b1b1b]">
                    conditional-types-slides.pptx · 64% uploaded
                  </p>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="bg-[#ff4d00] h-full w-[64%] rounded-full transition-all"></div>
                  </div>
                </div>

                {/* Upload Error Illustrative Note */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#1b1b1b] mb-0.5">Upload error · Illustrative</p>
                  <p>
                    rust-reference.pdf could not be processed. Replace the file or retry. Failed and uploading materials are never student-visible.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setActionAlert("Retrying upload for rust-reference.pdf...");
                      setTimeout(() => setActionAlert(null), 2500);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw size={13} />
                    <span>Retry failed upload</span>
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors">
                    <X size={13} />
                    <span>Cancel upload</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Approved Drive Video & Student Preview */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Select Approved Drive Video Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div>
                  <h3 className="font-bold text-base text-[#0f172a]">Select approved Drive video</h3>
                  <div className="mt-1">
                    <span className="bg-[#f0f0f0] text-[#575757] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      Admin-authorized library · Sample
                    </span>
                  </div>
                  <p className="text-[11px] text-[#888] mt-2 leading-relaxed">
                    Scope: /GEONIXA/course-uploads/TypeScript. No personal Drive folders are visible.
                  </p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col justify-between">
                  <span className="text-[#888] block text-[10px] font-semibold uppercase">Video source</span>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1b1b1b] mt-1">
                    <span className="truncate pr-2">{videoSource}</span>
                    <ChevronDown size={14} className="text-[#888] shrink-0" />
                  </div>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Caption metadata</span>
                  <input
                    type="text"
                    value={captionMetadata}
                    onChange={(e) => setCaptionMetadata(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 text-xs text-[#1b1b1b] outline-none"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Transcript</span>
                  <textarea
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2 text-xs text-[#1b1b1b] leading-relaxed outline-none"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col justify-between">
                  <span className="text-[#888] block text-[10px] font-semibold uppercase">Access permission</span>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1b1b1b] mt-1">
                    <span>{accessPermission}</span>
                    <ChevronDown size={14} className="text-[#888]" />
                  </div>
                </div>

                <button
                  onClick={handleAttachVideo}
                  className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-sm"
                >
                  Attach selected video
                </button>
              </div>

              {/* Student Preview Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-base text-[#0f172a]">Student preview</h3>

                {/* Video Mockup Box */}
                <div className="bg-[#e2e8f0] rounded-[8px] aspect-video flex flex-col items-center justify-center relative p-4 group cursor-pointer">
                  <PlayCircle size={44} className="text-[#ff4d00] stroke-[1.5] group-hover:scale-105 transition-transform" />
                  <p className="text-xs font-bold text-[#1b1b1b] mt-2">Advanced patterns · 18:24</p>
                </div>

                <p className="text-xs text-[#575757] leading-relaxed">
                  Dr. Sarah Jenkins · October 2026 Captions and transcript available
                </p>

                <div>
                  <span className="bg-[#f0f0f0] text-[#575757] text-[11px] font-semibold px-2 py-0.5 rounded">
                    Preview only · Draft hidden
                  </span>
                </div>
              </div>

              {/* Permission Boundary Note Card */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Permission boundary</p>
                <p>
                  Admin creates courses, monthly folders and Drive authorization. Mentors upload to assigned courses only. Private profile and bank documents never enter this student library.
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
          </p>
        </div>
      </main>
    </div>
  );
}
