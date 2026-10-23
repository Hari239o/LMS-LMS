"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Search, ChevronDown, Filter, Settings2, Menu } from "lucide-react";

export default function StudentExams() {
  const [activeTab, setActiveTab] = useState("All exams");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const exams = [
    { title: "LLM Evaluation Essentials", dateScore: "Oct 18", status: "Active", action: "Start exam" },
    { title: "Typography & Hierarchy", dateScore: "Oct 21", status: "Scheduled", action: "Prepare" },
    { title: "Model Strategy Final", dateScore: "Oct 25", status: "Scheduled", action: "Prepare" },
    { title: "Neural Networks Quiz", dateScore: "92 / 100", status: "Passed", action: "Results" },
    { title: "Design Foundations", dateScore: "84 / 100", status: "Passed", action: "Results" },
    { title: "Data Preparation", dateScore: "82 / 100", status: "Passed", action: "Results" },
  ];

  return (
    <div className="flex h-screen bg-[#fafafa] font-outfit overflow-hidden">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <main className="flex-1 overflow-y-auto min-w-0 lg:ml-[260px]">
        <div className="max-w-[1200px] mx-auto p-8 lg:p-10 flex flex-col gap-8 h-full">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
            <div className="flex items-start gap-4">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg mt-1"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 className="text-[32px] font-bold text-[#0f172a] leading-[1.35] mb-1">Exams</h1>
                <p className="text-[14px] text-[#475569] leading-[1.45]">
                  Prepare, take assessments and review your results.
                </p>
              </div>
            </div>
            <button className="bg-white border border-[#e9e9e9] text-[#575757] hover:text-[#0f172a] p-2.5 rounded-lg transition-colors hidden md:block">
              <Settings2 size={18} />
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
            <div className="bg-white border border-[#e9e9e9] rounded-xl p-5 shadow-sm">
              <p className="text-[14px] text-[#475569] leading-[1.7] mb-0">Upcoming</p>
              <h2 className="text-[30px] font-bold text-[#0f172a] leading-[1.5] mb-0">3 Exams</h2>
              <p className="text-[12px] text-[#4f46e5] leading-[1.7]">Sample assessment schedule</p>
            </div>
            <div className="bg-white border border-[#e9e9e9] rounded-xl p-5 shadow-sm">
              <p className="text-[14px] text-[#475569] leading-[1.7] mb-0">Completed</p>
              <h2 className="text-[30px] font-bold text-[#0f172a] leading-[1.5] mb-0">8 Exams</h2>
              <p className="text-[12px] text-[#4f46e5] leading-[1.7]">Sample assessment history</p>
            </div>
            <div className="bg-white border border-[#e9e9e9] rounded-xl p-5 shadow-sm">
              <p className="text-[14px] text-[#475569] leading-[1.7] mb-0">Average score</p>
              <h2 className="text-[30px] font-bold text-[#0f172a] leading-[1.5] mb-0">86%</h2>
              <p className="text-[12px] text-[#4f46e5] leading-[1.7]">Sample assessment results</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-7 border-b border-[#e9e9e9] shrink-0">
            {["All exams", "Upcoming", "Completed"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[14px] font-semibold border-b-2 transition-colors leading-[1.45] ${
                  activeTab === tab
                    ? "border-[#ff4d00] text-[#1f1f1f]"
                    : "border-transparent text-[#575757] hover:text-[#1f1f1f]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 shrink-0">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search exams..."
                className="w-full bg-white border border-[#e9e9e9] rounded-lg pl-10 pr-4 py-2.5 text-[14px] leading-[1.45] text-[#575757] outline-none focus:border-[#ff4d00] transition-colors"
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-white border border-[#e9e9e9] px-3.5 py-2.5 rounded-lg text-[14px] font-normal text-[#575757] leading-[1.45] flex items-center justify-between min-w-[130px] hover:border-[#cfcfcf] transition-colors">
                All courses
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] px-3.5 py-2.5 rounded-lg text-[14px] font-normal text-[#575757] leading-[1.45] flex items-center justify-between min-w-[130px] hover:border-[#cfcfcf] transition-colors">
                All statuses
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] p-2.5 rounded-lg text-[#ff4d00] hover:bg-gray-50 transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Main Content - Table */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              <div className="bg-white border border-[#e9e9e9] rounded-xl overflow-hidden flex flex-col shadow-sm">
                <div className="p-6 border-b border-[#e9e9e9]">
                  <h2 className="text-[20px] font-bold text-[#0f172a] leading-[1.45] mb-1">Assessment schedule</h2>
                  <p className="text-[13px] text-[#475569] leading-[1.45]">Sample exams and results</p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[11px] font-semibold text-[#575757] uppercase tracking-wider leading-[1.45]">
                        <th className="px-6 py-3.5">EXAM</th>
                        <th className="px-6 py-3.5">DUE / SCORE / STATUS</th>
                        <th className="px-6 py-3.5">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px]">
                      {exams.map((exam, i) => (
                        <tr key={i} className="border-b border-[#e9e9e9] last:border-0 hover:bg-[#fafafa] transition-colors">
                          <td className="px-6 py-4 font-semibold text-[#1b1b1b]">{exam.title}</td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col text-[12px] leading-[1.45]">
                              <span className="text-[#575757]">Due / score: {exam.dateScore}</span>
                              <span className="text-[#575757]">Status: {exam.status}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-semibold text-[#1b1b1b]">
                            {exam.action}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="p-4 border-t border-[#e9e9e9] text-[12px] text-[#575757] flex items-center justify-between">
                  <span>Showing 6 sample records</span>
                  <div className="flex items-center gap-2">
                    <button className="hover:text-[#0f172a]">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-[#0f172a]">Next →</button>
                  </div>
                </div>
              </div>

              {/* Info Banner */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-[#1b1b1b] leading-[1.5] mb-0.5">Your results stay with you</h3>
                <p className="text-[12px] text-[#575757] leading-[1.5]">Review your answers, see explanations and revisit linked lessons after each graded exam.</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-6">
              
              {/* Before you start */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 flex flex-col shadow-sm">
                <h2 className="text-[18px] font-bold text-[#0f172a] mb-4">Before you start</h2>
                
                <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold mb-3 leading-[1.6]">
                  ● Ready to take
                </div>
                
                <h3 className="text-[18px] font-semibold text-[#1b1b1b] mb-1 leading-snug">LLM Evaluation Essentials</h3>
                <p className="text-[13px] text-[#575757] mb-5 leading-normal">Machine Learning Foundation Model Strategy</p>
                
                <div className="flex flex-col gap-2.5 text-[13px] text-[#575757] mb-5">
                  <div className="flex justify-between">
                    <span>Duration</span>
                    <span className="font-semibold text-[#1b1b1b]">45 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Questions</span>
                    <span className="font-semibold text-[#1b1b1b]">30</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pass mark</span>
                    <span className="font-semibold text-[#1b1b1b]">70%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Attempts</span>
                    <span className="font-semibold text-[#1b1b1b]">1 of 2 available</span>
                  </div>
                </div>
                
                <ul className="flex flex-col gap-2.5 text-[12px] text-[#575757] mb-5">
                  <li className="flex items-start gap-2">
                    <span className="text-[#575757] mt-0.5">✓</span> Use a stable internet connection.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#575757] mt-0.5">✓</span> The timer continues after you begin.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#575757] mt-0.5">✓</span> Submit all answers before time runs out.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#575757] mt-0.5">✓</span> No external AI tools permitted.
                  </li>
                </ul>
                
                <label className="flex items-center gap-2 text-[13px] text-[#1b1b1b] mb-5 cursor-pointer font-medium">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#ff4d00] focus:ring-[#ff4d00]" defaultChecked />
                  I have read the assessment instructions.
                </label>
                
                <div className="flex flex-col gap-3">
                  <button className="w-full bg-[#ff4d00] hover:bg-[#e64600] text-white py-3 rounded-lg text-[14px] font-bold transition-colors shadow-sm">
                    Start exam
                  </button>
                  <button className="w-full bg-white border border-[#e9e9e9] text-[#575757] py-3 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors">
                    View preparation guide
                  </button>
                </div>
              </div>

              {/* Latest result */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 shadow-sm">
                <h2 className="text-[18px] font-bold text-[#0f172a] mb-4">Latest result</h2>
                
                <p className="text-[14px] font-semibold text-[#1b1b1b] mb-3">Neural Networks Quiz · 92%</p>
                
                <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold mb-3 leading-[1.6]">
                  ● Passed
                </div>
                
                <p className="text-[13px] text-[#575757] mb-5 leading-relaxed">
                  Strong work on activation functions. Revisit regularization before your final exam.
                </p>
                
                <button className="w-full bg-white border border-[#e9e9e9] text-[#575757] py-2.5 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors">
                  View answers &amp; results
                </button>
              </div>

            </div>
          </div>
          
          <div className="text-[12px] text-[#8f8f8f] mt-4 pb-8">
            Illustrative workspace • New records and analytics are sample data; existing summary totals are retained.
          </div>
          
        </div>
      </main>
    </div>
  );
}
