"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import Image from "next/image";
import { getMentorStudents } from "@/lib/api";
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";

interface StudentRecord {
  id: string;
  name: string;
  course: string;
  progress: number;
  lastActive: string;
  lessonsCompleted: string;
  assignmentAvg: string;
  lastActiveDetail: string;
  note: string;
  recentActivities: string[];
}

const STUDENTS_DATA: StudentRecord[] = [
  {
    id: "1",
    name: "Alex Carter",
    course: "TypeScript Bootcamp",
    progress: 72,
    lastActive: "Today",
    lessonsCompleted: "31 / 43",
    assignmentAvg: "88%",
    lastActiveDetail: "Today, 9:15 AM",
    note: "Strong progress with core types. Suggest adding edge-case tests to the next assignment.",
    recentActivities: [
      'Completed "Generic Constraints" - Today',
      'Submitted "Typed Utilities" - Yesterday',
      "Joined live Q&A - May 8",
    ],
  },
  {
    id: "2",
    name: "Maya Patel",
    course: "CSS Architectures",
    progress: 64,
    lastActive: "Today",
    lessonsCompleted: "24 / 38",
    assignmentAvg: "92%",
    lastActiveDetail: "Today, 11:30 AM",
    note: "Excellent visual layout comprehension. Keep focusing on responsive grid systems.",
    recentActivities: [
      'Submitted "Flexbox Layout Project" - Today',
      "Reviewed lecture notes on CSS Grid - Yesterday",
    ],
  },
  {
    id: "3",
    name: "Ethan Brooks",
    course: "Rust for Web Devs",
    progress: 38,
    lastActive: "Yesterday",
    lessonsCompleted: "15 / 40",
    assignmentAvg: "74%",
    lastActiveDetail: "Yesterday, 4:20 PM",
    note: "Struggling somewhat with borrow checker rules in Module 4. Recommended 1:1 office hours.",
    recentActivities: [
      'Watched "Ownership and Borrowing" - Yesterday',
      "Took Module 3 Quiz - 3 days ago",
    ],
  },
  {
    id: "4",
    name: "Sofia Chen",
    course: "TypeScript Bootcamp",
    progress: 100,
    lastActive: "May 9",
    lessonsCompleted: "43 / 43",
    assignmentAvg: "96%",
    lastActiveDetail: "May 9, 2:00 PM",
    note: "Completed full curriculum with distinction! Ready for capstone certificate verification.",
    recentActivities: [
      "Completed final capstone submission - May 9",
      "Passed all module quizzes - May 7",
    ],
  },
  {
    id: "5",
    name: "Noah Williams",
    course: "CSS Architectures",
    progress: 26,
    lastActive: "May 8",
    lessonsCompleted: "10 / 38",
    assignmentAvg: "79%",
    lastActiveDetail: "May 8, 10:15 AM",
    note: "Slow progress rate; reached out via email to encourage participation.",
    recentActivities: [
      "Watched Lesson 9 - May 8",
      "Downloaded syllabus brief - May 1",
    ],
  },
  {
    id: "6",
    name: "Isabella Rivera",
    course: "Rust for Web Devs",
    progress: 83,
    lastActive: "Today",
    lessonsCompleted: "33 / 40",
    assignmentAvg: "90%",
    lastActiveDetail: "Today, 1:45 PM",
    note: "High performer; excellent concurrency patterns implemented in Actix-web server project.",
    recentActivities: [
      'Submitted "Async Web Server Capstone" - Today',
      "Commented in cohort discussion forum - Yesterday",
    ],
  },
  {
    id: "7",
    name: "Oliver Kim",
    course: "TypeScript Bootcamp",
    progress: 51,
    lastActive: "May 6",
    lessonsCompleted: "22 / 43",
    assignmentAvg: "82%",
    lastActiveDetail: "May 6, 6:00 PM",
    note: "Good progress. Needs to finish pending assignment 3 before next week's deadline.",
    recentActivities: [
      "Submitted assignment 2 - May 6",
      "Attended Live Lab on generics - May 4",
    ],
  },
];

export default function MentorStudents() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [studentList, setStudentList] = useState<StudentRecord[]>(STUDENTS_DATA);
  const [selectedStudentId, setSelectedStudentId] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter] = useState("all");

  useEffect(() => {
    getMentorStudents()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          // If backend returns student roster, merge or enhance
        }
      })
      .catch((err) => console.warn("Students API fetch:", err));
  }, []);

  const selectedStudent =
    studentList.find((s) => s.id === selectedStudentId) || studentList[0];

  const filteredStudents = studentList.filter((s) => {
    if (searchQuery && !s.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (courseFilter !== "all" && !s.course.toLowerCase().includes(courseFilter.toLowerCase())) return false;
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
                Students
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Understand each learner&apos;s progress and help them take the next step.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm whitespace-nowrap">
              Export students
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
          {/* Top KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Total students</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">2,847</p>
              <p className="text-xs text-[#0f766e] font-medium">Across your course library</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Need support</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">24</p>
              <p className="text-xs text-[#0f766e] font-medium">Sample learner insights</p>
            </div>

            <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 flex flex-col justify-between shadow-sm">
              <p className="text-sm text-[#475569]">Active this week</p>
              <p className="text-2xl sm:text-[30px] font-bold text-[#0f172a] my-1 leading-tight">1,906</p>
              <p className="text-xs text-[#0f766e] font-medium">Sample activity analytics</p>
            </div>
          </section>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or student email..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#575757] bg-transparent outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>All courses</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>All progress</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>Last active</span>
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

          {/* Split Directory Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Column: Learner directory & Support opportunities */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Learner Directory Table Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 flex flex-col gap-4 shadow-sm">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#0f172a]">Learner directory</h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                    Sample learner records; course enrollment totals remain unchanged.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-[550px]">
                    {/* Header */}
                    <div className="bg-[#f8fafc] rounded-[6px] p-3 flex text-xs font-semibold text-[#575757]">
                      <div className="w-[180px]">STUDENT</div>
                      <div className="flex-1">COURSE / PROGRESS</div>
                      <div className="w-[110px] text-right">LAST ACTIVE</div>
                    </div>

                    {/* Records List */}
                    <div className="divide-y divide-[#e9e9e9]">
                      {filteredStudents.map((s) => {
                        const isSelected = s.id === selectedStudentId;
                        return (
                          <div
                            key={s.id}
                            onClick={() => setSelectedStudentId(s.id)}
                            className={`py-3.5 px-3 flex items-center justify-between cursor-pointer transition-colors ${
                              isSelected ? "bg-[#fff0ea]/60 font-semibold" : "hover:bg-gray-50/70"
                            }`}
                          >
                            <div className="w-[180px] font-semibold text-xs sm:text-[13px] text-[#1b1b1b]">
                              {s.name}
                            </div>
                            <div className="flex-1 text-xs text-[#575757]">
                              Course: {s.course}
                              <br />
                              Progress: {s.progress}%
                            </div>
                            <div className="w-[110px] text-right font-medium text-xs text-[#1b1b1b]">
                              {s.lastActive}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e9e9e9] text-xs text-[#575757] flex flex-col sm:flex-row items-center justify-between gap-2">
                  <p>Showing {filteredStudents.length} sample records</p>
                  <div className="flex items-center gap-3 font-semibold text-[#1b1b1b]">
                    <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">← Previous</button>
                    <span className="bg-[#f0f0f0] px-2 py-0.5 rounded text-xs">Page 1</span>
                    <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">Next →</button>
                  </div>
                </div>
              </div>

              {/* Support Opportunities Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-[#0f172a]">Support opportunities</h3>
                  <p className="font-semibold text-xs sm:text-sm text-[#1b1b1b] mt-1">
                    Reach out before learners fall behind
                  </p>
                  <p className="text-xs sm:text-sm text-[#575757] mt-0.5">
                    Sample insight: 24 learners have not opened a lesson in 14 days. A short check-in can help them restart.
                  </p>
                </div>
                <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto">
                  View at-risk learners
                </button>
              </div>
            </div>

            {/* Right Sidebar: Learner progress & Mentor note */}
            <div className="w-full lg:w-[360px] flex flex-col gap-6 shrink-0">
              {/* Learner Progress Detail Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base sm:text-lg text-[#0f172a]">Learner progress</h3>

                <div className="flex items-center gap-3 border-b border-[#e9e9e9] pb-4">
                  <div className="size-11 rounded-full bg-gray-200 overflow-hidden relative shrink-0">
                    <Image src="/images/sarah_jenkins.jpg" alt={selectedStudent.name} fill className="object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm sm:text-base text-[#1b1b1b]">{selectedStudent.name}</h4>
                    <p className="text-[11px] text-[#888]">Sample mentor enrollment detail</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="size-1.5 rounded-full bg-[#10B981]" />
                      <span className="text-[11px] font-semibold text-[#1b1b1b]">Active</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="font-bold text-xs sm:text-sm text-[#1b1b1b]">Ultimate TypeScript 5 Bootcamp</p>
                  <div className="w-full bg-[#e9e9e9] h-2 rounded-full overflow-hidden my-2">
                    <div
                      className="bg-[#ff4d00] h-full rounded-full transition-all"
                      style={{ width: `${selectedStudent.progress}%` }}
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-[#575757] mt-3">
                    <p>
                      Course progress • <span className="font-bold text-[#1b1b1b]">{selectedStudent.progress}%</span>
                    </p>
                    <p>
                      Lessons completed • <span className="font-bold text-[#1b1b1b]">{selectedStudent.lessonsCompleted}</span>
                    </p>
                    <p>
                      Assignment average • <span className="font-bold text-[#1b1b1b]">{selectedStudent.assignmentAvg}</span>
                    </p>
                    <p>
                      Last active • <span className="font-bold text-[#1b1b1b]">{selectedStudent.lastActiveDetail}</span>
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#e9e9e9] pt-3">
                  <p className="font-bold text-xs text-[#1b1b1b] mb-2">Recent activity</p>
                  <ul className="space-y-1.5 text-xs text-[#575757]">
                    {selectedStudent.recentActivities.map((act, i) => (
                      <li key={i}>• {act}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold py-2.5 rounded-[8px] transition-colors">
                    Message student
                  </button>
                  <Link
                    href="/mentor/assignments"
                    className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs sm:text-sm font-semibold py-2 rounded-[8px] text-center transition-colors"
                  >
                    View submissions
                  </Link>
                </div>
              </div>

              {/* Mentor Note Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-base sm:text-lg text-[#0f172a]">Mentor note</h3>
                <p className="text-xs sm:text-sm text-[#3a3a3a] leading-relaxed italic bg-[#f8fafc] p-3 rounded-[8px] border border-[#e9e9e9]">
                  &ldquo;{selectedStudent.note}&rdquo;
                </p>
                <p className="text-[11px] text-[#888]">Private sample note • Visible only to you</p>
                <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 px-3 rounded-[8px] self-start transition-colors">
                  Edit note
                </button>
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
