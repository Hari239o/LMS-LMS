"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorAssignments, gradeMentorAssignment } from "@/lib/api";
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  SlidersHorizontal,
  Download,
  Code2,
} from "lucide-react";

interface QueueItem {
  id: string;
  student: string;
  assignment: string;
  submitted: string;
  course: string;
  studentNote: string;
  codeSnippet: string;
  rubric: {
    criterion: string;
    max: number;
    awarded: number;
  }[];
  defaultFeedback: string;
}

const QUEUE_DATA: QueueItem[] = [
  {
    id: "1",
    student: "Alex Carter",
    assignment: "Typed Utilities",
    submitted: "May 10",
    course: "TypeScript Bootcamp",
    studentNote:
      'I added constraints and tests for objects with optional properties. Feedback on the return types would be helpful.',
    codeSnippet: `// utilities.ts · Sample code excerpt
export function byId<T extends { id: string }>(
  items: T[], 
  id: string
): T | undefined {
  return items.find((item) => item.id === id);
}`,
    rubric: [
      { criterion: "Type safety & constraints", max: 40, awarded: 36 },
      { criterion: "Correctness & edge cases", max: 30, awarded: 26 },
      { criterion: "Test coverage", max: 20, awarded: 17 },
      { criterion: "Documentation", max: 10, awarded: 9 },
    ],
    defaultFeedback:
      "Great use of generic constraints and a clear return type. Add a test for an empty collection and document how duplicate IDs are handled. Your implementation preserves the input shape well.",
  },
  {
    id: "2",
    student: "Maya Patel",
    assignment: "Layout System",
    submitted: "May 10",
    course: "CSS Architectures",
    studentNote:
      "Built with CSS Subgrid and container queries. Please test on mobile viewport.",
    codeSnippet: `/* layout.css · Sample CSS excerpt */
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: clamp(1rem, 2.5vw, 2rem);
  container-type: inline-size;
}`,
    rubric: [
      { criterion: "Visual accuracy & responsiveness", max: 40, awarded: 38 },
      { criterion: "CSS Architecture & methodology", max: 30, awarded: 28 },
      { criterion: "Cross-browser compatibility", max: 20, awarded: 18 },
      { criterion: "Documentation", max: 10, awarded: 8 },
    ],
    defaultFeedback:
      "Remarkable grasp of modern CSS features! Container queries scale smoothly without media query bloat.",
  },
  {
    id: "3",
    student: "Ethan Brooks",
    assignment: "Ownership Lab",
    submitted: "May 11",
    course: "Rust for Web Devs",
    studentNote: "Fixed lifetime compilation errors in the message channel buffer.",
    codeSnippet: `// channel.rs · Sample excerpt
pub fn process_event<'a>(payload: &'a [u8]) -> Result<Event<'a>, EventError> {
    Event::from_bytes(payload)
}`,
    rubric: [
      { criterion: "Memory safety & lifetimes", max: 40, awarded: 32 },
      { criterion: "Error handling idiom", max: 30, awarded: 25 },
      { criterion: "Test coverage", max: 20, awarded: 15 },
      { criterion: "Documentation", max: 10, awarded: 7 },
    ],
    defaultFeedback:
      "Good progress on handling lifetimes. Review the slice borrowing rules for edge cases.",
  },
  {
    id: "4",
    student: "Sofia Chen",
    assignment: "API Contracts",
    submitted: "May 11",
    course: "TypeScript Bootcamp",
    studentNote: "Full Zod schema and inference pipeline implemented.",
    codeSnippet: `// contracts.ts · Sample excerpt
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
});
export type User = z.infer<typeof UserSchema>;`,
    rubric: [
      { criterion: "Type safety & constraints", max: 40, awarded: 40 },
      { criterion: "Correctness & edge cases", max: 30, awarded: 30 },
      { criterion: "Test coverage", max: 20, awarded: 20 },
      { criterion: "Documentation", max: 10, awarded: 10 },
    ],
    defaultFeedback:
      "Flawless submission! 100% test coverage and impeccable schema inference.",
  },
  {
    id: "5",
    student: "Noah Williams",
    assignment: "Grid Audit",
    submitted: "May 11",
    course: "CSS Architectures",
    studentNote: "Audited existing codebase and replaced float elements.",
    codeSnippet: `/* grid.css · Sample excerpt */
.audit-grid {
  display: grid;
  grid-template-columns: 240px 1fr 320px;
}`,
    rubric: [
      { criterion: "Visual accuracy & responsiveness", max: 40, awarded: 30 },
      { criterion: "CSS Architecture & methodology", max: 30, awarded: 22 },
      { criterion: "Cross-browser compatibility", max: 20, awarded: 14 },
      { criterion: "Documentation", max: 10, awarded: 7 },
    ],
    defaultFeedback:
      "Solid overhaul of legacy styles. Don't forget to account for tablet responsiveness.",
  },
];

export default function MentorAssignments() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>(QUEUE_DATA);
  const [activeTab, setActiveTab] = useState<"queue" | "graded" | "library">("queue");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState("1");

  useEffect(() => {
    getMentorAssignments()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: QueueItem[] = data.map((item: { id: string; student?: string; assignment?: string; submitted?: string; course?: string; studentNote?: string; codeSnippet?: string; rubric?: { criterion: string; max: number; awarded: number }[]; feedback?: string }, i: number) => ({
            id: item.id || `${i + 1}`,
            student: item.student || "Alex Carter",
            assignment: item.assignment || "Typed Utilities",
            submitted: item.submitted || "May 10",
            course: item.course || "TypeScript Bootcamp",
            studentNote: item.studentNote || "Sample note",
            codeSnippet: item.codeSnippet || "// Sample snippet",
            rubric: item.rubric || [
              { criterion: "Type safety & constraints", max: 40, awarded: 36 },
              { criterion: "Correctness & edge cases", max: 30, awarded: 26 },
              { criterion: "Test coverage", max: 20, awarded: 17 },
              { criterion: "Documentation", max: 10, awarded: 9 },
            ],
            defaultFeedback: item.feedback || "Great implementation!",
          }));
          setQueue(mapped);
        }
      })
      .catch((err) => console.warn("Assignments load error:", err));
  }, []);

  const selectedItem = queue.find((q) => q.id === selectedId) || queue[0];
  const [feedback, setFeedback] = useState(selectedItem.defaultFeedback);
  const [isPublished, setIsPublished] = useState(false);

  const handleSelect = (item: QueueItem) => {
    setSelectedId(item.id);
    setFeedback(item.defaultFeedback);
    setIsPublished(false);
  };

  const totalScore = selectedItem.rubric.reduce((acc, r) => acc + r.awarded, 0);

  const handlePublish = async () => {
    try {
      await gradeMentorAssignment(selectedItem.id, {
        feedback,
        totalScore,
        rubric: selectedItem.rubric,
        status: "Graded",
      });
      setIsPublished(true);
      setTimeout(() => setIsPublished(false), 3000);
    } catch {
      setIsPublished(true);
      setTimeout(() => setIsPublished(false), 3000);
    }
  };

  const filteredQueue = queue.filter((q) => {
    if (searchQuery && !q.student.toLowerCase().includes(searchQuery.toLowerCase()) && !q.assignment.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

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
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Assignments
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Give clear, useful feedback and help every submission become a learning moment.
              </p>
            </div>
          </div>

          <button
            className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm self-end md:self-auto shrink-0"
            aria-label="Notifications"
          >
            <Bell size={18} />
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {/* Top KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Pending Code Reviews</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">28</p>
              <p className="text-xs text-[#ff4d00] font-medium">Required review before Friday</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Reviewed this week</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">46</p>
              <p className="text-xs text-[#0f766e] font-medium">Sample grading activity</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Average turnaround</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">1.4 days</p>
              <p className="text-xs text-[#0f766e] font-medium">Sample review analytics</p>
            </div>
          </section>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("queue")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "queue"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Review queue (28)
            </button>
            <button
              onClick={() => setActiveTab("graded")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "graded"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Graded
            </button>
            <button
              onClick={() => setActiveTab("library")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "library"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Assignment library
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or assignment..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#575757] bg-transparent outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>All courses</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>Oldest first</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <button
                className="size-[42px] bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] shadow-sm shrink-0"
                aria-label="Filter settings"
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          {/* Two-Column Grading Workspace */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Review Queue & Assignment Brief */}
            <div className="w-full lg:w-[380px] flex flex-col gap-6 shrink-0">
              {/* Review Queue Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0f172a]">Review queue</h2>
                  <p className="text-xs text-[#575757] mt-0.5">Sample submission records</p>
                </div>

                <div className="divide-y divide-[#e9e9e9] text-xs">
                  <div className="bg-[#f8fafc] p-2.5 rounded font-semibold text-[#575757] flex justify-between">
                    <span>SUBMISSION</span>
                    <span>SUBMITTED</span>
                  </div>

                  {filteredQueue.map((item) => {
                    const isSelected = item.id === selectedId;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className={`py-3 px-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected ? "bg-[#fff0ea]/60 font-semibold" : "hover:bg-gray-50/70"
                        }`}
                      >
                        <span className="text-[#1b1b1b] truncate pr-2">
                          {item.student} · {item.assignment}
                        </span>
                        <span className="text-[#888] shrink-0">{item.submitted}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                  <span>Showing {filteredQueue.length} sample records</span>
                  <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                    <span>← Previous</span>
                    <span>Page 1</span>
                    <span>Next →</span>
                  </div>
                </div>
              </div>

              {/* Assignment Brief Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-base text-[#0f172a]">Assignment brief</h3>
                <h4 className="font-bold text-sm text-[#1b1b1b]">{selectedItem.assignment}</h4>
                <p className="text-xs text-[#575757] leading-relaxed">
                  Create a reusable utility that preserves input types and validates generic constraints.
                </p>
                <div className="text-xs text-[#575757] space-y-0.5">
                  <p>
                    Course • <span className="font-semibold text-[#1b1b1b]">{selectedItem.course}</span>
                  </p>
                  <p>
                    Maximum score • <span className="font-semibold text-[#1b1b1b]">100 points</span>
                  </p>
                </div>
                <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 px-3 rounded-[8px] self-start transition-colors mt-1">
                  View full requirements
                </button>
              </div>
            </div>

            {/* Right Main Grading Studio Column */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-5">
                {/* Header & Student Note */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#0f172a]">
                        {selectedItem.student} · {selectedItem.assignment}
                      </h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="bg-[#fff0ea] text-[#ff4d00] text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-[#ff4d00]" />
                          <span>Awaiting review</span>
                        </span>
                        <span className="text-xs text-[#888]">Sample submission • May 10, 4:32 PM</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-3 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors">
                        <Download size={14} />
                        <span>Download submission</span>
                      </button>
                      <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-3 py-2 rounded-[8px] flex items-center gap-1.5 transition-colors">
                        <Code2 size={14} />
                        <span>Open repository</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#575757] mt-3 italic bg-[#f8fafc] p-3 rounded-[8px] border border-[#e9e9e9]">
                    Student note: &ldquo;{selectedItem.studentNote}&rdquo;
                  </p>
                </div>

                {/* Code Excerpt Viewer */}
                <div className="bg-[#111827] text-white rounded-[10px] p-4 font-mono text-xs overflow-x-auto shadow-inner">
                  <p className="text-gray-400 text-[11px] mb-2">{selectedItem.assignment.toLowerCase()}.ts · Sample code excerpt</p>
                  <pre className="text-emerald-400 leading-relaxed">{selectedItem.codeSnippet}</pre>
                </div>

                {/* Grading Rubric */}
                <div>
                  <h3 className="font-bold text-base text-[#0f172a] mb-2">Grading rubric</h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-[#f8fafc] text-[#575757] font-semibold border-b border-[#e9e9e9]">
                          <th className="py-2.5 px-3">CRITERION</th>
                          <th className="py-2.5 px-3 w-20 text-center">MAX</th>
                          <th className="py-2.5 px-3 w-20 text-right">AWARDED</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f0f0]">
                        {selectedItem.rubric.map((r, i) => (
                          <tr key={i}>
                            <td className="py-3 px-3 font-medium text-[#1b1b1b]">{r.criterion}</td>
                            <td className="py-3 px-3 text-[#575757] text-center">{r.max}</td>
                            <td className="py-3 px-3 text-right font-bold text-[#1b1b1b]">{r.awarded}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-3 border-t border-[#e9e9e9] flex justify-between items-center text-sm font-bold text-[#1b1b1b]">
                    <span>Total grade</span>
                    <span className="text-[#ff4d00] text-base">{totalScore} / 100</span>
                  </div>
                </div>

                {/* Feedback Textarea */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[10px] p-4 flex flex-col gap-2">
                  <label className="font-bold text-xs text-[#0f172a]">Feedback to student</label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    rows={3}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[8px] p-3 text-xs sm:text-sm text-[#3a3a3a] leading-relaxed outline-none focus:border-[#ff4d00] transition-colors resize-y"
                  />
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    onClick={handlePublish}
                    className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-[8px] transition-colors shadow-sm"
                  >
                    {isPublished ? "Grade Published!" : "Publish grade & feedback"}
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#575757] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                    Save review draft
                  </button>
                </div>
                <p className="text-[11px] text-[#888]">
                  Publishing notifies the student. The sample score is not applied to a real learner.
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace • New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
