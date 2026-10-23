"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, Bell, ChevronDown, Paperclip, UploadCloud } from "lucide-react";

export default function StudentSupport() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
        {/* Top Header */}
        <header className="px-4 lg:px-8 py-4 lg:py-6 flex justify-between items-center bg-[#F9FAFB] sticky top-0 z-10 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-400 tracking-wider uppercase mb-1">
                STUDENT WORKSPACE / Help
              </span>
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Learning help & LMS support
              </h1>
              <p className="text-xs lg:text-sm text-gray-500 mt-1">
                Get academic guidance from your mentor or technical help from support.
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto">
          
          {/* Sample Data Banner */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-sm font-bold text-gray-900 mb-1">Sample data · Static workflow design</p>
            <p className="text-sm text-gray-500">New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-8 border-b border-gray-200">
            <button className="py-3 px-1 border-b-2 border-[#FF5A26] text-sm font-bold text-gray-900">
              My tickets
            </button>
            <button className="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700">
              Ask your mentor
            </button>
            <button className="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700">
              Technical support
            </button>
          </div>

          <div className="flex flex-col xl:flex-row gap-6 mt-2">
            
            {/* Left Content */}
            <div className="flex-1 flex flex-col gap-6">
              
              {/* Ticket History Table */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Ticket history</h2>
                <p className="text-xs text-gray-500 mb-6">Alex Carter · Sample data</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-[11px] text-gray-500 font-bold border-b border-gray-100 uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4 rounded-tl-lg">Ticket / subject</th>
                        <th className="py-3 px-4">Course</th>
                        <th className="py-3 px-4">Owner</th>
                        <th className="py-3 px-4 rounded-tr-lg">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 bg-[#FF5A26]/5">
                        <td className="py-4 px-4 font-bold text-gray-900">HELP-S014 · Video stops</td>
                        <td className="py-4 px-4 text-gray-600">ML Foundation</td>
                        <td className="py-4 px-4 text-gray-600">Technical support</td>
                        <td className="py-4 px-4 text-gray-900 font-medium">Escalated</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">HELP-S012 · Evaluation rubric</td>
                        <td className="py-4 px-4 text-gray-600">ML Foundation</td>
                        <td className="py-4 px-4 text-gray-600">Prof. Angela Voight</td>
                        <td className="py-4 px-4 text-gray-600">Answered</td>
                      </tr>
                      <tr>
                        <td className="py-4 px-4 font-bold text-gray-900">HELP-S009 · Missing notes</td>
                        <td className="py-4 px-4 text-gray-600">UI/UX Typography</td>
                        <td className="py-4 px-4 text-gray-600">Technical support</td>
                        <td className="py-4 px-4 text-gray-600">Resolved</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center mt-4 text-xs text-gray-400">
                  <span>Showing 3 sample records</span>
                  <div className="flex gap-2">
                    <button className="hover:text-gray-600">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-gray-600">Next →</button>
                  </div>
                </div>
              </div>

              {/* Video stops detail */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-extrabold text-gray-900 mb-2">Video stops at 06:12</h2>
                <p className="text-xs text-gray-500 mb-6">HELP-S014 · Technical issue · Raised 14 Oct, 09:10 AM</p>
                
                <div className="flex gap-2 mb-8">
                  <span className="bg-[#FF5A26]/10 text-[#FF5A26] text-[11px] font-bold px-2.5 py-1 rounded-md">Escalated to technical support</span>
                  <span className="bg-gray-100 text-gray-600 text-[11px] font-bold px-2.5 py-1 rounded-md">Normal priority</span>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Chat Box */}
                  <div className="border border-gray-200 rounded-xl p-4">
                    <p className="text-sm font-bold text-gray-900 mb-1">Alex Carter · 09:10 AM</p>
                    <p className="text-[13px] text-gray-600">The LoRA walkthrough freezes at 06:12. I tried reloading in Chrome.</p>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-4">
                    <p className="text-sm font-bold text-gray-900 mb-1">Prof. Angela Voight · 09:25 AM</p>
                    <p className="text-[13px] text-gray-600">Thanks, Alex. I can help with the lesson, but playback needs our LMS team. I&apos;ve escalated your ticket.</p>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-4">
                    <p className="text-sm font-bold text-gray-900 mb-1">GEONIXA technical support · 09:40 AM</p>
                    <p className="text-[13px] text-gray-600">We are checking the video source permissions. Please attach a screenshot and your browser version.</p>
                  </div>

                  {/* Input Box */}
                  <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                    <p className="text-xs font-bold text-gray-900 mb-2">Reply to support</p>
                    <p className="text-[13px] text-gray-600">Chrome 129 on macOS. Screenshot attached.</p>
                  </div>

                  {/* Attachment Box */}
                  <div className="border border-gray-200 rounded-xl p-4 flex items-center justify-between bg-white">
                    <div>
                      <p className="text-[13px] font-bold text-gray-900">playback-error-sample.png</p>
                      <p className="text-[11px] text-gray-500">Attachment · 420 KB · <span className="cursor-pointer hover:text-gray-700">Remove ×</span></p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-6">
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    <Paperclip size={16} /> Attach file
                  </button>
                  <button className="px-6 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Send reply
                  </button>
                </div>
              </div>

              <div className="mt-2 mb-4">
                <p className="text-[11px] text-gray-400">
                  GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
                </p>
              </div>
            </div>

            {/* Right Sidebar - Create Ticket */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0">
              
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Create a new ticket</h3>
                
                <div className="flex flex-col gap-4">
                  
                  {/* Assigned course */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-xs font-bold text-gray-900 mb-1">Assigned course</span>
                    <div className="flex justify-between items-center cursor-pointer">
                      <span className="text-[13px] text-gray-600">Machine Learning Foundation Model Strategy</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>

                  {/* Help route */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-xs font-bold text-gray-900 mb-1">Help route</span>
                    <div className="flex justify-between items-center cursor-pointer">
                      <span className="text-[13px] text-gray-600">Technical support · LMS problem</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>

                  {/* Category */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-xs font-bold text-gray-900 mb-1">Category</span>
                    <div className="flex justify-between items-center cursor-pointer">
                      <span className="text-[13px] text-gray-600">Video playback</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-xs font-bold text-gray-900 mb-1">Subject</span>
                    <input 
                      type="text"
                      className="w-full bg-transparent text-[13px] text-gray-900 focus:outline-none"
                      value="Video freezes during lesson"
                      readOnly
                    />
                  </div>

                  {/* Describe the problem */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col">
                    <span className="text-xs font-bold text-gray-900 mb-2">Describe the problem</span>
                    <textarea 
                      className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none resize-none h-16"
                      value="Include the lesson, steps tried and the error message."
                      readOnly
                    />
                  </div>

                  {/* Attach screenshot */}
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 bg-gray-50 flex flex-col items-center justify-center text-center">
                    <UploadCloud size={24} className="text-[#FF5A26] mb-3" />
                    <p className="text-sm font-bold text-gray-900 mb-1">Attach a screenshot</p>
                    <p className="text-[11px] text-gray-500 mb-4">PNG, JPG or PDF · Up to 10 MB</p>
                    <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                      Choose files
                    </button>
                  </div>

                  <button className="w-full mt-2 py-3 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Submit help ticket
                  </button>
                </div>
              </div>

              {/* Two clear help routes */}
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
                <h3 className="text-[13px] font-bold text-gray-900 mb-2">Two clear help routes</h3>
                <p className="text-[12px] text-gray-500 leading-relaxed">
                  Mentor academic help: lessons, exams, projects and feedback. Technical support: sign-in, uploads, permissions and playback. Technical problems can be escalated to admin/support.
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
