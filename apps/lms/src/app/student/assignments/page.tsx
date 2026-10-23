"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Search, ChevronDown, Filter, Settings2, Menu, UploadCloud, Download } from "lucide-react";

export default function StudentAssignments() {
  const [activeTab, setActiveTab] = useState("To submit");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const assignments = [
    { title: "Model Evaluation Report", status: "Due soon", isActive: true },
    { title: "Typography System Audit", status: "Draft", isActive: false },
    { title: "LoRA Experiment Log", status: "Awaiting review", isActive: false },
    { title: "Dataset Quality Checklist", status: "Passed", isActive: false },
    { title: "Accessible Landing Page", status: "Passed", isActive: false },
  ];

  const rubrics = [
    { criterion: "Evaluation method", weight: "35%", expectation: "Consistent, reproducible tests" },
    { criterion: "Analysis & reasoning", weight: "30%", expectation: "Evidence-based recommendation" },
    { criterion: "Code quality", weight: "20%", expectation: "Clear notebook and documentation" },
    { criterion: "Presentation", weight: "15%", expectation: "Readable report and sources" },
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
                <h1 className="text-[32px] font-bold text-[#0f172a] leading-[1.35] mb-2">Assignments</h1>
                <p className="text-[14px] text-[#475569] leading-[1.45]">
                  Turn your learning into practice. Manage drafts, submissions and feedback.
                </p>
              </div>
            </div>
            <button className="bg-white border border-[#e9e9e9] text-[#575757] hover:text-[#0f172a] p-2.5 rounded-lg transition-colors hidden md:block">
              <Settings2 size={18} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-8 border-b border-[#e9e9e9] shrink-0">
            {["All assignments", "To submit", "In review", "Graded"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-[14px] font-semibold border-b-2 transition-colors ${
                  activeTab === tab
                    ? "border-[#ff4d00] text-[#1f1f1f]"
                    : "border-transparent text-[#575757] hover:text-[#0f172a]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 shrink-0">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search assignments..."
                className="w-full bg-white border border-[#e9e9e9] rounded-lg pl-11 pr-4 py-3 text-[14px] outline-none focus:border-[#ff4d00] transition-colors text-[#1b1b1b]"
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-white border border-[#e9e9e9] px-4 py-3 rounded-lg text-[14px] font-medium text-[#575757] flex items-center justify-between min-w-[140px] hover:border-[#cfcfcf] transition-colors">
                All courses
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] px-4 py-3 rounded-lg text-[14px] font-medium text-[#575757] flex items-center justify-between min-w-[140px] hover:border-[#cfcfcf] transition-colors">
                Due date
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] p-3 rounded-lg text-[#ff4d00] hover:bg-gray-50 transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column */}
            <div className="flex flex-col gap-6">
              
              {/* Submission list */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl flex flex-col shadow-sm">
                <div className="p-6 border-b border-[#e9e9e9]">
                  <h2 className="text-[20px] font-bold text-[#0f172a] mb-1">Submission list</h2>
                  <p className="text-[13px] text-[#575757]">Sample assignment records</p>
                </div>
                
                <div className="flex flex-col">
                  <div className="flex items-center justify-between px-6 py-4 bg-[#f8fafc] border-b border-[#e9e9e9] text-[11px] font-semibold text-[#575757] uppercase tracking-wider">
                    <span>ASSIGNMENT</span>
                    <span>STATUS</span>
                  </div>
                  
                  {assignments.map((assignment, i) => (
                    <div 
                      key={i} 
                      className={`flex items-center justify-between px-6 py-4 border-b border-[#e9e9e9] last:border-0 transition-colors cursor-pointer ${
                        assignment.isActive ? "bg-[#fcfcfc] border-l-2 border-l-[#ff4d00]" : "hover:bg-[#fafafa]"
                      }`}
                    >
                      <span className="text-[13px] font-semibold text-[#1b1b1b]">{assignment.title}</span>
                      <span className="text-[13px] text-[#1f1f1f] font-semibold">{assignment.status}</span>
                    </div>
                  ))}
                </div>
                
                <div className="p-4 border-t border-[#e9e9e9] text-[12px] text-[#575757] flex items-center justify-between">
                  <span>Showing 5 sample records</span>
                  <div className="flex items-center gap-2">
                    <button className="hover:text-[#0f172a]">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-[#0f172a]">Next →</button>
                  </div>
                </div>
              </div>

              {/* Selected assignment details */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 shadow-sm">
                <h2 className="text-[18px] font-bold text-[#0f172a] mb-5">Selected assignment</h2>
                
                <div className="flex flex-col gap-3 text-[13px] mb-5">
                  <div className="flex">
                    <span className="w-20 text-[#575757]">Due</span>
                    <span className="font-semibold text-[#1b1b1b]">Oct 18, 11:59 PM</span>
                  </div>
                  <div className="flex">
                    <span className="w-20 text-[#575757]">Course</span>
                    <span className="font-semibold text-[#1b1b1b]">Machine Learning</span>
                  </div>
                  <div className="flex">
                    <span className="w-20 text-[#575757]">Weight</span>
                    <span className="font-semibold text-[#1b1b1b]">20% of course grade</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1.5 text-[#575757] text-[12px] font-semibold mb-4">
                  <span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span>
                  Not submitted
                </div>
                
                <p className="text-[13px] text-[#575757] mb-5 leading-relaxed">
                  Submissions can be replaced until the deadline. Late work requires mentor approval.
                </p>
                
                <button className="bg-white border border-[#e9e9e9] text-[#0f172a] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors w-max">
                  Message mentor
                </button>
              </div>

            </div>
            
            {/* Right Column */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Submission Work */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 shadow-sm">
                <h2 className="text-[20px] font-bold text-[#0f172a] mb-1">Model Evaluation Report</h2>
                <p className="text-[13px] text-[#575757] mb-5">Sample assignment • Module 6: Evaluation</p>
                
                <p className="text-[14px] text-[#575757] mb-5 leading-relaxed">
                  Compare two foundation models using the same evaluation dataset. Explain the trade-offs and recommend a model for a production use case.
                </p>
                
                <ul className="flex flex-col gap-2.5 text-[13px] text-[#575757] mb-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[#ff4d00] font-bold mt-0.5">✓</span> Evaluate at least 50 prompts with reproducible scoring.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ff4d00] font-bold mt-0.5">✓</span> Include accuracy, latency and estimated cost.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ff4d00] font-bold mt-0.5">✓</span> Explain failure cases and data limitations.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ff4d00] font-bold mt-0.5">✓</span> Submit a PDF report and a notebook or repository link.
                  </li>
                </ul>
                
                <div className="flex items-center gap-3 mb-8">
                  <button className="bg-white border border-[#e9e9e9] text-[#0f172a] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <Download size={15} />
                    Download brief
                  </button>
                  <button className="bg-white border border-[#e9e9e9] text-[#0f172a] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors">
                    Evaluation dataset.csv
                  </button>
                </div>
                
                <h3 className="text-[16px] font-bold text-[#0f172a] mb-4">Submit your work</h3>
                
                {/* File Drop */}
                <div className="border-2 border-dashed border-[#e9e9e9] rounded-xl p-8 flex flex-col items-center justify-center text-center bg-[#fafafa] mb-6">
                  <div className="text-[#ff4d00] mb-2">
                    <UploadCloud size={28} />
                  </div>
                  <h4 className="text-[14px] font-semibold text-[#0f172a] mb-1">Drop files here or browse</h4>
                  <p className="text-[12px] text-[#8f8f8f] mb-4">PDF, ZIP or PNG • Up to 25 MB</p>
                  <button className="bg-white border border-[#e9e9e9] text-[#0f172a] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors">
                    Browse files
                  </button>
                </div>
                
                {/* Repository URL */}
                <div className="bg-[#fafafa] border border-[#e9e9e9] rounded-lg p-4 mb-5">
                  <label className="block text-[12px] font-semibold text-[#0f172a] mb-2">Repository or notebook URL</label>
                  <input
                    type="text"
                    defaultValue="https://github.com/alex-carter/model-evaluation"
                    className="w-full bg-transparent text-[13px] text-[#575757] outline-none"
                  />
                </div>
                
                {/* Submission Notes */}
                <div className="bg-[#fafafa] border border-[#e9e9e9] rounded-lg p-4 mb-6 min-h-[90px]">
                  <label className="block text-[12px] font-semibold text-[#0f172a] mb-2">Submission notes</label>
                  <textarea
                    className="w-full bg-transparent text-[13px] text-[#575757] outline-none resize-none h-14"
                    defaultValue="My comparison includes the evaluation notebook and a summary of the failure cases."
                  ></textarea>
                </div>
                
                <div className="flex items-center gap-3">
                  <button className="bg-[#ff4d00] hover:bg-[#e64600] text-white px-6 py-2.5 rounded-lg text-[14px] font-semibold transition-colors shadow-sm">
                    Submit assignment
                  </button>
                  <button className="bg-white border border-[#e9e9e9] text-[#0f172a] px-6 py-2.5 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors">
                    Save draft
                  </button>
                </div>
                
              </div>

              {/* Grading Rubric */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl flex flex-col shadow-sm">
                <div className="p-6 border-b border-[#e9e9e9]">
                  <h2 className="text-[20px] font-bold text-[#0f172a]">Grading rubric</h2>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[11px] font-semibold text-[#575757] uppercase tracking-wider">
                        <th className="px-6 py-4">CRITERION</th>
                        <th className="px-6 py-4">WEIGHT</th>
                        <th className="px-6 py-4">EXPECTATION</th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px]">
                      {rubrics.map((rubric, i) => (
                        <tr key={i} className="border-b border-[#e9e9e9] last:border-0 hover:bg-[#fafafa] transition-colors">
                          <td className="px-6 py-5 font-semibold text-[#1b1b1b]">{rubric.criterion}</td>
                          <td className="px-6 py-5 text-[#575757]">{rubric.weight}</td>
                          <td className="px-6 py-5 text-[#1b1b1b]">{rubric.expectation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="p-4 border-t border-[#e9e9e9] text-[12px] text-[#575757] flex items-center justify-between">
                  <span>Showing 4 sample records</span>
                  <div className="flex items-center gap-2">
                    <button className="hover:text-[#0f172a]">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-[#0f172a]">Next →</button>
                  </div>
                </div>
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
