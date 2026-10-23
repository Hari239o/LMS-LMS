"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { ChevronDown, Menu, Bell, Play, Download } from "lucide-react";

export default function StudentResources() {
  const [activeTab, setActiveTab] = useState("All files");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const materials = [
    { name: "Fine-tuning field notes", type: "PDF • 2.4 MB", date: "14 Oct • New", action: "Preview / Download", highlight: true },
    { name: "LoRA evaluation walkthrough", type: "Video • 18:24", date: "14 Oct • New", action: "Watch", highlight: false },
    { name: "Mid-month exam instructions", type: "PDF • 640 KB", date: "12 Oct", action: "Preview / Download", highlight: false },
    { name: "LoRA project brief", type: "PDF • 1.1 MB", date: "05 Oct", action: "Preview / Download", highlight: false },
    { name: "Model strategy notes", type: "Notes • 8 pages", date: "02 Oct", action: "Read / Download", highlight: false },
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
                <p className="text-[12px] font-normal text-[#575757] uppercase tracking-wider mb-2">STUDENT WORKSPACE / Resources</p>
                <h1 className="text-[30px] font-semibold text-[#1b1b1b] leading-tight mb-2">Your course resource library</h1>
                <p className="text-[14px] text-[#575757]">
                  Published notes, videos and instructions, organized by learning month.
                </p>
              </div>
            </div>
            <button className="bg-white border border-[#e9e9e9] text-[#575757] hover:text-[#0f172a] p-2.5 rounded-lg transition-colors hidden md:block">
              <Bell size={18} />
            </button>
          </div>

          {/* Banner */}
          <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-xl p-5 flex flex-col shrink-0">
            <h3 className="text-[13px] font-semibold text-[#1b1b1b] mb-1">Sample data - Static workflow design</h3>
            <p className="text-[13px] text-[#575757]">New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.</p>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 shrink-0">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-lg p-3">
              <label className="block text-[12px] font-semibold text-[#1b1b1b] uppercase tracking-wide mb-1">Course</label>
              <div className="flex items-center justify-between text-[14px] text-[#575757] font-normal cursor-pointer">
                Machine Learning Foundation Model Strategy
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
            <div className="w-full md:w-[200px] bg-white border border-[#e9e9e9] rounded-lg p-3">
              <label className="block text-[12px] font-semibold text-[#1b1b1b] uppercase tracking-wide mb-1">Month</label>
              <div className="flex items-center justify-between text-[14px] text-[#575757] font-normal cursor-pointer">
                October
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
            <div className="w-full md:w-[150px] bg-white border border-[#e9e9e9] rounded-lg p-3">
              <label className="block text-[12px] font-semibold text-[#1b1b1b] uppercase tracking-wide mb-1">Year</label>
              <div className="flex items-center justify-between text-[14px] text-[#575757] font-normal cursor-pointer">
                2026
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
          </div>

          <div className="text-[13px] text-[#575757] shrink-0">
            My Courses / Machine Learning Foundation Model Strategy / 2026 / October
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column */}
            <div className="flex flex-col gap-6">
              
              {/* Monthly Folders */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 shadow-sm flex flex-col">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-6">Monthly folders</h2>
                
                <div className="flex flex-col gap-4">
                  {/* Folder 1 */}
                  <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg cursor-pointer">
                    <h3 className="text-[14px] font-semibold text-[#1b1b1b] mb-1">2026</h3>
                    <p className="text-[12px] text-[#575757]">Assigned course library</p>
                  </div>
                  
                  {/* Folder 2 (Active) */}
                  <div className="bg-[#fcfcfc] border-l-2 border-[#ff4d00] border-y border-r border-y-[#e9e9e9] border-r-[#e9e9e9] p-4 rounded-r-lg cursor-pointer">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-[14px] font-semibold text-[#1b1b1b]">October</h3>
                      <span className="text-[12px] text-[#575757]">• Selected</span>
                    </div>
                    <p className="text-[12px] text-[#575757]">8 published materials • 2 new</p>
                  </div>
                  
                  {/* Folder 3 */}
                  <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg cursor-pointer">
                    <h3 className="text-[14px] font-semibold text-[#1b1b1b] mb-1">September</h3>
                    <p className="text-[12px] text-[#575757]">12 published materials</p>
                  </div>

                  {/* Folder 4 */}
                  <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg cursor-pointer">
                    <h3 className="text-[14px] font-semibold text-[#1b1b1b] mb-1">August</h3>
                    <p className="text-[12px] text-[#575757]">9 published materials</p>
                  </div>

                  {/* Folder 5 */}
                  <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg cursor-pointer">
                    <h3 className="text-[14px] font-semibold text-[#1b1b1b] mb-1">2025</h3>
                    <p className="text-[12px] text-[#575757]">Previous year • 3 months</p>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-xl p-6">
                <h3 className="text-[13px] font-semibold text-[#1b1b1b] mb-2">Published &amp; permitted only</h3>
                <p className="text-[13px] text-[#575757] leading-relaxed">
                  You can access published materials in assigned courses. Draft resources and private mentor documents are never visible here.
                </p>
              </div>

            </div>
            
            {/* Right Column */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Materials Table */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl flex flex-col shadow-sm">
                <div className="p-6 pb-2">
                  <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-1">October materials</h2>
                  <p className="text-[13px] text-[#575757] mb-6">Published by Prof. Angela Voight • Sample resource metadata</p>
                  
                  {/* Tabs inside block */}
                  <div className="flex items-center gap-6 border-b border-[#e9e9e9]">
                    {["All files", "Notes & PDFs", "Videos", "Instructions"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-4 text-[14px] font-semibold border-b-2 transition-colors ${
                          activeTab === tab
                            ? "border-[#ff4d00] text-[#1b1b1b]"
                            : "border-transparent text-[#575757] hover:text-[#1b1b1b]"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[11px] font-semibold text-[#575757] uppercase tracking-wider">
                        <th className="px-6 py-4">Resource</th>
                        <th className="px-6 py-4">Type / size</th>
                        <th className="px-6 py-4">Published date</th>
                        <th className="px-6 py-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px]">
                      {materials.map((m, i) => (
                        <tr key={i} className={`border-b border-[#e9e9e9] last:border-0 ${m.highlight ? 'bg-[#fff1ec]' : 'hover:bg-[#fafafa]'}`}>
                          <td className="px-6 py-5 font-semibold text-[#1b1b1b]">{m.name}</td>
                          <td className="px-6 py-5 text-[#575757]">{m.type}</td>
                          <td className="px-6 py-5 text-[#575757]">{m.date}</td>
                          <td className="px-6 py-5 font-semibold text-[#1b1b1b]">{m.action}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="p-6 border-t border-[#e9e9e9]">
                  <div className="text-[12px] text-[#575757] flex items-center justify-between mb-4">
                    <span>Showing 5 sample records</span>
                    <div className="flex items-center gap-2">
                      <button className="hover:text-[#1b1b1b]">← Previous</button>
                      <span>Page 1</span>
                      <button className="hover:text-[#1b1b1b]">Next →</button>
                    </div>
                  </div>
                  <p className="text-[12px] text-[#8f8f8f]">All listed files: published by Prof. Angela Voight. Students cannot see unpublished folders or resources.</p>
                </div>
              </div>

              {/* Preview Block */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-8 shadow-sm flex flex-col mb-8">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-1">Preview • LoRA evaluation walkthrough</h2>
                <p className="text-[13px] text-[#575757] mb-6">Mentor video • Published 14 October 2026</p>
                
                {/* Video Placeholder */}
                <div className="bg-[#f5f5f5] rounded-xl flex flex-col items-center justify-center p-12 mb-6 min-h-[300px]">
                  <div className="w-16 h-16 rounded-full border-2 border-[#ff4d00] flex items-center justify-center text-[#ff4d00] mb-8 cursor-pointer hover:bg-[#ff4d00] hover:text-white transition-colors">
                    <Play fill="currentColor" size={24} className="ml-1" />
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#1b1b1b] mb-2">Baseline → Fine-tuned → Evaluate</h3>
                  <p className="text-[13px] text-[#575757]">18:24 • Captioned lesson • Sample player state</p>
                  
                  {/* Progress Bar Mockup */}
                  <div className="w-full max-w-[80%] h-1 bg-[#e0e0e0] mt-12 rounded-full overflow-hidden">
                    <div className="w-1/4 h-full bg-[#ff4d00]"></div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mb-8">
                  <span className="bg-[#fff1ec] text-[#ff4d00] px-3 py-1.5 rounded text-[12px] font-semibold">New material</span>
                  <button className="bg-white border border-[#e9e9e9] text-[#1b1b1b] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <Download size={15} />
                    Download notes
                  </button>
                </div>
                
                <h3 className="text-[15px] font-semibold text-[#1b1b1b] mb-3">Video notes</h3>
                <p className="text-[14px] text-[#1b1b1b] mb-4 leading-relaxed">
                  1. Freeze the evaluation dataset before training. 2. Log seed values and adapter configuration. 3. Compare quality and latency with the same prompts.
                </p>
                <p className="text-[13px] text-[#575757]">
                  Transcript preview: &quot;Start with a consistent baseline so that your evaluation measures the adapter, not a change in your dataset.&quot;
                </p>
              </div>

            </div>
          </div>
          
          <div className="text-[12px] text-[#8f8f8f] mt-4 pb-8">
            GEONIXA learning workspace • Assigned-course access only • Existing identities and totals retained
          </div>
          
        </div>
      </main>
    </div>
  );
}
