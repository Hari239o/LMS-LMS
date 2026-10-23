"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, ChevronDown, Bell } from "lucide-react";

export default function StudentAttendance() {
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
                STUDENT WORKSPACE / Attendance
              </span>
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Attendance history
              </h1>
              <p className="text-xs lg:text-sm text-gray-500 mt-1">
                View your mentor-maintained session record and request corrections.
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 px-5 rounded-lg transition-colors">
              Raise a correction
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1200px] mx-auto">
          
          {/* Sample Data Banner */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-sm font-bold text-gray-900 mb-1">Sample data · Static workflow design</p>
            <p className="text-sm text-gray-500">New records, IDs, dates and figures are illustrative. No access changes, payments or integrations are executed.</p>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-2">
            <div className="flex-1 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
              <span className="text-xs font-bold text-gray-400 mb-1">Course</span>
              <div className="flex justify-between items-center cursor-pointer">
                <span className="text-sm font-medium text-gray-900">Machine Learning Foundation Model Strategy</span>
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
            <div className="w-full md:w-48 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
              <span className="text-xs font-bold text-gray-400 mb-1">Month</span>
              <div className="flex justify-between items-center cursor-pointer">
                <span className="text-sm font-medium text-gray-900">October</span>
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
            <div className="w-full md:w-32 bg-white border border-gray-200 rounded-xl p-3 flex flex-col justify-center">
              <span className="text-xs font-bold text-gray-400 mb-1">Year</span>
              <div className="flex justify-between items-center cursor-pointer">
                <span className="text-sm font-medium text-gray-900">2026</span>
                <ChevronDown size={16} className="text-gray-400" />
              </div>
            </div>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Attendance rate</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">87%</p>
              <p className="text-xs text-gray-400">October checkpoint · Sample data</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Present</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">13</p>
              <p className="text-xs text-gray-400">Of 15 completed sessions</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Absent</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">1</p>
              <p className="text-xs text-gray-400">Correction request available</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Excused</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">1</p>
              <p className="text-xs text-gray-400">Approved by course mentor</p>
            </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Left Content */}
            <div className="flex-1 flex flex-col gap-6">
              
              {/* Calendar */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">October 2026 calendar</h2>
                <p className="text-sm text-gray-500 mb-6">P = Present · A = Absent · E = Excused · P ×2 = Two sessions · — = No session</p>
                
                <div className="grid grid-cols-7 gap-3 mb-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                    <div key={day} className="text-xs font-bold text-gray-400 text-center">{day}</div>
                  ))}
                </div>
                
                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-3">
                  {/* Row 1 (Empty 1-3, Days 1-4) */}
                  <div className="h-20 bg-gray-50 rounded-xl"></div>
                  <div className="h-20 bg-gray-50 rounded-xl"></div>
                  <div className="h-20 bg-gray-50 rounded-xl"></div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">1</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">2</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">3</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">4</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  
                  {/* Row 2 (Days 5-11) */}
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">5</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">6</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">7</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-gray-100 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">8</span>
                    <span className="text-xs font-medium text-gray-600">A</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">9</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-gray-100 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">10</span>
                    <span className="text-xs font-medium text-gray-600">E</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">11</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>

                  {/* Row 3 (Days 12-18) */}
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">12</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">13</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P</span>
                  </div>
                  <div className="h-20 bg-[#FF5A26]/10 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">14</span>
                    <span className="text-xs font-medium text-[#FF5A26]">P ×2</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">15</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">16</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">17</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">18</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>

                  {/* Row 4 (Days 19-25) */}
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">19</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">20</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">21</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">22</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">23</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">24</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">25</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>

                  {/* Row 5 (Days 26-31) */}
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">26</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">27</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">28</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">29</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">30</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl p-3 flex flex-col justify-between">
                    <span className="text-sm font-bold text-gray-900">31</span>
                    <span className="text-xs font-medium text-gray-400">—</span>
                  </div>
                  <div className="h-20 bg-gray-50 rounded-xl"></div>
                </div>
              </div>

              {/* Session history */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Session history</h2>
                <p className="text-sm text-gray-500 mb-6">Your record only · All times Eastern Time · Sample data</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 font-bold border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4 rounded-tl-lg">Date / session</th>
                        <th className="py-3 px-4">Recorded status</th>
                        <th className="py-3 px-4">Duration</th>
                        <th className="py-3 px-4 rounded-tr-lg">Mentor update</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 bg-[#FF5A26]/5">
                        <td className="py-4 px-4 font-bold text-gray-900">14 Oct · LoRA lab</td>
                        <td className="py-4 px-4 text-gray-600">Present</td>
                        <td className="py-4 px-4 text-gray-600">60 min</td>
                        <td className="py-4 px-4 text-gray-600">14 Oct, 09:42</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">13 Oct · Evaluation</td>
                        <td className="py-4 px-4 text-gray-600">Present</td>
                        <td className="py-4 px-4 text-gray-600">90 min</td>
                        <td className="py-4 px-4 text-gray-600">13 Oct, 16:10</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">10 Oct · Office hours</td>
                        <td className="py-4 px-4 text-gray-600">Excused</td>
                        <td className="py-4 px-4 text-gray-600">60 min</td>
                        <td className="py-4 px-4 text-gray-600">10 Oct, 15:30</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">08 Oct · Fine tuning</td>
                        <td className="py-4 px-4 text-gray-600">Absent</td>
                        <td className="py-4 px-4 text-gray-600">90 min</td>
                        <td className="py-4 px-4 text-gray-600">08 Oct, 17:20</td>
                      </tr>
                      <tr>
                        <td className="py-4 px-4 font-bold text-gray-900">07 Oct · Model strategy</td>
                        <td className="py-4 px-4 text-gray-600">Present</td>
                        <td className="py-4 px-4 text-gray-600">60 min</td>
                        <td className="py-4 px-4 text-gray-600">07 Oct, 16:00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center mt-4 text-xs text-gray-400">
                  <span>Showing 5 sample records</span>
                  <div className="flex gap-2">
                    <button className="hover:text-gray-600">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-gray-600">Next →</button>
                  </div>
                </div>
              </div>

              <div className="mt-2 mb-4">
                <p className="text-[11px] text-gray-400 uppercase tracking-wider">
                  GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
                </p>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full xl:w-[320px] flex flex-col gap-6 shrink-0">
              
              {/* Record ownership */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Record ownership</h3>
                <span className="bg-gray-100 text-gray-700 text-[11px] font-bold px-2 py-1 rounded-md mb-4 inline-block">Read-only for students</span>
                <p className="text-[13px] font-bold text-gray-900 leading-relaxed mb-4">
                  Prof. Angela Voight maintains this course&apos;s attendance.
                </p>
                <p className="text-[13px] text-gray-500 leading-relaxed mb-6">
                  Last updated 14 Oct 2026, 09:42 AM. Students cannot edit or mark attendance.
                </p>
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors">
                    Request a correction
                  </button>
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                    Ask for help
                  </button>
                </div>
              </div>

              {/* Correction requests */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Correction requests</h3>
                <span className="bg-[#FF5A26]/10 text-[#FF5A26] text-[11px] font-bold px-2 py-1 rounded-md mb-4 inline-block">Under mentor review</span>
                <p className="text-[13px] font-bold text-gray-900 mb-2">
                  08 October · Fine tuning
                </p>
                <p className="text-[13px] text-gray-600 leading-relaxed mb-4">
                  I attended via the backup classroom link. Please check the recording participant list.
                </p>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  Sample request · Submitted 09 Oct Expected response: 2 working days
                </p>
              </div>

              {/* Excused sessions */}
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-6">
                <h3 className="text-[13px] font-bold text-gray-900 mb-2">Excused sessions</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed">
                  An excused status is retained separately from present and absent. Ask your mentor about course attendance eligibility.
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
