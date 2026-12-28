"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Menu,
  Download,
  Upload,
  CheckCircle2,
  Clock,
  Inbox,
  User,
  Users,
  FileText,
  Lock,
  ExternalLink,
} from "lucide-react";
import { uploadMentorFile, fetchWithAuth } from "@/lib/api";

interface StudentAssignment {
  id: string;
  title: string;
  assignTo: "COURSE" | "INDIVIDUAL";
  courseId?: string;
  courseTitle: string;
  pdfUrl: string;
  pdfFileName?: string;
  description?: string;
  dueDate?: string;
  maxScore?: number;
  mentorName?: string;
  createdAt?: number;
  submission?: {
    id: string;
    submissionPdfUrl?: string;
    submissionPdfName?: string;
    submissionUrl?: string;
    studentNote?: string;
    grade?: number | string;
    feedback?: string;
    status: string;
    submittedAt?: number;
  } | null;
}

export default function StudentAssignments() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<StudentAssignment | null>(null);

  // Submission State
  const [submissionPdf, setSubmissionPdf] = useState<File | null>(null);
  const [studentNote, setStudentNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const detailSectionRef = useRef<HTMLDivElement>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadAssignments() {
      try {
        const res = await fetchWithAuth("/student/assignments");
        if (res.ok) {
          const data = await res.json();
          const valid = Array.isArray(data) ? data : [];
          if (!ignore) {
            setAssignments(valid);
            setSelectedAssignment((prev) => {
              if (!prev && valid.length > 0) return valid[0];
              if (prev) {
                const updated = valid.find((a: StudentAssignment) => a.id === prev.id);
                return updated || prev;
              }
              return null;
            });
          }
        }
      } catch (err) {
        console.warn("Failed to fetch student assignments:", err);
      }
    }

    loadAssignments();
    const interval = setInterval(loadAssignments, 15000);
    const onFocus = () => loadAssignments();
    window.addEventListener("focus", onFocus);

    return () => {
      ignore = true;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshTrigger]);

  const handleSelect = (a: StudentAssignment) => {
    setSelectedAssignment(a);
    setSubmissionPdf(null);
    setStudentNote(a.submission?.studentNote || "");
    setSubmitSuccess(false);
    setSubmitError(null);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => detailSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  };

  const handleSubmitSolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setSubmitError(null);

    if (!submissionPdf && !selectedAssignment.submission?.submissionPdfUrl) {
      setSubmitError("Please upload your completed assignment PDF.");
      return;
    }

    try {
      setIsSubmitting(true);

      let pdfUrl = selectedAssignment.submission?.submissionPdfUrl || "";
      let pdfName = selectedAssignment.submission?.submissionPdfName || "";

      if (submissionPdf) {
        const uploadRes = await uploadMentorFile(submissionPdf);
        if (!uploadRes?.url) throw new Error("Failed to upload solution PDF.");
        pdfUrl = uploadRes.url;
        pdfName = submissionPdf.name;
      }

      const res = await fetchWithAuth("/student/assignments", {
        method: "POST",
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          assignmentTitle: selectedAssignment.title,
          courseId: selectedAssignment.courseId,
          courseTitle: selectedAssignment.courseTitle,
          submissionPdfUrl: pdfUrl,
          submissionPdfName: pdfName,
          studentNote: studentNote.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to submit assignment.");
      }

      setSubmitSuccess(true);
      setSubmissionPdf(null);
      setRefreshTrigger((c) => c + 1);
      setTimeout(() => setSubmitSuccess(false), 3500);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit solution.");
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#fafafa] font-outfit overflow-hidden">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 lg:ml-[260px] pb-24 lg:pb-10">
        <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-10 flex flex-col gap-5 sm:gap-6">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight truncate">
                Assignments
              </h1>
            </div>
          </div>

          {/* Empty State */}
          {assignments.length === 0 ? (
            <div className="bg-white border border-[#e2e8f0] rounded-xl p-12 text-center flex flex-col items-center justify-center gap-3 shadow-2xs">
              <div className="size-16 rounded-full bg-orange-50 flex items-center justify-center text-[#ff4d00] mb-1">
                <Inbox size={32} />
              </div>
              <h3 className="text-lg font-bold text-[#0f172a]">No Assignments Available</h3>
              <p className="text-sm text-[#64748b] max-w-md">
                There are currently no assignments uploaded for your enrolled course batches or assigned to you individually.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: List of Assignments */}
              <div className="flex flex-col gap-3">
                <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-2xs">
                  <div className="p-4 border-b border-[#e2e8f0] bg-slate-50/70">
                    <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider">
                      Your Assignments ({assignments.length})
                    </h3>
                  </div>

                  <div className="divide-y divide-[#f1f5f9] max-h-[300px] lg:max-h-none overflow-y-auto custom-scrollbar">
                    {assignments.map((a) => {
                      const isSelected = a.id === selectedAssignment?.id;
                      const hasSubmitted = !!a.submission;
                      const isGraded = a.submission?.status === "GRADED";

                      return (
                        <div
                          key={a.id}
                          onClick={() => handleSelect(a)}
                          className={`p-4 flex flex-col gap-1.5 cursor-pointer transition-all ${
                            isSelected
                              ? "bg-[#fff0ea] border-l-4 border-l-[#ff4d00]"
                              : "hover:bg-gray-50 border-l-4 border-l-transparent"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#0f172a] truncate">
                              {a.title}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                isGraded
                                  ? "bg-emerald-50 text-emerald-700"
                                  : hasSubmitted
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {isGraded ? "Graded" : hasSubmitted ? "Submitted" : "To Submit"}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b]">
                            <span className="truncate min-w-0">{a.courseTitle}</span>
                            {a.dueDate && <span className="shrink-0">Due: {a.dueDate}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Selected Assignment Details & Submission */}
              {selectedAssignment && (
                <div ref={detailSectionRef} className="lg:col-span-2 flex flex-col gap-5 min-w-0">
                  <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-6 shadow-2xs flex flex-col gap-5">
                    {/* Top Info */}
                    <div className="border-b border-[#f1f5f9] pb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-[#ff4d00] bg-orange-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                          {selectedAssignment.assignTo === "INDIVIDUAL" ? (
                            <>
                              <User size={12} /> Assigned to you individually
                            </>
                          ) : (
                            <>
                              <Users size={12} /> {selectedAssignment.courseTitle}
                            </>
                          )}
                        </span>

                        {selectedAssignment.dueDate && (
                          <span className="text-xs text-[#64748b] flex items-center gap-1.5 font-medium">
                            <Clock size={13} /> Due: {selectedAssignment.dueDate}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a]">
                        {selectedAssignment.title}
                      </h2>

                      {selectedAssignment.description && (
                        <p className="text-sm text-[#475569] mt-2.5 leading-relaxed bg-[#f8fafc] p-3.5 rounded-lg border border-[#e2e8f0]">
                          {selectedAssignment.description}
                        </p>
                      )}

                      {/* Mentor Attached PDF */}
                      {selectedAssignment.pdfUrl && (
                        <div className="mt-4">
                          <p className="text-xs font-bold text-[#0f172a] mb-1.5">
                            Assignment Document (Uploaded by Mentor):
                          </p>
                          <a
                            href={selectedAssignment.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto justify-center text-center bg-[#fff0ea] hover:bg-[#ffe5dc] border border-[#ff4d00]/30 text-[#ff4d00] text-xs sm:text-sm font-bold py-2.5 px-4 rounded-lg inline-flex items-center gap-2 transition-all"
                          >
                            <Download size={16} className="shrink-0" />
                            <span>Download / View Assignment PDF</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Graded Evaluation Card */}
                    {selectedAssignment.submission?.status === "GRADED" && (
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                            <CheckCircle2 size={16} />
                            Evaluated by Mentor
                          </span>
                          <span className="text-base sm:text-lg font-extrabold text-emerald-800">
                            Score: {selectedAssignment.submission.grade ?? "--"} / 100
                          </span>
                        </div>
                        {selectedAssignment.submission.feedback && (
                          <div className="mt-1 bg-white/80 p-3 rounded-lg border border-emerald-200 text-xs text-emerald-950">
                            <strong className="block text-emerald-900 mb-0.5">Feedback:</strong>
                            {selectedAssignment.submission.feedback}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Submission Section: Read-Only when Graded, or Form when Pending/Not Submitted */}
                    {selectedAssignment.submission?.status === "GRADED" || selectedAssignment.submission?.grade != null ? (
                      <div className="flex flex-col gap-4 pt-3 border-t border-[#f1f5f9]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[#0f172a]">
                            Your Submitted Solution
                          </h3>
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                            <Lock size={12} />
                            Submissions Closed • Graded
                          </span>
                        </div>

                        {/* Submitted PDF details */}
                        <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileText size={20} />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs sm:text-sm font-bold text-[#0f172a] truncate">
                                {selectedAssignment.submission?.submissionPdfName || "Submitted_Solution.pdf"}
                              </span>
                              <span className="text-[11px] text-[#64748b]">
                                {selectedAssignment.submission?.submittedAt
                                  ? `Submitted on ${new Date(selectedAssignment.submission.submittedAt).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}`
                                  : "Completed Solution Document"}
                              </span>
                            </div>
                          </div>

                          {selectedAssignment.submission?.submissionPdfUrl && (
                            <a
                              href={selectedAssignment.submission.submissionPdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold py-2 px-3.5 rounded-lg inline-flex items-center justify-center gap-1.5 transition-all shadow-2xs shrink-0 cursor-pointer"
                            >
                              <Download size={14} />
                              <span>View / Download Submitted PDF</span>
                            </a>
                          )}
                        </div>

                        {/* Student Note if provided */}
                        {selectedAssignment.submission?.studentNote && (
                          <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-xl p-3.5 flex flex-col gap-1">
                            <span className="text-xs font-bold text-[#475569]">
                              Your Notes for Mentor:
                            </span>
                            <p className="text-xs text-[#0f172a] leading-relaxed">
                              {selectedAssignment.submission.studentNote}
                            </p>
                          </div>
                        )}

                        <div className="text-xs text-[#64748b] bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center gap-2">
                          <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                          <span>
                            This assignment has been evaluated and graded by your mentor. Resubmissions are closed.
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Submission Form */
                      <form onSubmit={handleSubmitSolution} className="flex flex-col gap-4">
                        <h3 className="text-base font-bold text-[#0f172a]">
                          {selectedAssignment.submission ? "Your Submitted Solution" : "Submit Your Assignment"}
                        </h3>

                        {submitError && (
                          <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg border border-red-200">
                            {submitError}
                          </div>
                        )}

                        {submitSuccess && (
                          <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-lg border border-emerald-200 font-semibold">
                            Assignment solution submitted successfully!
                          </div>
                        )}

                        {/* PDF Upload */}
                        <div>
                          <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                            Upload Your Solution PDF *
                          </label>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setSubmissionPdf(e.target.files[0]);
                              }
                            }}
                          />

                          <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-[#e2e8f0] hover:border-[#ff4d00] rounded-xl p-5 flex flex-col items-center justify-center text-center bg-[#f8fafc] cursor-pointer transition-all"
                          >
                            <div className="size-10 rounded-full bg-orange-50 text-[#ff4d00] flex items-center justify-center mb-1.5">
                              <Upload size={18} />
                            </div>
                            {submissionPdf ? (
                              <div className="flex flex-col items-center max-w-full min-w-0">
                                <span className="text-xs font-bold text-[#0f172a] break-all max-w-full">
                                  {submissionPdf.name}
                                </span>
                                <span className="text-[11px] text-[#64748b]">
                                  {(submissionPdf.size / (1024 * 1024)).toFixed(2)} MB • Click to replace
                                </span>
                              </div>
                            ) : selectedAssignment.submission?.submissionPdfUrl ? (
                              <div className="flex flex-col items-center max-w-full min-w-0">
                                <span className="text-xs font-bold text-emerald-700 break-all max-w-full">
                                  Previously Uploaded: {selectedAssignment.submission.submissionPdfName || "Solution.pdf"}
                                </span>
                                <span className="text-[11px] text-[#64748b]">
                                  Click to upload a new PDF revision
                                </span>
                              </div>
                            ) : (
                              <>
                                <p className="text-xs font-bold text-[#0f172a]">
                                  Click to browse or drop your solution PDF
                                </p>
                                <p className="text-[11px] text-[#94a3b8] mt-0.5">PDF documents only</p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Notes for Mentor */}
                        <div>
                          <label className="block text-xs font-bold text-[#0f172a] mb-1.5">
                            Notes / Explanation for Mentor (Optional)
                          </label>
                          <textarea
                            rows={2}
                            value={studentNote}
                            onChange={(e) => setStudentNote(e.target.value)}
                            placeholder="Add any notes, assumptions, or questions for your mentor..."
                            className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-lg p-2.5 text-xs text-[#0f172a] outline-none focus:border-[#ff4d00] resize-y"
                          />
                        </div>

                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full sm:w-auto justify-center bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-lg transition-all shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                          >
                            <Upload size={15} />
                            <span>
                              {isSubmitting
                                ? "Submitting..."
                                : selectedAssignment.submission
                                ? "Re-Submit Solution PDF"
                                : "Submit Solution PDF"}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
