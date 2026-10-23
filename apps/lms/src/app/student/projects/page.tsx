"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { ChevronDown, Menu, Bell, Download, UploadCloud } from "lucide-react";

export default function StudentProjects() {
  const [activeTab, setActiveTab] = useState("Active projects");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
                <p className="text-[12px] font-normal text-[#575757] uppercase tracking-wider mb-2">STUDENT WORKSPACE / Projects</p>
                <h1 className="text-[30px] font-semibold text-[#1b1b1b] leading-tight mb-2">Projects &amp; mentor feedback</h1>
                <p className="text-[14px] text-[#575757]">
                  Turn lessons into practical work, then refine it with your mentor.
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

          {/* Tabs */}
          <div className="flex items-center gap-8 border-b border-[#e9e9e9] shrink-0">
            {["Active projects", "Submitted", "Reviewed"].map((tab) => (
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

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column */}
            <div className="flex flex-col gap-6">
              
              {/* Course Projects */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl flex flex-col p-6 shadow-sm">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-1">Course projects</h2>
                <p className="text-[13px] text-[#8f8f8f] mb-6">Published projects - Sample data</p>
                
                <div className="flex flex-col gap-4">
                  {/* Item 1 */}
                  <div className="bg-[#fcfcfc] border-l-2 border-[#ff4d00] border-y border-r border-y-[#e9e9e9] border-r-[#e9e9e9] p-4 rounded-r-lg cursor-pointer">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[15px] font-semibold text-[#1b1b1b]">LoRA evaluation notebook</span>
                      <span className="text-[13px] text-[#575757]">• Resubmit</span>
                    </div>
                    <p className="text-[13px] text-[#575757]">Due 22 Oct • Milestone 3 of 3</p>
                  </div>
                  
                  {/* Item 2 */}
                  <div className="bg-white border border-[#e9e9e9] p-4 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[15px] font-semibold text-[#1b1b1b]">Model comparison brief</span>
                      <span className="text-[13px] text-[#575757]">• In progress</span>
                    </div>
                    <p className="text-[13px] text-[#575757]">Due 29 Oct • 2 milestones</p>
                  </div>
                  
                  {/* Item 3 */}
                  <div className="bg-white border border-[#e9e9e9] p-4 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[15px] font-semibold text-[#1b1b1b]">Dataset quality audit</span>
                      <span className="text-[13px] text-[#575757]">• Reviewed</span>
                    </div>
                    <p className="text-[13px] text-[#575757]">Submitted 03 Oct • 86 / 100</p>
                  </div>
                </div>
              </div>

              {/* Milestones */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl flex flex-col p-6 shadow-sm">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-6">Milestones</h2>
                
                <div className="flex flex-col gap-4 relative before:content-[''] before:absolute before:left-2.5 before:top-4 before:bottom-4 before:w-[2px] before:bg-[#e9e9e9]">
                  
                  {/* Milestone 1 */}
                  <div className="relative pl-8">
                    <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 bg-gray-400 rounded-full"></div>
                    <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[14px] font-semibold text-[#1b1b1b]">Dataset &amp; baseline</span>
                        <span className="text-[13px] text-[#575757]">• Done</span>
                      </div>
                      <p className="text-[13px] text-[#575757]">Completed • 08 Oct</p>
                    </div>
                  </div>
                  
                  {/* Milestone 2 */}
                  <div className="relative pl-8">
                    <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 bg-gray-400 rounded-full"></div>
                    <div className="bg-[#fafafa] border border-[#e9e9e9] p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[14px] font-semibold text-[#1b1b1b]">Fine-tuning experiment</span>
                        <span className="text-[13px] text-[#575757]">• Done</span>
                      </div>
                      <p className="text-[13px] text-[#575757]">Completed • 12 Oct</p>
                    </div>
                  </div>
                  
                  {/* Milestone 3 */}
                  <div className="relative pl-8">
                    <div className="absolute left-1.5 top-1.5 w-2.5 h-2.5 bg-[#ff4d00] rounded-full ring-4 ring-[#ff4d00]/20"></div>
                    <div className="bg-white border border-[#e9e9e9] p-4 rounded-lg shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[14px] font-semibold text-[#1b1b1b]">Evaluation &amp; write-up</span>
                        <span className="text-[13px] text-[#575757]">• Changes requested</span>
                      </div>
                      <p className="text-[13px] text-[#575757]">Resubmit by 22 Oct, 11:59 PM</p>
                    </div>
                  </div>
                  
                </div>
              </div>

              {/* Course-only access banner */}
              <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-xl p-5">
                <h3 className="text-[13px] font-semibold text-[#1b1b1b] mb-1">Course-only access</h3>
                <p className="text-[13px] text-[#575757]">Project briefs and supporting notes are visible only after mentor publication to your assigned course.</p>
              </div>

            </div>
            
            {/* Right Column */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Project Details */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-8 shadow-sm flex flex-col">
                <h2 className="text-[24px] font-semibold text-[#1b1b1b] mb-2">LoRA evaluation notebook</h2>
                <p className="text-[14px] text-[#575757] mb-6">Published by Prof. Angela Voight • 05 October 2026</p>
                
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-[#fff1ec] text-[#ff4d00] px-3 py-1.5 rounded text-[12px] font-semibold">Changes requested</span>
                  <span className="bg-[#f1f5f9] text-[#1b1b1b] px-3 py-1.5 rounded text-[12px] font-semibold">Individual project</span>
                </div>
                
                <p className="text-[15px] text-[#1b1b1b] mb-8 leading-relaxed">
                  Compare a baseline model with a LoRA-tuned version. Document dataset preparation, training parameters and evaluation results in a reproducible notebook.
                </p>
                
                <h3 className="text-[15px] font-semibold text-[#1b1b1b] mb-4">Deliverables</h3>
                <ul className="flex flex-col gap-2 text-[14px] text-[#1b1b1b] mb-8">
                  <li>• Notebook with reproducible setup and fixed random seeds</li>
                  <li>• Evaluation table: accuracy, latency and error analysis</li>
                  <li>• A 500-word reflection explaining trade-offs</li>
                </ul>
                
                <div className="flex flex-col sm:flex-row items-center gap-4 mb-10">
                  <button className="w-full sm:w-auto bg-white border border-[#e9e9e9] text-[#1b1b1b] px-5 py-2.5 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                    <Download size={17} />
                    Download project brief
                  </button>
                  <button className="w-full sm:w-auto bg-white border border-[#e9e9e9] text-[#1b1b1b] px-5 py-2.5 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors">
                    View mentor notes
                  </button>
                </div>
                
                <div className="border border-[#e9e9e9] rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-[#e9e9e9] text-[11px] font-semibold text-[#575757] uppercase tracking-wider">
                        <th className="px-6 py-4">Rubric criterion</th>
                        <th className="px-6 py-4">Weight</th>
                        <th className="px-6 py-4">Current score</th>
                      </tr>
                    </thead>
                    <tbody className="text-[14px]">
                      <tr className="border-b border-[#e9e9e9] bg-[#fff1ec]">
                        <td className="px-6 py-5 font-semibold text-[#1b1b1b]">Reproducibility</td>
                        <td className="px-6 py-5 text-[#575757]">30%</td>
                        <td className="px-6 py-5 font-semibold text-[#1b1b1b]">20 / 30</td>
                      </tr>
                      <tr className="border-b border-[#e9e9e9]">
                        <td className="px-6 py-5 font-semibold text-[#1b1b1b]">Evaluation quality</td>
                        <td className="px-6 py-5 text-[#575757]">40%</td>
                        <td className="px-6 py-5 text-[#1b1b1b]">29 / 40</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-5 font-semibold text-[#1b1b1b]">Analysis &amp; clarity</td>
                        <td className="px-6 py-5 text-[#575757]">30%</td>
                        <td className="px-6 py-5 text-[#1b1b1b]">24 / 30</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div className="pt-4 text-[12px] text-[#575757] flex items-center justify-between">
                  <span>Showing 3 sample records</span>
                  <div className="flex items-center gap-2">
                    <button className="hover:text-[#1b1b1b]">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-[#1b1b1b]">Next →</button>
                  </div>
                </div>
              </div>

              {/* Mentor review */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-8 shadow-sm flex flex-col">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-2">Mentor review</h2>
                <p className="text-[13px] text-[#575757] mb-6">Prof. Angela Voight • Reviewed 14 Oct, 10:15 AM • Sample data</p>
                
                <p className="text-[15px] font-semibold text-[#1b1b1b] mb-3">73 / 100 • Revision needed</p>
                <p className="text-[14px] text-[#575757] mb-6 leading-relaxed">
                  Add a held-out evaluation set, include your seed configuration and explain why latency increased. Your analysis is promising, but the results need to be reproducible.
                </p>
                
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-lg p-4 flex flex-col mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[14px] font-semibold text-[#1b1b1b]">evaluation-feedback.pdf</span>
                    <span className="text-[13px] text-[#575757]">• Preview</span>
                  </div>
                  <p className="text-[13px] text-[#575757]">Annotated feedback • 1.2 MB</p>
                </div>
                
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-lg p-4 flex flex-col">
                  <p className="text-[13px] font-semibold text-[#1b1b1b] mb-1">Resubmission available</p>
                  <p className="text-[13px] text-[#575757]">Version 1 is retained. Upload your revision before the deadline; the mentor will review the new version.</p>
                </div>
              </div>

              {/* Submit a revision */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-8 shadow-sm flex flex-col mb-8">
                <h2 className="text-[20px] font-semibold text-[#1b1b1b] mb-6">Submit a revision</h2>
                
                <div className="border-2 border-dashed border-[#e9e9e9] rounded-xl p-8 flex flex-col items-center justify-center text-center bg-[#fafafa] mb-6">
                  <div className="text-[#ff4d00] mb-2">
                    <UploadCloud size={28} />
                  </div>
                  <h4 className="text-[14px] font-semibold text-[#1b1b1b] mb-1">Drop your revised notebook or ZIP here</h4>
                  <p className="text-[12px] text-[#8f8f8f] mb-4">IPYNB, PDF or ZIP • Up to 100 MB • Sample upload state</p>
                  <button className="bg-white border border-[#e9e9e9] text-[#1b1b1b] px-4 py-2 rounded-lg text-[13px] font-semibold hover:bg-gray-50 transition-colors">
                    Choose files
                  </button>
                </div>
                
                <div className="bg-[#fafafa] border border-[#e9e9e9] rounded-lg p-4 mb-6">
                  <label className="block text-[12px] font-semibold text-[#1b1b1b] mb-2">Submission note</label>
                  <input
                    type="text"
                    defaultValue="Added held-out evaluation and fixed seed configuration."
                    className="w-full bg-transparent text-[13px] text-[#575757] outline-none"
                  />
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
                  <button className="w-full sm:w-auto bg-white border border-[#e9e9e9] text-[#1b1b1b] px-6 py-2.5 rounded-lg text-[14px] font-semibold hover:bg-gray-50 transition-colors">
                    Save draft
                  </button>
                  <button className="w-full sm:w-auto bg-[#ff4d00] hover:bg-[#e64600] text-white px-6 py-2.5 rounded-lg text-[14px] font-semibold transition-colors shadow-sm">
                    Upload &amp; resubmit
                  </button>
                </div>
                
                <p className="text-[12px] text-[#8f8f8f]">Previous submission: lora-evaluation-v1.zip • 12 Oct, 08:40 PM</p>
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
