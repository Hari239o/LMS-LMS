"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getStudentResources } from "@/lib/api";
import {
  Menu,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Presentation,
  Video,
  Link as LinkIcon,
  Bot,
  ExternalLink,
  Download,
  Eye,
  RefreshCw,
  X,
  Layers,
  Inbox,
} from "lucide-react";

export type ResourceType =
  | "PDF"
  | "IMAGE"
  | "PPT"
  | "VIDEO"
  | "URL"
  | "AI_CONTENT";

export interface StudentResource {
  id: string;
  title: string;
  courseName: string;
  batch: string;
  resourceType: ResourceType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  externalUrl?: string;
  content?: string;
  description?: string;
  mentorName: string;
  createdAt: number;
}

const COURSES = [
  "Python Full Stack Bootcamp",
  "Ultimate TypeScript 5 Bootcamp",
  "Full-Stack Web Development",
  "Machine Learning Foundation",
  "Cloud DevOps Engineering",
];

const BATCHES = [
  "Batch 1",
  "Batch 2",
  "Morning Batch",
  "Evening Batch",
  "Weekend Batch",
  "All Batches",
];

export default function StudentResources() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [resources, setResources] = useState<StudentResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("Python Full Stack Bootcamp");
  const [selectedBatch, setSelectedBatch] = useState("Batch 1");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ResourceType>("ALL");

  // Read / Preview Modal
  const [previewResource, setPreviewResource] = useState<StudentResource | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchResources() {
      try {
        const data = await getStudentResources(
          selectedCourse === "All Courses" ? undefined : selectedCourse,
          selectedBatch === "All Batches" ? undefined : selectedBatch
        );
        if (!ignore) {
          setResources(Array.isArray(data) ? data : []);
          setLoading(false);
          setRefreshing(false);
        }
      } catch (err) {
        console.error("Failed to load student resources:", err);
        if (!ignore) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    fetchResources();

    return () => {
      ignore = true;
    };
  }, [selectedCourse, selectedBatch, refreshTrigger]);

  const filteredResources = resources.filter((r) => {
    if (typeFilter === "ALL") return true;
    return r.resourceType === typeFilter;
  });

  const getResourceTypeBadge = (type: ResourceType) => {
    switch (type) {
      case "PDF":
        return {
          icon: <FileText size={14} />,
          label: "PDF Document",
          bg: "bg-red-50 text-red-700 border-red-200",
        };
      case "IMAGE":
        return {
          icon: <ImageIcon size={14} />,
          label: "Image / Diagram",
          bg: "bg-blue-50 text-blue-700 border-blue-200",
        };
      case "PPT":
        return {
          icon: <Presentation size={14} />,
          label: "PPT / Slides",
          bg: "bg-amber-50 text-amber-700 border-amber-200",
        };
      case "VIDEO":
        return {
          icon: <Video size={14} />,
          label: "Video Lecture",
          bg: "bg-purple-50 text-purple-700 border-purple-200",
        };
      case "URL":
        return {
          icon: <LinkIcon size={14} />,
          label: "External Link",
          bg: "bg-cyan-50 text-cyan-700 border-cyan-200",
        };
      case "AI_CONTENT":
        return {
          icon: <Bot size={14} />,
          label: "ChatGPT Notes",
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      default:
        return {
          icon: <FileText size={14} />,
          label: "Resource",
          bg: "bg-slate-50 text-slate-700 border-slate-200",
        };
    }
  };

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F8FAFC] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Page Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2.5 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  Course Resources &amp; Notes
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setRefreshing(true);
                  setRefreshTrigger((prev) => prev + 1);
                }}
                disabled={refreshing}
                className="p-2.5 min-h-[44px] bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold shadow-xs disabled:opacity-60"
                title="Refresh resources"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin text-[#FF5500]" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-5 sm:p-8 lg:p-10 space-y-6 max-w-[1400px] w-full mx-auto">
          {/* Batch Selector Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Layers size={18} className="text-[#FF5500]" />
                  Your Batch Learning Materials
                </h2>
              </div>

              {/* Course & Batch Selectors */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px]">
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] appearance-none pr-8 outline-none focus:border-[#FF5500]"
                  >
                    {COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-3 text-slate-400 pointer-events-none"
                  />
                </div>

                <div className="relative min-w-[140px]">
                  <select
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] appearance-none pr-8 outline-none focus:border-[#FF5500]"
                  >
                    {BATCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-3 text-slate-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>

            {/* Type Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">
                Filter:
              </span>
              {[
                { type: "ALL", label: "All Items" },
                { type: "PDF", label: "PDF Documents", icon: <FileText size={12} /> },
                { type: "IMAGE", label: "Images & Diagrams", icon: <ImageIcon size={12} /> },
                { type: "PPT", label: "Slides / PPT", icon: <Presentation size={12} /> },
                { type: "VIDEO", label: "Video Lectures", icon: <Video size={12} /> },
                { type: "URL", label: "External Links", icon: <LinkIcon size={12} /> },
                { type: "AI_CONTENT", label: "ChatGPT Notes", icon: <Bot size={12} /> },
              ].map((pill) => (
                <button
                  key={pill.type}
                  onClick={() => setTypeFilter(pill.type as "ALL" | ResourceType)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    typeFilter === pill.type
                      ? "bg-[#0F172A] text-white shadow-xs"
                      : "bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200"
                  }`}
                >
                  {pill.icon}
                  <span>{pill.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Resources Grid */}
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">
              Loading batch resources...
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="bg-white border border-dashed border-[#E2E8F0] rounded-2xl p-16 text-center space-y-3">
              <Inbox size={32} className="text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-[#0F172A]">
                No Resources Uploaded Yet for {selectedBatch}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Your mentor has not uploaded any materials for this batch yet. Check back soon for lecture notes, code cheat sheets, and recordings.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredResources.map((res) => {
                const badge = getResourceTypeBadge(res.resourceType);

                return (
                  <div
                    key={res.id}
                    className="bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-all group"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 ${badge.bg}`}
                        >
                          {badge.icon}
                          <span>{badge.label}</span>
                        </span>

                        <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {res.batch}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-sm font-extrabold text-[#0F172A] group-hover:text-[#FF5500] transition-colors line-clamp-2">
                        {res.title}
                      </h3>

                      {/* Description */}
                      {res.description && (
                        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                          {res.description}
                        </p>
                      )}

                      {/* Image Thumbnail */}
                      {res.resourceType === "IMAGE" && res.fileUrl && (
                        <div
                          onClick={() => setPreviewResource(res)}
                          className="mt-3 h-32 w-full rounded-xl overflow-hidden border border-slate-100 bg-slate-50 cursor-pointer relative"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={res.fileUrl}
                            alt={res.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform"
                          />
                        </div>
                      )}

                      {/* AI Content Preview Snippet */}
                      {res.resourceType === "AI_CONTENT" && res.content && (
                        <div
                          onClick={() => setPreviewResource(res)}
                          className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/60 font-mono text-[11px] text-slate-700 max-h-24 overflow-hidden relative cursor-pointer"
                        >
                          <p className="line-clamp-3 whitespace-pre-wrap">
                            {res.content}
                          </p>
                          <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-slate-50 to-transparent" />
                        </div>
                      )}
                    </div>

                    {/* Bottom Metadata & Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[11px] text-slate-400">
                        {new Date(res.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {res.resourceType === "AI_CONTENT" ? (
                          <button
                            onClick={() => setPreviewResource(res)}
                            className="px-3 py-1.5 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                          >
                            <Eye size={14} />
                            <span>Read Notes</span>
                          </button>
                        ) : res.resourceType === "URL" ||
                          (res.resourceType === "VIDEO" && res.externalUrl) ? (
                          <a
                            href={res.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0F172A] rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                          >
                            <ExternalLink size={14} />
                            <span>Open Link</span>
                          </a>
                        ) : res.fileUrl ? (
                          <a
                            href={res.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={res.fileName || "resource"}
                            className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold shadow-xs"
                          >
                            <Download size={14} />
                            <span>Download</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Read / Preview Modal */}
        {previewResource && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-up my-8">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  {previewResource.resourceType === "AI_CONTENT" ? (
                    <Bot size={18} className="text-emerald-600" />
                  ) : (
                    <FileText size={18} className="text-[#FF5500]" />
                  )}
                  <h3 className="font-extrabold text-base text-[#0F172A]">
                    {previewResource.title}
                  </h3>
                </div>
                <button
                  onClick={() => setPreviewResource(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#FF5500] bg-[#FFF4ED] px-2 py-0.5 rounded">
                    {previewResource.batch}
                  </span>
                  <span className="text-slate-500">
                    {previewResource.courseName}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-400">
                    Mentor: {previewResource.mentorName}
                  </span>
                </div>

                {previewResource.description && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {previewResource.description}
                  </p>
                )}

                {previewResource.resourceType === "IMAGE" &&
                  previewResource.fileUrl && (
                    <div className="rounded-xl overflow-hidden border border-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewResource.fileUrl}
                        alt={previewResource.title}
                        className="w-full object-contain max-h-[500px]"
                      />
                    </div>
                  )}

                {previewResource.content && (
                  <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs whitespace-pre-wrap leading-relaxed overflow-x-auto">
                    {previewResource.content}
                  </div>
                )}
              </div>

              <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
