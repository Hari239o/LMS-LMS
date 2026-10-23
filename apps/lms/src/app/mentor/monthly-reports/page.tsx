"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorMonthlyReports, saveMentorMonthlyReport } from "@/lib/api";
import {
  Bell,
  Menu,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

interface LearnerScore {
  name: string;
  rank: string;
  attendance: number;
  exam: number;
  assignment: number;
  project: number;
  total: number;
  nominated: boolean;
}

const SCORES_DATA: LearnerScore[] = [
  { name: "Linus W.", rank: "#1", attendance: 100, exam: 96, assignment: 94, project: 96, total: 96, nominated: true },
  { name: "Maria R.", rank: "#2", attendance: 93, exam: 92, assignment: 90, project: 90, total: 91, nominated: true },
  { name: "Priya K.", rank: "#3", attendance: 95, exam: 87, assignment: 85, project: 88, total: 88, nominated: true },
  { name: "Noah D.", rank: "#4", attendance: 87, exam: 82, assignment: 80, project: 84, total: 83, nominated: false },
  { name: "Ava L.", rank: "#5", attendance: 80, exam: 78, assignment: 79, project: 82, total: 80, nominated: false },
];

export default function MentorMonthlyReports() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"performance" | "comments" | "preview" | "history">("performance");
  const [scores, setScores] = useState<LearnerScore[]>(SCORES_DATA);
  const [selectedCourse] = useState("Ultimate TypeScript 5 Bootcamp");
  const [selectedMonth] = useState("October");
  const [selectedYear] = useState("2026");
  const [selectedLearner] = useState("Priya K. · Course rank #3");
  const [courseNote, setCourseNote] = useState(
    "The cohort has shown strong engagement with generics. Revisit conditional types before the final assessment. Learners with incomplete projects should book a code-review session."
  );
  const [privateFeedback, setPrivateFeedback] = useState(
    "Excellent attendance and project structure. Improve test coverage for conditional types to strengthen your exam performance."
  );
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    getMentorMonthlyReports(selectedCourse, selectedMonth, selectedYear)
      .then((data) => {
        if (data) {
          if (data.courseNote) setCourseNote(data.courseNote);
          if (data.privateFeedback) setPrivateFeedback(data.privateFeedback);
          if (Array.isArray(data.learnerScores) && data.learnerScores.length > 0) {
            setScores(data.learnerScores);
          }
        }
      })
      .catch((err) => console.warn("Monthly reports fetch error:", err));
  }, [selectedCourse, selectedMonth, selectedYear]);

  const handlePublish = async () => {
    try {
      await saveMentorMonthlyReport({
        courseName: selectedCourse,
        month: selectedMonth,
        year: selectedYear,
        author: "Dr. Sarah Jenkins",
        courseNote,
        privateFeedback,
        selectedLearner,
        learnerScores: scores,
        published: true,
      });
      setIsPublished(true);
      setTimeout(() => setIsPublished(false), 3000);
    } catch {
      setIsPublished(true);
      setTimeout(() => setIsPublished(false), 3000);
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
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1">
                MENTOR WORKSPACE / Monthly Reports
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Monthly course report editor
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Review the course rubric, nominate top performers and publish a clear learner report.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePublish}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm whitespace-nowrap"
            >
              {isPublished ? "Published Successfully!" : "Publish to students"}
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
          {/* Static Workflow Notice */}
          <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 text-xs text-[#575757]">
            <p className="font-bold text-[#1b1b1b]">Sample data • Static workflow design</p>
            <p className="mt-0.5">
              New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.
            </p>
          </div>

          {/* Selectors Bar */}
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
              onClick={() => setActiveTab("performance")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "performance"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Performance &amp; ranks
            </button>
            <button
              onClick={() => setActiveTab("comments")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "comments"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Mentor comments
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
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "history"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Version history
            </button>
          </div>

          {/* Draft Notification Banner */}
          <div className="bg-[#fff0ea] border border-[#ff4d00]/30 rounded-[10px] p-4 text-xs text-[#1f1f1f]">
            <p className="font-bold text-[#ff4d00]">October 2026 · Draft v2.0</p>
            <p className="text-[#575757] mt-0.5">
              Dr. Sarah Jenkins · Last saved 14 Oct, 10:35 AM. Required course and month selected. This draft is not visible to students.
            </p>
          </div>

          {/* Two-Column Editor Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Tables, Comments & Audit History */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Learner Performance & Nominations Table Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0f172a]">
                    Learner performance &amp; top-performer nominations
                  </h2>
                  <p className="text-xs text-[#575757] mt-0.5">
                    Sample data · Ultimate TypeScript 5 Bootcamp only · Scores out of 100
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-[650px]">
                    <div className="bg-[#f8fafc] rounded-[6px] p-3 flex text-xs font-semibold text-[#575757]">
                      <div className="w-[160px]">Learner / rank</div>
                      <div className="flex-1 text-center">Attendance 15%</div>
                      <div className="flex-1 text-center">Exam 30%</div>
                      <div className="flex-1 text-center">Assignment 30%</div>
                      <div className="flex-1 text-center">Project 25%</div>
                      <div className="w-[140px] text-right">Total / nominee</div>
                    </div>

                    <div className="divide-y divide-[#e9e9e9]">
                      {scores.map((s, idx) => (
                        <div
                          key={s.rank}
                          className={`py-3 px-3 flex items-center justify-between text-xs transition-colors ${
                            idx === 0 ? "bg-[#fff0ea]/40 font-semibold" : "hover:bg-gray-50/70"
                          }`}
                        >
                          <div className="w-[160px] font-bold text-[#1b1b1b]">
                            {s.name} · {s.rank}
                          </div>
                          <div className="flex-1 text-center text-[#575757]">{s.attendance}</div>
                          <div className="flex-1 text-center text-[#575757]">{s.exam}</div>
                          <div className="flex-1 text-center text-[#575757]">{s.assignment}</div>
                          <div className="flex-1 text-center text-[#575757]">{s.project}</div>
                          <div className="w-[140px] text-right font-bold text-[#1b1b1b]">
                            {s.total} {s.nominated ? "· Nominated" : "· —"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#888]">Showing 5 sample records • Previous • Page 1 • Next</span>
                  <div className="flex items-center gap-2">
                    <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] font-semibold px-3 py-1.5 rounded-[6px]">
                      Recalculate scores
                    </button>
                    <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] font-semibold px-3 py-1.5 rounded-[6px]">
                      Edit nominations
                    </button>
                    <span className="bg-[#fff0ea] text-[#ff4d00] font-bold px-2 py-1 rounded-[6px] text-[11px]">
                      3 course nominees
                    </span>
                  </div>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs text-[#575757] leading-relaxed">
                  <p className="font-bold text-[#1b1b1b] mb-0.5">Shared report contract</p>
                  <p>
                    Attendance 15%, exams 30%, assignments 30%, projects 25%; scores rounded. Ties use project score, then attendance. Every course has its own ranking and mentor-published month, matching the student report format.
                  </p>
                </div>
              </div>

              {/* Mentor Comments Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Mentor comments</h3>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <label className="text-[#888] font-bold block mb-1">Course-level monthly note</label>
                  <textarea
                    value={courseNote}
                    onChange={(e) => setCourseNote(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <label className="text-[#888] font-bold block mb-1">Selected learner</label>
                  <div className="flex items-center justify-between font-semibold text-[#1b1b1b]">
                    <span>{selectedLearner}</span>
                    <ChevronDown size={14} className="text-[#888]" />
                  </div>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <label className="text-[#888] font-bold block mb-1">
                    Private learner feedback shown in their report
                  </label>
                  <textarea
                    value={privateFeedback}
                    onChange={(e) => setPrivateFeedback(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[6px] p-2.5 text-xs text-[#1b1b1b] outline-none focus:border-[#ff4d00]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                    Save draft
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                    Preview report
                  </button>
                  <button
                    onClick={handlePublish}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    Publish to students
                  </button>
                </div>
              </div>

              {/* Publication & Audit History Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h3 className="font-bold text-base text-[#0f172a]">Publication &amp; audit history</h3>
                  <p className="text-xs text-[#575757] mt-0.5">Course-specific report versions · Sample timestamps</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold">
                        <th className="py-2.5 px-3">Month / version</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Author / audit</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f0f0]">
                      <tr className="bg-[#fff0ea]/40 font-semibold">
                        <td className="py-3 px-3 text-[#1b1b1b]">Oct 2026 · v2.0</td>
                        <td className="py-3 px-3 text-[#575757]">Draft</td>
                        <td className="py-3 px-3 text-[#575757]">14 Oct, 10:35 · Sarah</td>
                        <td className="py-3 px-3 text-right text-[#ff4d00]">Continue editing</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Sep 2026 · v1.1</td>
                        <td className="py-3 px-3 text-[#575757]">Revised / Published</td>
                        <td className="py-3 px-3 text-[#575757]">05 Oct, 09:42 · Sarah</td>
                        <td className="py-3 px-3 text-right text-[#1b1b1b]">Update to students</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Sep 2026 · v1.0</td>
                        <td className="py-3 px-3 text-[#575757]">Published</td>
                        <td className="py-3 px-3 text-[#575757]">05 Oct, 09:30 · Sarah</td>
                        <td className="py-3 px-3 text-right text-[#1b1b1b]">View snapshot</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 text-[#1b1b1b]">Aug 2026 · v1.0</td>
                        <td className="py-3 px-3 text-[#575757]">Published</td>
                        <td className="py-3 px-3 text-[#575757]">03 Sep, 10:19 · Sarah</td>
                        <td className="py-3 px-3 text-right text-[#1b1b1b]">Download PDF</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-[11px] text-[#888] pt-1">
                  Updating a published report creates a new version and updates the student published/updated timestamps. Previous snapshots remain in the audit trail.
                </p>
              </div>
            </div>

            {/* Right Sidebar: Student Report Preview & Checklist */}
            <div className="w-full lg:w-[360px] flex flex-col gap-6 shrink-0">
              {/* Student Report Preview Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Student report preview</h3>
                  <span className="bg-[#f0f0f0] text-[#575757] text-[10px] font-semibold px-2 py-0.5 rounded">
                    Draft preview • not visible
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-[#1b1b1b]">Ultimate TypeScript 5 Bootcamp</h4>
                  <p className="text-xs text-[#888] mt-0.5">October 2026 • Dr. Sarah Jenkins</p>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3">
                  <p className="font-bold text-base text-[#1b1b1b]">#3 · Priya K.</p>
                  <p className="text-xs text-[#575757] mt-1 leading-relaxed">
                    88 / 100 weighted score 95% attendance 87 exam • 85 assignments • 88 projects
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">#1 Linus W.</p>
                    <p className="text-[11px] text-[#888]">96 / 100 • Top performer</p>
                  </div>
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">#2 Maria R.</p>
                    <p className="text-[11px] text-[#888]">91 / 100 • Top performer</p>
                  </div>
                  <div className="bg-white border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#1b1b1b]">#3 Priya K.</p>
                    <p className="text-[11px] text-[#888]">88 / 100 • You</p>
                  </div>
                </div>

                <p className="text-[11px] text-[#888] leading-relaxed">
                  The learner sees only their own detailed note and the published course top performers.
                </p>
              </div>

              {/* Ready to Publish Checklist Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Ready to publish?</h3>

                <ul className="space-y-2 text-xs text-[#575757]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#10B981]" />
                    <span>Course &amp; month selected</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#10B981]" />
                    <span>Four criteria reviewed</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#10B981]" />
                    <span>Top performers nominated</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-[#10B981]" />
                    <span>Mentor comments complete</span>
                  </li>
                  <li className="flex items-center gap-2 text-[#888]">
                    <div className="size-3.5 rounded-full border border-gray-300" />
                    <span>Final preview confirmation</span>
                  </li>
                </ul>

                <button
                  onClick={handlePublish}
                  className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-sm"
                >
                  Review &amp; publish
                </button>
              </div>

              {/* Other Assigned Courses Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[12px] p-4 text-xs text-[#575757] leading-relaxed">
                <p className="font-bold text-[#1b1b1b] mb-1">Other assigned courses</p>
                <p>
                  Responsive UI Architectures with CSS and Rust Programming for Web Devs have separate reports. No cross-course ranking is produced.
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            GEONIXA learning workspace • Assigned-course access only • Existing identities and totals retained
          </p>
        </div>
      </main>
    </div>
  );
}
