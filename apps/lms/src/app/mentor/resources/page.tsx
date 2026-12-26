"use client";

import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorResources,
  addMentorResource,
  deleteMentorResource,
  uploadMentorFile,
} from "@/lib/api";
import {
  Menu,
  ChevronDown,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Presentation,
  Video,
  Link as LinkIcon,
  Bot,
  Trash2,
  ExternalLink,
  Download,
  Eye,
  CheckCircle2,
  RefreshCw,
  Plus,
  X,
  Layers,
  Sparkles,
} from "lucide-react";

export type ResourceType =
  | "PDF"
  | "IMAGE"
  | "PPT"
  | "VIDEO"
  | "URL"
  | "AI_CONTENT";

export interface BatchResource {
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

export default function MentorResourcesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [resources, setResources] = useState<BatchResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [selectedCourse, setSelectedCourse] = useState("Python Full Stack Bootcamp");
  const [selectedBatch, setSelectedBatch] = useState("Batch 1");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ResourceType>("ALL");

  // Upload Form State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [resourceType, setResourceType] = useState<ResourceType>("PDF");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [aiContent, setAiContent] = useState("");
  const [targetBatch, setTargetBatch] = useState("Batch 1");
  const [targetCourse, setTargetCourse] = useState("Python Full Stack Bootcamp");

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Preview Modal State
  const [previewResource, setPreviewResource] = useState<BatchResource | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function fetchResources() {
      try {
        const data = await getMentorResources(
          selectedCourse === "All Courses" ? undefined : selectedCourse,
          selectedBatch === "All Batches" ? undefined : selectedBatch
        );
        if (!ignore) {
          setResources(Array.isArray(data) ? data : []);
          setLoading(false);
          setRefreshing(false);
        }
      } catch (err) {
        console.error("Failed to load resources:", err);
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

  // Handle File Selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    try {
      setIsUploadingFile(true);
      const res = await uploadMentorFile(file);
      if (res?.url) {
        setUploadedFileUrl(res.url);
        setUploadedFileName(file.name);
        const sizeFormatted =
          file.size > 1024 * 1024
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.round(file.size / 1024)} KB`;
        setUploadedFileSize(sizeFormatted);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^/.]+$/, ""));
        }
      }
    } catch (err) {
      console.error("File upload failed:", err);
      showToast("File upload failed. Please try again.");
    } finally {
      setIsUploadingFile(false);
    }
  };

  // Submit New Resource
  const handlePublishResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Please provide a resource title.");
      return;
    }

    if (
      (resourceType === "PDF" ||
        resourceType === "IMAGE" ||
        resourceType === "PPT") &&
      !uploadedFileUrl
    ) {
      showToast("Please choose and upload a file first.");
      return;
    }

    if (resourceType === "URL" && !externalUrl.trim()) {
      showToast("Please enter a valid URL.");
      return;
    }

    if (resourceType === "VIDEO" && !uploadedFileUrl && !externalUrl.trim()) {
      showToast("Please upload a video or enter a video URL.");
      return;
    }

    if (resourceType === "AI_CONTENT" && !aiContent.trim()) {
      showToast("Please enter ChatGPT / lecture content.");
      return;
    }

    try {
      setIsSubmitting(true);
      await addMentorResource({
        title: title.trim(),
        courseName: targetCourse,
        batch: targetBatch,
        resourceType,
        fileUrl: uploadedFileUrl || "",
        fileName: uploadedFileName || selectedFile?.name || "",
        fileSize: uploadedFileSize || "",
        externalUrl: externalUrl.trim(),
        content: aiContent.trim(),
        description: description.trim(),
      });

      showToast(`Resource published to ${targetBatch}!`);
      setIsUploadModalOpen(false);

      // Reset form
      setTitle("");
      setDescription("");
      setExternalUrl("");
      setAiContent("");
      setSelectedFile(null);
      setUploadedFileUrl(null);
      setUploadedFileName(null);
      setUploadedFileSize(null);

      // Refresh list
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to publish resource:", err);
      showToast("Failed to publish resource.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Resource
  const handleDeleteResource = async (id: string, resourceTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${resourceTitle}"?`)) return;

    try {
      await deleteMentorResource(id);
      showToast("Resource deleted successfully.");
      setResources((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Failed to delete resource:", err);
      showToast("Failed to delete resource.");
    }
  };

  // Filtered by type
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
          label: "Video Recording",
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
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#0F172A] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-5 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={24} />
              </button>
              <div>
                <span className="text-[11px] font-bold text-[#FF5500] uppercase tracking-wider block">
                  Course Operations / Batch Materials
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  Resources &amp; Batch Materials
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
                className="p-2.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold shadow-xs disabled:opacity-60"
                title="Refresh batch library"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin text-[#FF5500]" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                onClick={() => {
                  setTargetCourse(selectedCourse);
                  setTargetBatch(selectedBatch);
                  setIsUploadModalOpen(true);
                }}
                className="bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-colors flex items-center gap-2 shadow-sm"
              >
                <Plus size={16} />
                <span>Upload to Batch</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="p-5 sm:p-8 lg:p-10 space-y-6 max-w-[1400px] w-full mx-auto">
          {/* Top Scope Banner & Selector */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                  <Layers size={18} className="text-[#FF5500]" />
                  Active Teaching Batch
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Uploaded resources are distributed strictly to learners in this specific batch and made accessible to Administrators.
                </p>
              </div>

              {/* Course & Batch Selectors */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Course Dropdown */}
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

                {/* Batch Dropdown */}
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

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">
                Resource Types:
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

          {/* Resources Grid / Cards */}
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">
              Loading batch library...
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="bg-white border border-dashed border-[#E2E8F0] rounded-2xl p-16 text-center space-y-4">
              <div className="w-14 h-14 bg-[#FFF4ED] text-[#FF5500] rounded-2xl flex items-center justify-center mx-auto">
                <UploadCloud size={28} />
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                No Resources Uploaded Yet for {selectedBatch}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                You can upload PDFs, architecture images, PPT presentations, video lessons, external tool links, or copy ChatGPT code &amp; prompt notes for this batch.
              </p>
              <button
                onClick={() => {
                  setTargetCourse(selectedCourse);
                  setTargetBatch(selectedBatch);
                  setIsUploadModalOpen(true);
                }}
                className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-2 shadow-xs"
              >
                <Plus size={15} />
                <span>Upload First Resource</span>
              </button>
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

                      {/* Image Thumbnail Preview */}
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
                        {/* View / Download / Open */}
                        {res.resourceType === "AI_CONTENT" ? (
                          <button
                            onClick={() => setPreviewResource(res)}
                            className="p-1.5 text-slate-600 hover:text-[#FF5500] hover:bg-slate-100 rounded-lg transition-colors"
                            title="Read AI Notes"
                          >
                            <Eye size={16} />
                          </button>
                        ) : res.resourceType === "URL" ||
                          (res.resourceType === "VIDEO" && res.externalUrl) ? (
                          <a
                            href={res.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-slate-600 hover:text-[#FF5500] hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                            title="Open Link"
                          >
                            <ExternalLink size={15} />
                            <span>Open</span>
                          </a>
                        ) : res.fileUrl ? (
                          <a
                            href={res.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={res.fileName || "resource"}
                            className="p-1.5 text-slate-600 hover:text-[#FF5500] hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-bold"
                            title="Download / View"
                          >
                            <Download size={15} />
                            <span>Download</span>
                          </a>
                        ) : null}

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteResource(res.id, res.title)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete resource"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upload / Add Resource Modal */}
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-up my-8">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <UploadCloud size={18} className="text-[#FF5500]" />
                  <h3 className="font-extrabold text-base text-[#0F172A]">
                    Upload Batch Resource
                  </h3>
                </div>
                <button
                  onClick={() => setIsUploadModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handlePublishResource} className="p-6 space-y-4">
                {/* Course & Batch Targets */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                      Target Course
                    </label>
                    <select
                      value={targetCourse}
                      onChange={(e) => setTargetCourse(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                    >
                      {COURSES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                      Target Batch (Only this batch receives)
                    </label>
                    <select
                      value={targetBatch}
                      onChange={(e) => setTargetBatch(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                    >
                      {BATCHES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Resource Type Selection */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1.5">
                    Resource Type
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      { type: "PDF", label: "PDF / Doc", icon: <FileText size={16} /> },
                      { type: "IMAGE", label: "Image", icon: <ImageIcon size={16} /> },
                      { type: "PPT", label: "Slides / PPT", icon: <Presentation size={16} /> },
                      { type: "VIDEO", label: "Video", icon: <Video size={16} /> },
                      { type: "URL", label: "Web Link", icon: <LinkIcon size={16} /> },
                      { type: "AI_CONTENT", label: "ChatGPT Notes", icon: <Bot size={16} /> },
                    ].map((btn) => (
                      <button
                        key={btn.type}
                        type="button"
                        onClick={() => {
                          setResourceType(btn.type as ResourceType);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                          resourceType === btn.type
                            ? "bg-[#FFF4ED] border-[#FF5500] text-[#FF5500] ring-1 ring-[#FF5500]"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {btn.icon}
                        <span className="text-[11px] text-center leading-tight">
                          {btn.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Resource Title */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                    Resource Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Python Decorators & Generators Masterclass Notes"
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                    Short Description / Key Takeaways
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description for learners..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                {/* Dynamic Content based on Type */}
                {/* 1. File Upload (PDF, Image, PPT, Video) */}
                {(resourceType === "PDF" ||
                  resourceType === "IMAGE" ||
                  resourceType === "PPT" ||
                  (resourceType === "VIDEO" && !externalUrl)) && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                      Upload File ({resourceType})
                    </label>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-[#E2E8F0] hover:border-[#FF5500] rounded-xl p-6 text-center cursor-pointer transition-colors bg-[#F8FAFC]"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept={
                          resourceType === "IMAGE"
                            ? "image/*"
                            : resourceType === "PDF"
                            ? ".pdf,.docx,.doc,.txt"
                            : resourceType === "PPT"
                            ? ".pptx,.ppt,.pdf"
                            : "video/*"
                        }
                        onChange={handleFileChange}
                      />
                      <UploadCloud
                        size={28}
                        className="text-slate-400 mx-auto mb-2"
                      />
                      {isUploadingFile ? (
                        <p className="text-xs font-bold text-[#FF5500] animate-pulse">
                          Uploading to storage...
                        </p>
                      ) : uploadedFileName ? (
                        <div>
                          <p className="text-xs font-bold text-[#0F172A]">
                            ✓ {uploadedFileName}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {uploadedFileSize} • Click to replace
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-bold text-slate-700">
                            Click to select {resourceType} file
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Supports {resourceType === "IMAGE" ? "PNG, JPG, SVG, WebP" : resourceType === "PPT" ? "PPTX, PPT, PDF" : resourceType === "VIDEO" ? "MP4, WebM" : "PDF, DOCX"}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. URL Input (URL or Video Link) */}
                {(resourceType === "URL" || resourceType === "VIDEO") && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 uppercase block mb-1">
                      {resourceType === "VIDEO"
                        ? "Or Paste Video / Loom / Drive Link"
                        : "External Website / GitHub / Tool Link *"}
                    </label>
                    <input
                      type="url"
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                    />
                  </div>
                )}

                {/* 3. AI / ChatGPT Content & Notes */}
                {resourceType === "AI_CONTENT" && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-600 uppercase flex items-center gap-1.5">
                        <Sparkles size={13} className="text-[#FF5500]" />
                        ChatGPT Generated Notes &amp; Python Code *
                      </label>
                      <span className="text-[10px] text-slate-400">
                        Paste markdown or prompt notes
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      value={aiContent}
                      onChange={(e) => setAiContent(e.target.value)}
                      placeholder="Paste ChatGPT summary, Python code snippets, prompt explanations, cheat sheets..."
                      className="w-full p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-mono leading-relaxed outline-none focus:border-[#FF5500] focus:bg-white"
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(false)}
                    className="px-4 py-2.5 border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || isUploadingFile}
                    className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors shadow-xs disabled:opacity-50 flex items-center gap-2"
                  >
                    <UploadCloud size={15} />
                    <span>{isSubmitting ? "Publishing..." : `Publish to ${targetBatch}`}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Read / Preview Modal for AI Notes & Full Content */}
        {previewResource && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-up my-8">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <Bot size={18} className="text-emerald-600" />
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
                    {new Date(previewResource.createdAt).toLocaleDateString()}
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
