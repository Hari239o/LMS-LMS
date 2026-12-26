"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorProjects,
  getMentorCourses,
  getMentorStudents,
  uploadMentorFile,
  deleteMentorProject,
  fetchWithAuth,
} from "@/lib/api";
import {
  Bell,
  Menu,
  FileText,
  Upload,
  Download,
  Trash2,
  Calendar,
  User,
  Users,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  Search,
  Briefcase,
} from "lucide-react";

interface ProjectRecord {
  id: string;
  title: string;
  assignTo: "COURSE" | "INDIVIDUAL";
  courseId?: string;
  courseTitle: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfSize?: number;
  description?: string;
  dueDate?: string;
  deadline?: string;
  createdAt?: number;
  status?: string;
}

interface ProjectSubmissionRecord {
  id: string;
  projectBriefId?: string;
  projectTitle?: string;
  courseTitle?: string;
  studentName?: string;
  studentEmail?: string;
  submissionPdfUrl?: string;
  submissionPdfName?: string;
  repoUrl?: string;
  notes?: string;
  grade?: number | string;
  feedback?: string;
  status?: string;
  submittedAt?: number;
}

export default function MentorProjectsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [submissions, setSubmissions] = useState<ProjectSubmissionRecord[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [students, setStudents] = useState<Array<{ id: string; name: string; course: string; email?: string }>>([]);

  // Tabs
  const [activeTab, setActiveTab] = useState<"projects" | "submissions">("projects");
  const [searchQuery, setSearchQuery] = useState("");

  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [assignTo, setAssignTo] = useState<"COURSE" | "INDIVIDUAL">("COURSE");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Grading Modal
  const [selectedSub, setSelectedSub] = useState<ProjectSubmissionRecord | null>(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [isGrading, setIsGrading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadAllData = useCallback(async () => {
    try {
      const [projRes, subsRes, coursesRes, studentsRes] = await Promise.all([
        getMentorProjects().catch(() => []),
        fetchWithAuth("/mentor/projects?type=submissions").then((r) => (r.ok ? r.json() : [])).catch(() => []),
        getMentorCourses().catch(() => []),
        getMentorStudents().catch(() => []),
      ]);

      const validProjects: ProjectRecord[] = Array.isArray(projRes) ? projRes : [];
      setProjects(validProjects);

      const validSubs: ProjectSubmissionRecord[] = Array.isArray(subsRes) ? subsRes : [];
      setSubmissions(validSubs);

      const validCourses = Array.isArray(coursesRes)
        ? coursesRes.map((c: { id?: string; courseId?: string; title?: string; name?: string }) => ({
            id: c.id || c.courseId || "",
            title: c.title || c.name || "Assigned Course",
          }))
        : [];
      setCourses(validCourses);
      if (validCourses.length > 0 && !selectedCourse) {
        setSelectedCourse(validCourses[0].title);
      }

      const rawStudents = Array.isArray(studentsRes)
        ? studentsRes
        : Array.isArray(studentsRes?.students)
        ? studentsRes.students
        : [];
      const validStudents = rawStudents.map((s: { id?: string; _id?: { toString(): string } | string; name?: string; course?: string; email?: string }) => ({
        id: s.id || (typeof s._id === "object" ? s._id?.toString() : String(s._id || "")),
        name: s.name || "Student",
        course: s.course || "",
        email: s.email || "",
      }));
      setStudents(validStudents);
      if (validStudents.length > 0 && !selectedStudentId) {
        setSelectedStudentId(validStudents[0].id);
      }
    } catch (err) {
      console.warn("Failed to load mentor project data:", err);
    }
  }, [selectedCourse, selectedStudentId]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!title.trim()) {
      setUploadError("Please provide a project title.");
      return;
    }

    if (!pdfFile) {
      setUploadError("Please select a PDF file to upload.");
      return;
    }

    if (pdfFile.type !== "application/pdf" && !pdfFile.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Only PDF files are allowed. Please upload a .pdf file.");
      return;
    }

    try {
      setIsUploading(true);

      // Step 1: Upload PDF
      const uploadRes = await uploadMentorFile(pdfFile);
      if (!uploadRes?.url) throw new Error("PDF upload failed. Please try again.");

      // Step 2: Target Info
      let courseTitle = selectedCourse;
      const targetCourseId = courses.find((c) => c.title === selectedCourse)?.id || "";
      let studentName = "";
      let studentEmail = "";

      if (assignTo === "INDIVIDUAL") {
        const student = students.find((s) => s.id === selectedStudentId);
        if (student) {
          studentName = student.name;
          studentEmail = student.email || "";
          courseTitle = student.course || courseTitle;
        }
      }

      // Step 3: Save to MongoDB
      const res = await fetchWithAuth("/mentor/projects", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          assignTo,
          courseId: targetCourseId,
          courseTitle: courseTitle || "Assigned Course",
          studentId: assignTo === "INDIVIDUAL" ? selectedStudentId : "",
          studentName,
          studentEmail,
          pdfUrl: uploadRes.url,
          pdfFileName: pdfFile.name,
          pdfSize: pdfFile.size,
          dueDate,
          description: description.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create project");
      }

      const newProj = await res.json();
      if (newProj?.id) {
        setProjects((prev) => [newProj, ...prev]);
      }

      setTitle("");
      setDescription("");
      setDueDate("");
      setPdfFile(null);
      setIsUploadModalOpen(false);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Failed to upload project");
    } finally {
      setIsUploading(false);
    }
  };


  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await deleteMentorProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleGradeSubmission = async () => {
    if (!selectedSub) return;
    try {
      setIsGrading(true);
      const res = await fetchWithAuth(`/mentor/projects/submissions/${selectedSub.id}/grade`, {
        method: "PUT",
        body: JSON.stringify({
          feedback: feedbackInput.trim(),
          grade: gradeInput,
          status: "REVIEWED",
        }),
      });

      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === selectedSub.id
              ? { ...s, grade: gradeInput, feedback: feedbackInput.trim(), status: "REVIEWED" }
              : s
          )
        );
        setSelectedSub(null);
      }
    } catch (err) {
      console.error("Grading failed:", err);
    } finally {
      setIsGrading(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.courseTitle.toLowerCase().includes(q) ||
      (p.studentName || "").toLowerCase().includes(q)
    );
  });

  const filteredSubmissions = submissions.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (s.studentName || "").toLowerCase().includes(q) ||
      (s.projectTitle || "").toLowerCase().includes(q) ||
      (s.courseTitle || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-4 sm:px-8 lg:px-10 h-16 sm:h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-3 w-full max-w-[1600px] mx-auto min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                className="lg:hidden p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer shrink-0"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] tracking-tight truncate">
                Projects
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg flex items-center gap-1.5 sm:gap-2 transition-all shadow-xs cursor-pointer min-h-[40px]"
              >
                <Upload size={15} />
                <span className="hidden sm:inline">Upload Project PDF</span>
                <span className="sm:hidden">Upload</span>
              </button>

              <button
                className="size-10 bg-white border border-[#E2E8F0] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-xs shrink-0"
                aria-label="Notifications"
              >
                <Bell size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Container */}
        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1600px] w-full mx-auto">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748b] uppercase">Uploaded Project PDFs</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">
                  {projects.length}
                </p>
              </div>
              <div className="size-12 rounded-lg bg-orange-50 text-[#ff4d00] flex items-center justify-center">
                <Briefcase size={24} />
              </div>
            </div>

            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748b] uppercase">Project Submissions</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">
                  {submissions.length}
                </p>
              </div>
              <div className="size-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Users size={24} />
              </div>
            </div>

            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#64748b] uppercase">Pending Reviews</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] mt-1">
                  {submissions.filter((s) => s.status !== "REVIEWED").length}
                </p>
              </div>
              <div className="size-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Clock size={24} />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-1">
            <div className="flex gap-6 text-sm font-bold">
              <button
                onClick={() => setActiveTab("projects")}
                className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
                  activeTab === "projects"
                    ? "border-[#ff4d00] text-[#0f172a]"
                    : "border-transparent text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                <span>Uploaded Projects ({projects.length})</span>
              </button>
              <button
                onClick={() => setActiveTab("submissions")}
                className={`pb-3 transition-colors border-b-2 flex items-center gap-2 ${
                  activeTab === "submissions"
                    ? "border-[#ff4d00] text-[#0f172a]"
                    : "border-transparent text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                <span>Student Submissions ({submissions.length})</span>
              </button>
            </div>

            {/* Search */}
            <div className="relative w-64 hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full bg-white border border-[#e2e8f0] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#0f172a] outline-none focus:border-[#ff4d00]"
              />
            </div>
          </div>

          {/* Tab 1: Uploaded Projects */}
          {activeTab === "projects" && (
            <div>
              {filteredProjects.length === 0 ? (
                <div className="bg-white border border-[#e2e8f0] rounded-xl p-12 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
                  <div className="size-16 rounded-full bg-orange-50 flex items-center justify-center text-[#ff4d00] mb-1">
                    <Briefcase size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0f172a]">No Projects Uploaded Yet</h3>
                  <p className="text-sm text-[#64748b] max-w-md">
                    Upload a Project PDF for your entire course batch or assign it directly to an individual student.
                  </p>
                  <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="mt-3 bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-all shadow-xs"
                  >
                    <Upload size={16} />
                    <span>Upload First Project PDF</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProjects.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white border border-[#e2e8f0] rounded-xl p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#ff4d00]/40 transition-all"
                    >
                      <div>
                        {/* Target Badge */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          {p.assignTo === "INDIVIDUAL" ? (
                            <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              <User size={12} />
                              Individual: {p.studentName || "Student"}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                              <Users size={12} />
                              Batch: {p.courseTitle}
                            </span>
                          )}

                          <button
                            onClick={() => handleDeleteProject(p.id)}
                            className="text-gray-400 hover:text-red-600 transition-colors p-1"
                            title="Delete Project"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <h3 className="font-bold text-base text-[#0f172a] leading-snug">
                          {p.title}
                        </h3>

                        {p.description && (
                          <p className="text-xs text-[#64748b] mt-2 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        )}
                      </div>

                      {/* PDF Action & Details */}
                      <div className="pt-3 border-t border-[#f1f5f9] flex flex-col gap-2.5">
                        <div className="flex items-center justify-between text-xs text-[#64748b]">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} className="text-[#94a3b8]" />
                            {p.dueDate || p.deadline ? `Due: ${p.dueDate || p.deadline}` : "No deadline"}
                          </span>
                          <span className="text-[11px] text-[#94a3b8]">
                            {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}
                          </span>
                        </div>

                        <a
                          href={p.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-[#f8fafc] hover:bg-[#fff0ea] border border-[#e2e8f0] hover:border-[#ff4d00]/30 text-[#0f172a] text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-all"
                        >
                          <Download size={14} className="text-[#ff4d00]" />
                          <span className="truncate">Download / View Project PDF</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Student Submissions */}
          {activeTab === "submissions" && (
            <div>
              {filteredSubmissions.length === 0 ? (
                <div className="bg-white border border-[#e2e8f0] rounded-xl p-12 text-center flex flex-col items-center justify-center gap-3 shadow-xs">
                  <div className="size-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-1">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0f172a]">No Submissions Yet</h3>
                  <p className="text-sm text-[#64748b] max-w-md">
                    When students submit their work for your uploaded Project PDFs, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#f8fafc] text-[#475569] font-bold border-b border-[#e2e8f0]">
                        <tr>
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4">Project</th>
                          <th className="py-3 px-4">Submitted Solution / Link</th>
                          <th className="py-3 px-4">Status & Score</th>
                          <th className="py-3 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1f5f9]">
                        {filteredSubmissions.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3.5 px-4 font-bold text-[#0f172a]">
                              {s.studentName || "Student"}
                            </td>
                            <td className="py-3.5 px-4 text-[#475569]">
                              {s.projectTitle || "Project"}
                            </td>
                            <td className="py-3.5 px-4">
                              {s.submissionPdfUrl ? (
                                <a
                                  href={s.submissionPdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#ff4d00] hover:underline font-bold inline-flex items-center gap-1"
                                >
                                  <Download size={13} />
                                  <span>View Submitted PDF</span>
                                </a>
                              ) : s.repoUrl ? (
                                <a
                                  href={s.repoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline font-bold inline-flex items-center gap-1"
                                >
                                  <ExternalLink size={13} />
                                  <span>Open Repo / Demo</span>
                                </a>
                              ) : (
                                <span className="text-[#94a3b8]">No file attached</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {s.status === "REVIEWED" ? (
                                <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full text-xs font-bold">
                                  Reviewed {s.grade ? `(${s.grade}/100)` : ""}
                                </span>
                              ) : (
                                <span className="text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full text-xs font-bold">
                                  Pending Review
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => {
                                  setSelectedSub(s);
                                  setGradeInput(String(s.grade ?? ""));
                                  setFeedbackInput(s.feedback || "");
                                }}
                                className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-3 py-1.5 rounded-md transition-all shadow-2xs"
                              >
                                {s.status === "REVIEWED" ? "Update Review" : "Review"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upload Project PDF Modal */}
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl border border-[#e2e8f0] w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#e2e8f0]">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-lg bg-orange-50 text-[#ff4d00] flex items-center justify-center">
                    <Upload size={18} />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0f172a]">
                    Upload Project PDF
                  </h3>
                </div>
                <button
                  onClick={() => setIsUploadModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUploadSubmit} className="p-6 flex flex-col gap-4">
                {uploadError && (
                  <div className="bg-red-50 text-red-600 text-xs p-3 rounded-lg border border-red-200">
                    {uploadError}
                  </div>
                )}

                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Enterprise Full-Stack Capstone Project"
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[#0f172a] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Target Audience: Batch vs Individual */}
                <div>
                  <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                    Assign To *
                  </label>
                  <div className="grid grid-cols-2 gap-3 mb-2.5">
                    <button
                      type="button"
                      onClick={() => setAssignTo("COURSE")}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        assignTo === "COURSE"
                          ? "border-[#ff4d00] bg-orange-50/50 text-[#ff4d00]"
                          : "border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] hover:text-[#0f172a]"
                      }`}
                    >
                      <Users size={14} />
                      <span>Batch / Course</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAssignTo("INDIVIDUAL")}
                      className={`py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                        assignTo === "INDIVIDUAL"
                          ? "border-[#ff4d00] bg-orange-50/50 text-[#ff4d00]"
                          : "border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] hover:text-[#0f172a]"
                      }`}
                    >
                      <User size={14} />
                      <span>Individual Student</span>
                    </button>
                  </div>

                  {assignTo === "COURSE" ? (
                    <div>
                      <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[#0f172a] outline-none focus:border-[#ff4d00]"
                      >
                        {courses.map((c) => (
                          <option key={c.id || c.title} value={c.title}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-[#94a3b8] mt-1">
                        All students in this course batch will receive this project.
                      </p>
                    </div>
                  ) : (
                    <div>
                      {students.length > 0 ? (
                        <select
                          value={selectedStudentId}
                          onChange={(e) => setSelectedStudentId(e.target.value)}
                          className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[#0f172a] outline-none focus:border-[#ff4d00]"
                        >
                          {students.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.course || "Student"})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                          No enrolled students found. You can assign by Course/Batch above.
                        </p>
                      )}
                      <p className="text-[11px] text-[#94a3b8] mt-1">
                        This project PDF will be sent specifically to this individual student.
                      </p>
                    </div>
                  )}
                </div>

                {/* PDF File Upload */}
                <div>
                  <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                    Upload Project PDF *
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setPdfFile(e.target.files[0]);
                      }
                    }}
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[#e2e8f0] hover:border-[#ff4d00] rounded-xl p-5 flex flex-col items-center justify-center text-center bg-[#f8fafc] cursor-pointer transition-all"
                  >
                    <div className="size-10 rounded-full bg-orange-50 text-[#ff4d00] flex items-center justify-center mb-2">
                      <Upload size={20} />
                    </div>
                    {pdfFile ? (
                      <div className="flex flex-col items-center">
                        <span className="text-xs font-bold text-[#0f172a]">{pdfFile.name}</span>
                        <span className="text-[11px] text-[#64748b]">
                          {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB • Click to replace
                        </span>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs font-bold text-[#0f172a]">
                          Click to browse or drop project PDF here
                        </p>
                        <p className="text-[11px] text-[#94a3b8] mt-0.5">PDF documents only</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Deadline */}
                <div>
                  <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                    Deadline / Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[#0f172a] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                    Project Brief / Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short summary or deliverable requirements..."
                    className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg p-2.5 text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] resize-y"
                  />
                </div>

                {/* Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#e2e8f0]">
                  <button
                    type="button"
                    onClick={() => setIsUploadModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#64748b] hover:text-[#0f172a]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-lg transition-all shadow-xs disabled:opacity-50 flex items-center gap-2"
                  >
                    {isUploading ? (
                      <>
                        <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <span>Upload & Send Project PDF</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Grading Modal */}
        {selectedSub && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl border border-[#e2e8f0] w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
                <h3 className="text-base font-bold text-[#0f172a]">
                  Review Project: {selectedSub.studentName}
                </h3>
                <button
                  onClick={() => setSelectedSub(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div>
                <p className="text-xs text-[#64748b]">Project</p>
                <p className="text-sm font-bold text-[#0f172a]">{selectedSub.projectTitle}</p>
              </div>

              {selectedSub.submissionPdfUrl && (
                <a
                  href={selectedSub.submissionPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-orange-50 border border-orange-200 text-[#ff4d00] text-xs font-bold p-3 rounded-lg flex items-center justify-between"
                >
                  <span>Student Submitted PDF</span>
                  <Download size={14} />
                </a>
              )}

              {selectedSub.repoUrl && (
                <a
                  href={selectedSub.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-50 border border-blue-200 text-blue-600 text-xs font-bold p-3 rounded-lg flex items-center justify-between"
                >
                  <span>Student Repository / Live Demo</span>
                  <ExternalLink size={14} />
                </a>
              )}

              {selectedSub.notes && (
                <div className="bg-[#f8fafc] p-3 rounded-lg border border-[#e2e8f0] text-xs text-[#475569]">
                  <strong>Student Notes:</strong> {selectedSub.notes}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#0f172a] mb-1">
                  Grade / Score (out of 100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value)}
                  placeholder="e.g. 95"
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg px-3.5 py-2 text-sm text-[#0f172a] outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0f172a] mb-1">
                  Feedback for Student
                </label>
                <textarea
                  rows={3}
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Review comments and feedback..."
                  className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg p-2.5 text-xs text-[#0f172a] outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedSub(null)}
                  className="text-xs font-semibold text-[#64748b]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGradeSubmission}
                  disabled={isGrading}
                  className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-xs disabled:opacity-50"
                >
                  {isGrading ? "Saving..." : "Save Review & Grade"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
