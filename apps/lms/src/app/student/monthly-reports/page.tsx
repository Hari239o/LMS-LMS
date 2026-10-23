"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, ChevronDown, Bell, Info } from "lucide-react";
import Image from "next/image";

export default function StudentMonthlyReport() {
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
                STUDENT WORKSPACE / Monthly Reports
              </span>
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Your course monthly report
              </h1>
              <p className="text-xs lg:text-sm text-gray-500 mt-1">
                A mentor-published view of your learning, one course at a time.
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center gap-2">
              Download report PDF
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

          <div className="flex items-center gap-3">
            <span className="bg-gray-100 px-2 py-1 rounded-md text-[11px] font-bold text-gray-700">Published</span>
            <span className="text-sm text-gray-500">October 2026 · Monthly checkpoint · Updated 14 Oct 2026, 09:42 AM</span>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Your course position</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">#3 / 148</p>
              <p className="text-xs text-gray-400">This course only · Sample data</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Performance score</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">78 / 100</p>
              <p className="text-xs text-gray-400">Weighted mentor rubric</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Course progress</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">72%</p>
              <p className="text-xs text-gray-400">18 of 25 modules completed</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-bold text-gray-400 mb-3">Learning streak</p>
              <p className="text-3xl font-extrabold text-gray-900 mb-2">23 days</p>
              <p className="text-xs text-gray-400">148 learning hours · 5 certificates</p>
            </div>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Left Content */}
            <div className="flex-1 flex flex-col gap-6">
              
              {/* Performance breakdown */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Performance breakdown</h2>
                <p className="text-sm text-gray-500 mb-6">October checkpoint · Sample data, not a global leaderboard</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 font-bold border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4 rounded-tl-lg">Criterion</th>
                        <th className="py-3 px-4">Your result</th>
                        <th className="py-3 px-4">Weight</th>
                        <th className="py-3 px-4 rounded-tr-lg">Weighted points</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 bg-[#FF5A26]/5">
                        <td className="py-4 px-4 font-bold text-gray-900">Attendance</td>
                        <td className="py-4 px-4 text-gray-600">87% · 13 / 15</td>
                        <td className="py-4 px-4 text-gray-600">15%</td>
                        <td className="py-4 px-4 text-gray-600">13.1</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">Exams</td>
                        <td className="py-4 px-4 text-gray-600">82 / 100</td>
                        <td className="py-4 px-4 text-gray-600">30%</td>
                        <td className="py-4 px-4 text-gray-600">24.6</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">Assignments</td>
                        <td className="py-4 px-4 text-gray-600">74 / 100</td>
                        <td className="py-4 px-4 text-gray-600">30%</td>
                        <td className="py-4 px-4 text-gray-600">22.2</td>
                      </tr>
                      <tr>
                        <td className="py-4 px-4 font-bold text-gray-900">Projects</td>
                        <td className="py-4 px-4 text-gray-600">73 / 100</td>
                        <td className="py-4 px-4 text-gray-600">25%</td>
                        <td className="py-4 px-4 text-gray-600">18.3</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div className="flex justify-between items-center mt-4 text-xs text-gray-400">
                  <span>Showing 4 sample records</span>
                  <div className="flex gap-2">
                    <button className="hover:text-gray-600">← Previous</button>
                    <span>Page 1</span>
                    <button className="hover:text-gray-600">Next →</button>
                  </div>
                </div>

                <div className="mt-6 bg-gray-50 rounded-xl p-4 border border-gray-100 flex gap-3">
                  <div className="shrink-0 mt-0.5">
                    <Info size={16} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 mb-1">How ranking works</p>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      Weighted score rounded to a whole number. Ties use project score, then attendance. Rankings are calculated only for this course and period.
                    </p>
                  </div>
                </div>
              </div>

              {/* Top performers in this course */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-2">Top performers in this course</h2>
                <p className="text-sm text-gray-500 mb-6">Machine Learning Foundation Model Strategy · October 2026</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs text-gray-500 font-bold border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4 rounded-tl-lg">Course rank</th>
                        <th className="py-3 px-4">Learner</th>
                        <th className="py-3 px-4">Score</th>
                        <th className="py-3 px-4 rounded-tr-lg">Attendance</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-50 bg-[#FF5A26]/5">
                        <td className="py-4 px-4 font-bold text-gray-900">#1</td>
                        <td className="py-4 px-4 text-gray-600">Linus W.</td>
                        <td className="py-4 px-4 text-gray-600">96 / 100</td>
                        <td className="py-4 px-4 text-gray-600">100%</td>
                      </tr>
                      <tr className="border-b border-gray-50">
                        <td className="py-4 px-4 font-bold text-gray-900">#2</td>
                        <td className="py-4 px-4 text-gray-600">Maria R.</td>
                        <td className="py-4 px-4 text-gray-600">91 / 100</td>
                        <td className="py-4 px-4 text-gray-600">93%</td>
                      </tr>
                      <tr>
                        <td className="py-4 px-4 font-bold text-gray-900">#3 · You</td>
                        <td className="py-4 px-4 text-gray-600">Alex Carter</td>
                        <td className="py-4 px-4 text-gray-600">78 / 100</td>
                        <td className="py-4 px-4 text-gray-600">87%</td>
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

              {/* Unpub banner */}
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100 flex flex-col">
                <p className="text-sm font-bold text-gray-900 mb-1">November 2026 · Not published yet</p>
                <p className="text-sm text-gray-500">
                  Your mentor has not published this month&apos;s report. There is no ranking or downloadable report until publication. Choose a published month to continue.
                </p>
              </div>

              <div className="mt-8 mb-4">
                <p className="text-[11px] text-gray-400 uppercase tracking-wider">
                  GEONIXA learning workspace · Assigned-course access only · Existing identities and totals retained
                </p>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full xl:w-[320px] flex flex-col gap-6 shrink-0">
              
              {/* Published by your mentor */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-5">Published by your mentor</h3>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                    <Image src="/images/sarah_jenkins.jpg" alt="Prof" width={48} height={48} className="object-cover" />
                  </div>
                  <span className="font-bold text-gray-900">Prof. Angela Voight</span>
                </div>
                <p className="text-[13px] text-gray-500 leading-relaxed mb-5">
                  Published 14 October 2026 · 09:30 AM Updated 14 October 2026 · 09:42 AM Version 1.1 · Revised checkpoint
                </p>
                <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors w-fit">
                  Message mentor
                </button>
              </div>

              {/* Mentor's note */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Mentor&apos;s note</h3>
                <p className="text-[13px] text-gray-600 leading-relaxed mb-4">
                  Alex has shown consistent effort in live sessions this month. Fine-tuning scores improved by 12 points versus September.
                </p>
                <p className="text-[13px] text-gray-600 leading-relaxed mb-6">
                  Revisit the LoRA weights exercise before the end-of-month exam. You are very close to top-performer rank for this course.
                </p>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[13px] font-bold text-gray-900">Progress to top performer · 82%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2 rounded-full">
                    <div className="bg-[#FF5A26] h-full rounded-full" style={{ width: '82%' }}></div>
                  </div>
                </div>
              </div>

              {/* Course context */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Course context</h3>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-xl mb-4 flex flex-col gap-1">
                  <span className="text-sm font-bold text-gray-900">12 enrolled courses</span>
                  <span className="text-[11px] text-gray-500">Your existing learner access</span>
                </div>
                <p className="text-[13px] text-gray-500 leading-relaxed mb-5">
                  UI/UX Advanced Typography & Hierarchies · 48% complete
                </p>
                <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors w-fit">
                  Switch course / month
                </button>
              </div>

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
