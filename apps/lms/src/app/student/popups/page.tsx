"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, X, ChevronDown } from "lucide-react";

export default function StudentPopups() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 p-4 lg:p-8 pb-24 lg:pb-8">
        
        <header className="mb-6 lg:mb-8 flex items-center justify-between">
          <div>
            <button
              className="lg:hidden p-2.5 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg mb-4 min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-2">Student pop-ups · Learning operations</h1>
            <p className="text-xs text-gray-500">Natural-scale dialog collection · Illustrative states · No working transactions or authorization</p>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-8 max-w-[1400px] mx-auto w-full">
          
          {/* 1. Assignment submission confirmation */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">Assignment submission confirmation</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900 break-words">Assignments / Fine-tuning analysis / Ready to submit</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Submit your assignment?</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">Review the file and confirm it is ready for your mentor.</p>
                  
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-6">
                    <p className="text-[13px] font-bold text-gray-900 mb-1 break-all">fine-tuning-analysis-sample.pdf <span className="font-normal text-gray-500">· Ready</span></p>
                    <p className="text-[11px] text-gray-500">PDF · 2.4 MB · Alex Carter</p>
                  </div>
                  
                  <div className="mb-6">
                    <p className="text-sm text-gray-900 mb-1">Machine Learning Foundation Model Strategy</p>
                    <p className="text-sm text-gray-600 font-medium">Due 18 Oct 2026 · 11:59 PM ET</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-bold text-gray-900 mb-1">Before you submit</p>
                    <p className="text-xs text-gray-600 leading-relaxed">Your mentor receives this version. Late submissions are labeled and revisions follow course policy.</p>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2 sm:mt-4">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Confirm submission
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Project upload / progress / success */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">Project upload / progress / success</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900 break-words">Projects / LoRA evaluation notebook / Resubmission</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Upload your project revision</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">Illustrative upload states; no file is actually transferred.</p>
                  
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-6">
                    <p className="text-[13px] font-bold text-gray-900 mb-1 break-all">lora-evaluation-v2.zip <span className="font-normal text-gray-500">· Uploading</span></p>
                    <p className="text-[11px] text-gray-500">19 MB · Version 2 · Sample file</p>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-xs font-bold text-gray-900 mb-2">Progress state · 84% uploaded</p>
                    <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-[#FF5A26] w-[84%] rounded-full"></div>
                    </div>
                  </div>
                  <div className="mb-6">
                    <button className="px-4 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                      Cancel upload
                    </button>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-bold text-gray-900 mb-1">Success state · Upload ready</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">Illustrative alternate state: File passed checks and is ready to submit. This does not mean the mentor has approved the project.</p>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2 sm:mt-4">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Submit revision
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Resource preview / download */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">Resource preview / download</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900 break-words">Resources / ML Foundation / 2026 / October</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-4">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Fine-tuning field notes</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-xs text-gray-600 mb-6">Published by Prof. Angela Voight · 14 October 2026</p>
                  
                  <div className="mb-6">
                    <span className="text-[10px] font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">PDF · 2.4 MB · Published</span>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 mb-4">
                    <p className="text-[13px] font-bold text-gray-900 mb-1">Page 1 - Evaluation checklist</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">Freeze your dataset. Record model configuration. Compare accuracy and latency on held-out prompts.</p>
                  </div>
                  
                  <p className="text-xs text-gray-500 mb-6">Preview: 1 of 8 pages · Sample resource Assigned-course access confirmed</p>
                  
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-bold text-gray-900 mb-1">Resource permissions</p>
                    <p className="text-[11px] text-gray-600 leading-relaxed">Published learning material only. Draft and private mentor documents are not available.</p>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2 sm:mt-4">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Download PDF
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Report course / month chooser */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">Report course / month chooser</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900 break-words">Monthly Reports / Choose a course report</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Choose a monthly report</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">Rankings belong to a single course and month, never the entire platform.</p>
                  
                  <div className="flex flex-col gap-4 mb-6">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Assigned course</span>
                      <div className="flex justify-between items-center cursor-pointer gap-2">
                        <span className="text-[13px] text-gray-600 truncate">Machine Learning Foundation Model Strategy</span>
                        <ChevronDown size={14} className="text-gray-400 shrink-0" />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-gray-900 mb-1">Month</span>
                        <div className="flex justify-between items-center cursor-pointer">
                          <span className="text-[13px] text-gray-600">October</span>
                          <ChevronDown size={14} className="text-gray-400" />
                        </div>
                      </div>
                      <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-gray-900 mb-1">Year</span>
                        <div className="flex justify-between items-center cursor-pointer">
                          <span className="text-[13px] text-gray-600">2026</span>
                          <ChevronDown size={14} className="text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-gray-900 bg-[#FF5A26]/10 px-2 py-1 rounded">Published · Prof. Angela Voight</span>
                  </div>
                  
                  <p className="text-[10px] text-gray-500">November example: Not published yet. No score or PDF is available until mentor publication.</p>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2 sm:mt-4">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    View published report
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Attendance correction request */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">Attendance correction request</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900">Attendance / 08 October / Absent</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Request an attendance correction</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">Your mentor reviews the evidence. Students cannot edit the attendance record.</p>
                  
                  <div className="flex flex-col gap-4">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Course / session</span>
                      <span className="text-[13px] text-gray-600">ML Foundation · 08 Oct · Fine tuning</span>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Requested status</span>
                      <div className="flex justify-between items-center cursor-pointer">
                        <span className="text-[13px] text-gray-600">Present</span>
                        <ChevronDown size={14} className="text-gray-400" />
                      </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Reason</span>
                      <p className="text-[13px] text-gray-600 pt-1 pb-4">I joined via the backup classroom link.</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-gray-900 truncate">session-proof-sample.png</p>
                        <p className="text-[11px] text-gray-500">420 KB · Attach / Remove</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Send request
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 6. LMS help ticket with attachment */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3.5 sm:p-6 shadow-sm flex flex-col items-center min-w-0">
            <div className="w-full flex justify-between items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-2">
                <div className="text-orange-500 font-bold text-lg leading-none">GEONIXA</div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Sample data</span>
              </div>
            </div>
            <p className="w-full text-[11px] font-bold text-gray-900 mb-2">LMS help ticket with attachment</p>
            
            <div className="w-full bg-gray-100 rounded-xl p-3 sm:p-6 flex flex-col items-center justify-center min-h-[340px] sm:min-h-[400px]">
              <div className="w-full self-start mb-2">
                <p className="text-[11px] font-bold text-gray-900">Help / Technical support / New ticket</p>
              </div>
              
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden">
                <div className="p-4 sm:p-6">
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Report an LMS problem</h2>
                    <button className="text-gray-400 hover:text-gray-600 bg-gray-50 p-1.5 rounded-lg shrink-0"><X size={16} /></button>
                  </div>
                  <p className="text-sm text-gray-600 mb-6">For academic questions, choose mentor help instead of technical support.</p>
                  
                  <div className="flex flex-col gap-4">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Course</span>
                      <div className="flex justify-between items-center cursor-pointer gap-2">
                        <span className="text-[13px] text-gray-600 truncate">Machine Learning Foundation Model Strategy</span>
                        <ChevronDown size={14} className="text-gray-400 shrink-0" />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-gray-900 mb-1">Category</span>
                        <div className="flex justify-between items-center cursor-pointer">
                          <span className="text-[13px] text-gray-600">Video playback</span>
                          <ChevronDown size={14} className="text-gray-400" />
                        </div>
                      </div>
                      <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                        <span className="text-[10px] font-bold text-gray-900 mb-1">Help route</span>
                        <div className="flex justify-between items-center cursor-pointer">
                          <span className="text-[13px] text-gray-600">Technical support</span>
                          <ChevronDown size={14} className="text-gray-400" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                      <span className="text-[10px] font-bold text-gray-900 mb-1">Issue summary</span>
                      <p className="text-[13px] text-gray-600 pt-1 pb-4">LoRA video freezes at 06:12 in Chrome.</p>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-gray-900 truncate">playback-error-sample.png</p>
                        <p className="text-[11px] text-gray-500">420 KB · Attachment · Remove ×</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 sm:p-6 pt-0 flex flex-wrap justify-end gap-2.5 sm:gap-3 mt-2">
                  <button className="px-4 sm:px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Cancel
                  </button>
                  <button className="px-4 sm:px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Create support ticket
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
