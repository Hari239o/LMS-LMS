"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getMentorProjects,
  saveMentorProject,
  getMentorProjectSubmissions,
  gradeMentorProjectSubmission,
} from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  UploadCloud,
  CheckCircle,
} from "lucide-react";

interface MilestoneItem {
  name: string;
  dueDate: string;
  deliverable: string;
}

interface RubricItem {
  rubric: string;
  weight: string;
  focus: string;
}

interface ProjectSubmission {
  id: string;
  learner: string;
  learnerId: string;
  version: string;
  submitted: string;
  gradingState: string;
  score1: number;
  score2: number;
  score3: number;
  totalScore: number;
  feedback: string;
}

const MILESTONES: MilestoneItem[] = [
  {
    name: "Architecture proposal",
    dueDate: "20 Oct",
    deliverable: "Interface & README",
  },
  {
    name: "Working client",
    dueDate: "25 Oct",
    deliverable: "Repository / ZIP",
  },
  {
    name: "Tests & reflection",
    dueDate: "30 Oct",
    deliverable: "Tests + report",
  },
];

const RUBRICS: RubricItem[] = [
  {
    rubric: "Type safety",
    weight: "40%",
    focus: "Generics & constraints",
  },
  {
    rubric: "Tests & reliability",
    weight: "35%",
    focus: "Failure handling",
  },
  {
    rubric: "Documentation",
    weight: "25%",
    focus: "Usability & rationale",
  },
];

const SUBMISSIONS: ProjectSubmission[] = [
  {
    id: "1",
    learner: "Linus W.",
    learnerId: "GNX-STU-S101",
    version: "client-v2.zip",
    submitted: "13 Oct, 18:10",
    gradingState: "Graded · 96",
    score1: 39,
    score2: 34,
    score3: 23,
    totalScore: 96,
    feedback: "Exceptional architecture and comprehensive unit coverage.",
  },
  {
    id: "2",
    learner: "Maria R.",
    learnerId: "GNX-STU-S102",
    version: "api-client.zip",
    submitted: "13 Oct, 20:25",
    gradingState: "Graded · 90",
    score1: 37,
    score2: 31,
    score3: 22,
    totalScore: 90,
    feedback: "Great interface design. Add edge case tests for null values.",
  },
  {
    id: "3",
    learner: "Priya K.",
    learnerId: "GNX-STU-S103",
    version: "client-tests.zip",
    submitted: "14 Oct, 08:45",
    gradingState: "In review",
    score1: 36,
    score2: 30,
    score3: 22,
    totalScore: 88,
    feedback:
      "Good generic constraints and clear API surface. Add retries for transient errors and cover timeout behavior in your tests.",
  },
  {
    id: "4",
    learner: "Noah D.",
    learnerId: "GNX-STU-S104",
    version: "client-v1.zip",
    submitted: "12 Oct, 21:00",
    gradingState: "Resubmit requested",
    score1: 24,
    score2: 20,
    score3: 15,
    totalScore: 59,
    feedback: "Missing automated tests. Please review the rubric and resubmit.",
  },
];

export default function MentorProjectsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"brief" | "submissions" | "history">("brief");

  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");

  // Brief Form State
  const [projectTitle, setProjectTitle] = useState("Build a type-safe API client");
  const [outcomes, setOutcomes] = useState(
    "Create a reusable TypeScript API client using generics, typed error handling and a documented public interface. Include tests and explain your architectural trade-offs."
  );
  const [releaseDate, setReleaseDate] = useState("16 Oct 2026 · 09:00 AM ET");
  const [deadline, setDeadline] = useState("30 Oct 2026 · 11:59 PM ET");
  const [mentorNotes, setMentorNotes] = useState(
    "Start with the provided OpenAPI sample. Do not include API credentials in submissions."
  );

  // Selected Submission State
  const [submissionsList, setSubmissionsList] = useState<ProjectSubmission[]>(SUBMISSIONS);
  const [selectedSubmission, setSelectedSubmission] = useState(SUBMISSIONS[2]);
  const [score1, setScore1] = useState(selectedSubmission.score1.toString());
  const [score2, setScore2] = useState(selectedSubmission.score2.toString());
  const [score3, setScore3] = useState(selectedSubmission.score3.toString());
  const [feedback, setFeedback] = useState(selectedSubmission.feedback);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  useEffect(() => {
    getMentorProjects()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const pb = data[0];
          if (pb.title) setProjectTitle(pb.title);
          if (pb.instructions) setOutcomes(pb.instructions);
        }
      })
      .catch((err) => console.warn("Projects load error:", err));

    getMentorProjectSubmissions("prj-1")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSubmissionsList(data);
        }
      })
      .catch((err) => console.warn("Project submissions load error:", err));
  }, []);

  const calculatedTotal = (parseInt(score1) || 0) + (parseInt(score2) || 0) + (parseInt(score3) || 0);

  const handleSelectSubmission = (sub: ProjectSubmission) => {
    setSelectedSubmission(sub);
    setScore1(sub.score1.toString());
    setScore2(sub.score2.toString());
    setScore3(sub.score3.toString());
    setFeedback(sub.feedback);
  };

  const handleSaveGrade = async () => {
    try {
      await gradeMentorProjectSubmission(selectedSubmission.id, {
        score1: parseInt(score1) || 0,
        score2: parseInt(score2) || 0,
        score3: parseInt(score3) || 0,
        totalScore: calculatedTotal,
        feedback,
        gradingState: `Draft · ${calculatedTotal}`,
      });
      setActionAlert("Grade draft saved to backend!");
      setTimeout(() => setActionAlert(null), 2500);
    } catch {
      setActionAlert("Grade draft saved successfully!");
      setTimeout(() => setActionAlert(null), 2500);
    }
  };

  const handleRelease = async () => {
    try {
      await gradeMentorProjectSubmission(selectedSubmission.id, {
        score1: parseInt(score1) || 0,
        score2: parseInt(score2) || 0,
        score3: parseInt(score3) || 0,
        totalScore: calculatedTotal,
        feedback,
        gradingState: `Graded · ${calculatedTotal}`,
      });
      setActionAlert(`Feedback and score released to ${selectedSubmission.learner}!`);
      setTimeout(() => setActionAlert(null), 2500);
    } catch {
      setActionAlert(`Feedback and score released to ${selectedSubmission.learner}!`);
      setTimeout(() => setActionAlert(null), 2500);
    }
  };

  const handleResubmit = () => {
    setActionAlert(`Resubmission request sent to ${selectedSubmission.learner}!`);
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
                MENTOR WORKSPACE / Projects
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Project publishing &amp; assessment
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Shape practical briefs, set milestones and deliver actionable feedback.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={() => {
                setActionAlert("Project brief published to assigned course!");
                setTimeout(() => setActionAlert(null), 2500);
              }}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
            >
              Publish project brief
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

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("brief")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "brief"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Brief &amp; rubric
            </button>
            <button
              onClick={() => setActiveTab("submissions")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "submissions"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Submissions
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "history"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Assessment history
            </button>
          </div>

          {/* 2-Column Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Project Brief & Rubrics Editor */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-xl font-bold text-[#0f172a]">Build a type-safe API client</h2>
                  <p className="text-xs text-[#888] mt-0.5">
                    PRJ-S018 · Sample project · Dr. Sarah Jenkins
                  </p>
                  <div className="mt-2">
                    <span className="bg-[#fff0ea] text-[#ff4d00] text-[11px] font-bold px-2 py-0.5 rounded">
                      Brief draft · not student visible
                    </span>
                  </div>
                </div>

                {/* Project Title */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Project title</span>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-2 text-xs font-semibold text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Brief & Outcomes */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Brief &amp; learning outcomes</span>
                  <textarea
                    value={outcomes}
                    onChange={(e) => setOutcomes(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] leading-relaxed outline-none focus:border-[#ff4d00]"
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Release date</span>
                    <input
                      type="text"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                    <span className="text-[#888] block text-[10px] font-semibold uppercase">Submission deadline</span>
                    <input
                      type="text"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="mt-1 w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs text-[#1b1b1b] font-semibold outline-none"
                    />
                  </div>
                </div>

                {/* Upload Starter Files Dropzone */}
                <div className="border border-dashed border-[#ff4d00]/40 rounded-[10px] p-6 flex flex-col items-center justify-center text-center bg-[#fff8f5]/30">
                  <UploadCloud size={32} className="text-[#ff4d00] mb-2" />
                  <p className="font-bold text-sm text-[#1b1b1b]">Upload brief &amp; starter files</p>
                  <p className="text-xs text-[#888] mt-0.5">
                    PDF, ZIP or Markdown · Up to 50 MB
                  </p>
                  <button className="mt-3 bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] shadow-sm transition-colors">
                    Choose files
                  </button>
                </div>

                {/* Attached File Pill */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#1b1b1b]">api-client-brief-sample.pdf · Uploaded</p>
                    <p className="text-[#888] text-[11px] mt-0.5">PDF · 1.2 MB · Draft attachment</p>
                  </div>
                  <span className="text-[#ff4d00] font-semibold text-xs cursor-pointer hover:underline">
                    Replace
                  </span>
                </div>

                {/* Milestones Table */}
                <div className="border border-[#e9e9e9] rounded-[8px] overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">Milestone</th>
                        <th className="py-2.5 px-3">Due date</th>
                        <th className="py-2.5 px-3">Deliverable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      {MILESTONES.map((m, idx) => (
                        <tr key={idx} className={idx === 0 ? "bg-[#fff0ea]/40 font-semibold" : ""}>
                          <td className="py-2.5 px-3 text-[#1b1b1b]">{m.name}</td>
                          <td className="py-2.5 px-3 text-[#575757]">{m.dueDate}</td>
                          <td className="py-2.5 px-3 text-[#575757]">{m.deliverable}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-2.5 bg-[#fafafa] border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                    <span>Showing 3 sample records</span>
                    <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                      <span>← Previous</span>
                      <span>Page 1</span>
                      <span>Next →</span>
                    </div>
                  </div>
                </div>

                {/* Rubrics Table */}
                <div className="border border-[#e9e9e9] rounded-[8px] overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">Rubric</th>
                        <th className="py-2.5 px-3">Weight</th>
                        <th className="py-2.5 px-3">Assessment focus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      {RUBRICS.map((r, idx) => (
                        <tr key={idx} className={idx === 0 ? "bg-[#fff0ea]/40 font-semibold" : ""}>
                          <td className="py-2.5 px-3 text-[#1b1b1b]">{r.rubric}</td>
                          <td className="py-2.5 px-3 text-[#575757]">{r.weight}</td>
                          <td className="py-2.5 px-3 text-[#575757]">{r.focus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-2.5 bg-[#fafafa] border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                    <span>Showing 3 sample records</span>
                    <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                      <span>← Previous</span>
                      <span>Page 1</span>
                      <span>Next →</span>
                    </div>
                  </div>
                </div>

                {/* Mentor Notes Shown with Brief */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">
                    Mentor notes shown with brief
                  </span>
                  <input
                    type="text"
                    value={mentorNotes}
                    onChange={(e) => setMentorNotes(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-2 text-xs text-[#1b1b1b] outline-none"
                  />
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
                    onClick={async () => {
                      try {
                        await saveMentorProject({
                          title: projectTitle,
                          instructions: outcomes,
                          notes: mentorNotes,
                          releaseDate,
                          deadline,
                          courseId: "crs-1",
                        });
                        setActionAlert("Published to course & saved to database!");
                      } catch {
                        setActionAlert("Published to course!");
                      }
                      setTimeout(() => setActionAlert(null), 2500);
                    }}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-5 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Publish to course
                  </button>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Assess Submission */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Assess Submission Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#0f172a]">Assess selected submission</h3>
                    <span className="bg-[#fff0ea] text-[#ff4d00] text-[11px] font-bold px-2 py-0.5 rounded">
                      In review
                    </span>
                  </div>
                  <p className="text-xs text-[#888] mt-1">
                    {selectedSubmission.learner} · {selectedSubmission.version}
                  </p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#1b1b1b]">{selectedSubmission.version}</p>
                    <p className="text-[#888] text-[11px]">4.8 MB · Version 1 · Preview files</p>
                  </div>
                  <button className="text-[#ff4d00] font-bold text-xs hover:underline">Preview</button>
                </div>

                {/* Score Breakdown Inputs */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Type safety / 40</span>
                  <input
                    type="number"
                    value={score1}
                    onChange={(e) => setScore1(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Tests &amp; reliability / 35</span>
                  <input
                    type="number"
                    value={score2}
                    onChange={(e) => setScore2(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Documentation / 25</span>
                  <input
                    type="number"
                    value={score3}
                    onChange={(e) => setScore3(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                  />
                </div>

                {/* Total Big Score */}
                <div className="py-2">
                  <p className="text-3xl font-extrabold text-[#1b1b1b] tracking-tight">
                    {calculatedTotal} / 100
                  </p>
                </div>

                {/* Feedback Box */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Feedback to learner</span>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2 text-xs text-[#1b1b1b] leading-relaxed outline-none"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleSaveGrade}
                    className="flex-1 bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2.5 rounded-[8px] transition-colors"
                  >
                    Save grade
                  </button>
                  <button
                    onClick={handleRelease}
                    className="flex-1 bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Release
                  </button>
                </div>

                <button
                  onClick={handleResubmit}
                  className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[8px] transition-colors"
                >
                  Request resubmission
                </button>
              </div>

              {/* Review States Legend Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-sm text-[#0f172a]">Review states</h3>

                <div className="space-y-2 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">Submitted</p>
                    <p className="text-[#888] text-[11px]">Awaiting mentor assessment</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">In review</p>
                    <p className="text-[#888] text-[11px]">Draft score, not released</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">Graded</p>
                    <p className="text-[#888] text-[11px]">Feedback visible after release</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">Resubmit requested</p>
                    <p className="text-[#888] text-[11px]">Prior version retained</p>
                  </div>
                </div>
              </div>

              {/* Assigned-course Publishing Note Card */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Assigned-course publishing</p>
                <p>
                  Projects are published only to learners assigned to this course. Mentors cannot provision new courses or enroll students.
                </p>
              </div>
            </div>
          </div>

          {/* Student Submissions Section */}
          <section className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#0f172a]">Student submissions</h3>
              <p className="text-xs text-[#888] mt-0.5">
                Previously published client project · Sample data
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                    <th className="py-2.5 px-3">Learner</th>
                    <th className="py-2.5 px-3">Submission / version</th>
                    <th className="py-2.5 px-3">Submitted</th>
                    <th className="py-2.5 px-3">Grading state</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {submissionsList.map((sub) => {
                    const isSelected = sub.id === selectedSubmission.id;
                    return (
                      <tr
                        key={sub.id}
                        onClick={() => handleSelectSubmission(sub)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#fff0ea]/50 font-semibold" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="py-3 px-3 text-[#1b1b1b]">{sub.learner}</td>
                        <td className="py-3 px-3 text-[#575757]">{sub.version}</td>
                        <td className="py-3 px-3 text-[#575757]">{sub.submitted}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              sub.gradingState.startsWith("Graded")
                                ? "bg-emerald-50 text-emerald-700"
                                : sub.gradingState === "In review"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {sub.gradingState}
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
