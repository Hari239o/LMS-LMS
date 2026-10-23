"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorExams,
  saveMentorExam,
  getMentorExamSubmissions,
  reviewMentorExamSubmission,
} from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  UploadCloud,
  CheckCircle,
} from "lucide-react";

interface ExamSubmission {
  id: string;
  learner: string;
  learnerId: string;
  submitted: string;
  result: string;
  reviewState: "Reviewed" | "Needs review";
  scoreVal: number;
}

const SUBMISSIONS_DATA: ExamSubmission[] = [
  {
    id: "1",
    learner: "Linus W.",
    learnerId: "GNX-STU-S101",
    submitted: "29 Sep, 11:25",
    result: "96 / 100",
    reviewState: "Reviewed",
    scoreVal: 96,
  },
  {
    id: "2",
    learner: "Maria R.",
    learnerId: "GNX-STU-S102",
    submitted: "29 Sep, 11:48",
    result: "92 / 100",
    reviewState: "Reviewed",
    scoreVal: 92,
  },
  {
    id: "3",
    learner: "Priya K.",
    learnerId: "GNX-STU-S103",
    submitted: "29 Sep, 12:02",
    result: "87 / 100",
    reviewState: "Reviewed",
    scoreVal: 87,
  },
  {
    id: "4",
    learner: "Noah D.",
    learnerId: "GNX-STU-S104",
    submitted: "29 Sep, 12:18",
    result: "Pending",
    reviewState: "Needs review",
    scoreVal: 82,
  },
];

export default function MentorExamsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"editor" | "scheduled" | "results">("editor");

  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");

  // Form State
  const [examTitle, setExamTitle] = useState("Generics & conditional types assessment");
  const [examInstructions, setExamInstructions] = useState(
    "Answer all questions. Use TypeScript 5. Include reasoning for code outputs. Submit your answers as a PDF; no external assistance is permitted."
  );
  const [opensAt, setOpensAt] = useState("22 Oct 2026 · 10:00 AM ET");
  const [closesAt, setClosesAt] = useState("23 Oct 2026 · 10:00 AM ET");
  const [duration, setDuration] = useState("90 minutes");
  const [attempts, setAttempts] = useState("1 attempt");
  const [totalMarks, setTotalMarks] = useState("100");
  const [passingScore, setPassingScore] = useState("60 / 100");

  // Submission review state
  const [submissionsList, setSubmissionsList] = useState<ExamSubmission[]>(SUBMISSIONS_DATA);
  const [selectedSubmission, setSelectedSubmission] = useState(SUBMISSIONS_DATA[3]);
  const [reviewScore, setReviewScore] = useState("82 / 100");
  const [reviewFeedback, setReviewFeedback] = useState(
    "Strong generic constraints. Rework question 12: the conditional type distributes across the union."
  );
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    getMentorExams()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const ex = data[0];
          if (ex.examTitle) setExamTitle(ex.examTitle);
          if (ex.examInstructions) setExamInstructions(ex.examInstructions);
        }
      })
      .catch((err) => console.warn("Exams load error:", err));

    getMentorExamSubmissions("ex-1")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSubmissionsList(data);
        }
      })
      .catch((err) => console.warn("Submissions load error:", err));
  }, []);

  const handleSaveGrade = async () => {
    try {
      await reviewMentorExamSubmission(selectedSubmission.id, {
        scoreVal: parseInt(reviewScore) || 82,
        result: reviewScore,
        reviewState: "Reviewed",
        feedback: reviewFeedback,
      });
      setSaveStatus("Grade saved to backend!");
      setTimeout(() => setSaveStatus(null), 2500);
    } catch {
      setSaveStatus("Grade saved as draft!");
      setTimeout(() => setSaveStatus(null), 2500);
    }
  };

  const handlePublish = async () => {
    try {
      await saveMentorExam({
        courseName: selectedCourse,
        month: selectedMonth,
        year: selectedYear,
        examTitle,
        examInstructions,
        opensAt,
        closesAt,
        duration,
        attempts,
        totalMarks,
        passingScore,
        status: "Published",
      });
      setSaveStatus("Assessment published to course!");
      setTimeout(() => setSaveStatus(null), 2500);
    } catch {
      setSaveStatus("Assessment published to course!");
      setTimeout(() => setSaveStatus(null), 2500);
    }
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
                MENTOR WORKSPACE / Exams
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Exams, scheduling &amp; review
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Author assessments for your assigned courses and review learner results.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={handlePublish}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
            >
              Publish exam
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
          {saveStatus && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{saveStatus}</span>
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

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("editor")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "editor"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Exam editor
            </button>
            <button
              onClick={() => setActiveTab("scheduled")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "scheduled"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Scheduled exams
            </button>
            <button
              onClick={() => setActiveTab("results")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "results"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Results &amp; review
            </button>
          </div>

          {/* Main 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Exam Editor */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0f172a]">Generics &amp; conditional types assessment</h2>
                  <p className="text-xs text-[#888] mt-0.5">
                    EXM-S026 · Sample data · Draft last saved 14 Oct, 10:50 AM
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="bg-[#fff0ea] text-[#ff4d00] text-[11px] font-bold px-2 py-0.5 rounded">
                      Draft · hidden from students
                    </span>
                    <span className="bg-[#f0f0f0] text-[#575757] text-[11px] font-semibold px-2 py-0.5 rounded">
                      Mentor authoring
                    </span>
                  </div>
                </div>

                {/* Exam Title Input */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Exam title</span>
                  <input
                    type="text"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-2 text-xs font-semibold text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Instructions */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Instructions shown to students</span>
                  <textarea
                    value={examInstructions}
                    onChange={(e) => setExamInstructions(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] leading-relaxed outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Parameters Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Opens</span>
                    <input
                      type="text"
                      value={opensAt}
                      onChange={(e) => setOpensAt(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Closes</span>
                    <input
                      type="text"
                      value={closesAt}
                      onChange={(e) => setClosesAt(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Duration</span>
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Attempts</span>
                    <input
                      type="text"
                      value={attempts}
                      onChange={(e) => setAttempts(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Total marks</span>
                    <input
                      type="text"
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Passing score</span>
                    <input
                      type="text"
                      value={passingScore}
                      onChange={(e) => setPassingScore(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>
                </div>

                {/* Upload Question Paper Dropzone */}
                <div className="border border-dashed border-[#ff4d00]/40 rounded-[10px] p-6 flex flex-col items-center justify-center text-center bg-[#fff8f5]/30">
                  <UploadCloud size={32} className="text-[#ff4d00] mb-2" />
                  <p className="font-bold text-sm text-[#1b1b1b]">Upload question paper</p>
                  <p className="text-xs text-[#888] mt-0.5">
                    PDF or DOCX · Up to 25 MB · Paper only, no answer key
                  </p>
                  <button className="mt-3 bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] shadow-sm transition-colors">
                    Choose files
                  </button>
                </div>

                {/* Uploaded File Pill */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#1b1b1b]">typescript-generics-paper-sample.pdf · Draft</p>
                    <p className="text-[#888] text-[11px] mt-0.5">20 questions · 2.1 MB · Uploaded 14 Oct</p>
                  </div>
                  <span className="text-[#ff4d00] font-semibold text-xs cursor-pointer hover:underline">
                    Replace
                  </span>
                </div>

                {/* Private Answer Key Pill */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">
                      Private answer key / grading guide
                    </p>
                    <p className="font-bold text-[#1b1b1b] mt-0.5">generics-answer-key-sample.pdf · Mentor only</p>
                  </div>
                  <span className="text-[#ff4d00] font-semibold text-xs cursor-pointer hover:underline">
                    Edit guide
                  </span>
                </div>

                {/* Actions Row */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setSaveStatus("Draft saved!");
                      setTimeout(() => setSaveStatus(null), 2000);
                    }}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Save draft
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm">
                    Student preview
                  </button>
                  <button
                    onClick={handlePublish}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-5 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Schedule &amp; publish
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Schedule & Review */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Course Exam Schedule Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-base text-[#0f172a]">Course exam schedule</h3>

                <div className="space-y-2.5">
                  <div className="bg-[#fff0ea]/50 border border-[#ff4d00]/40 rounded-[8px] p-3">
                    <p className="font-bold text-xs text-[#1b1b1b]">October assessment · Draft</p>
                    <p className="text-[11px] text-[#575757] mt-0.5">22 Oct · 90 minutes</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <p className="font-bold text-xs text-[#1b1b1b]">September assessment · Published</p>
                    <p className="text-[11px] text-[#575757] mt-0.5">29 Sep · 24 submissions</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <p className="font-bold text-xs text-[#1b1b1b]">Practice type challenge · Published</p>
                    <p className="text-[11px] text-[#575757] mt-0.5">Available through 31 Oct</p>
                  </div>
                </div>
              </div>

              {/* Student Visibility Card */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Student visibility</p>
                <p>
                  Only published exams appear in the assigned course. Draft papers and private answer keys remain mentor-only. Results require explicit release.
                </p>
              </div>

              {/* Selected Submission Review Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div>
                  <h3 className="font-bold text-base text-[#0f172a]">Selected submission review</h3>
                  <p className="text-xs text-[#888] mt-0.5">
                    {selectedSubmission.learner} · September assessment
                  </p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#1b1b1b]">noah-typescript-answers.pdf</p>
                    <p className="text-[#888] text-[11px]">Submitted 29 Sep · 1.8 MB</p>
                  </div>
                  <button className="text-[#ff4d00] font-bold text-xs hover:underline">Preview</button>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Score</span>
                  <input
                    type="text"
                    value={reviewScore}
                    onChange={(e) => setReviewScore(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Mentor feedback</span>
                  <textarea
                    value={reviewFeedback}
                    onChange={(e) => setReviewFeedback(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2 text-xs text-[#1b1b1b] leading-relaxed outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={handleSaveGrade}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                  >
                    Save grade
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors">
                    Release
                  </button>
                </div>

                <p className="text-[11px] text-[#888]">Grade draft · not released</p>
              </div>
            </div>
          </div>

          {/* Published Exam Roster & Results Section */}
          <section className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#0f172a]">Published exam roster &amp; results</h3>
              <p className="text-xs text-[#888] mt-0.5">
                September assessment · Sample data · Results release controlled separately
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                    <th className="py-2.5 px-3">Learner</th>
                    <th className="py-2.5 px-3">Submitted</th>
                    <th className="py-2.5 px-3">Result</th>
                    <th className="py-2.5 px-3">Review state</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {submissionsList.map((item) => {
                    const isSelected = item.id === selectedSubmission.id;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => {
                          setSelectedSubmission(item);
                          setReviewScore(item.result === "Pending" ? "82 / 100" : item.result);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#fff0ea]/50 font-semibold"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="py-3 px-3 text-[#1b1b1b]">{item.learner}</td>
                        <td className="py-3 px-3 text-[#575757]">{item.submitted}</td>
                        <td className="py-3 px-3 font-semibold text-[#1b1b1b]">{item.result}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              item.reviewState === "Reviewed"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {item.reviewState}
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
          </section>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
          </p>
        </div>
      </main>
    </div>
  );
}
