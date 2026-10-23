"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminAnalyticsOverview } from "@/lib/api";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  BookOpen, 
  Award, 
  Download, 
  Search, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  ExternalLink
} from "lucide-react";

export default function AdminAnalyticsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    try {
      const res = await getAdminAnalyticsOverview();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Platform Analytics"
          subtitle="Understand platform growth, learning outcomes and category performance."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={() => alert("Platform report exported")}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export report</span>
            </button>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Top 4 Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Global Students</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.totalActiveLearners !== undefined ? data.totalActiveLearners.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Platform learner base</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Certified Mentors</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.certifiedMentors !== undefined ? data.certifiedMentors.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Approved & Verified</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Total Courses</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.totalCourses !== undefined ? data.totalCourses.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">MongoDB Active Catalog</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Avg Completion</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.courseCompletionAvg || (loading ? "..." : "0%")}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Platform completion rate</p>
            </div>
          </div>

          {/* Monthly Learner Cohorts */}
          <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">Monthly Learner Cohorts</h3>
                <p className="text-xs text-[#64748B]">Registered vs. Active platform learner trends</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" /> Registered</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0F172A]" /> Active</span>
              </div>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                    <th className="pb-3">Month</th>
                    <th className="pb-3">Registered Learners</th>
                    <th className="pb-3">Active Learners</th>
                    <th className="pb-3">Active Rate</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8FAFC]">
                  {data?.cohorts && data.cohorts.length > 0 ? (
                    data.cohorts.map((c: any) => (
                      <tr key={c.month} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 font-bold text-[#0F172A]">{c.month}</td>
                        <td className="py-3.5">
                          <span className="font-extrabold text-[#0F172A]">{c.registered.toLocaleString()}</span>
                        </td>
                        <td className="py-3.5 font-semibold text-[#0F172A]">{c.active.toLocaleString()}</td>
                        <td className="py-3.5 font-bold text-[#FF5500]">{c.activeRate}</td>
                        <td className="py-3.5 text-right font-extrabold text-emerald-600">{c.growth || "Active"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                        No monthly learner cohorts recorded yet. As students enroll, metrics will populate automatically.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Growth Chart & Category Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <h3 className="text-sm font-extrabold text-[#0F172A] mb-1">Platform learner growth</h3>
              <p className="text-xs text-[#64748B] mb-4">Live analytics illustrating growth index</p>

              <div className="h-44 w-full flex flex-col justify-end">
                <svg viewBox="0 0 600 130" className="w-full h-32 overflow-visible">
                  <path
                    d="M 20 100 Q 80 90 140 105 T 260 70 T 380 45 T 500 55 T 580 20"
                    fill="none"
                    stroke="#FF5500"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 20 115 Q 80 110 140 120 T 260 90 T 380 75 T 500 70 T 580 40"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                </svg>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] font-semibold text-[#64748B]">
                  <span>Dec</span><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">Category Distribution</h3>
                <p className="text-xs text-[#64748B]">1,200 platform courses</p>
              </div>

              <div className="py-4 flex flex-col items-center justify-center">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#FF5500" strokeWidth="4" strokeDasharray="50 100" />
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#0F172A" strokeWidth="4" strokeDasharray="33 100" strokeDashoffset="-50" />
                    <circle cx="18" cy="18" r="14" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeDasharray="17 100" strokeDashoffset="-83" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-extrabold text-[#0F172A]">1,200</span>
                    <span className="text-[9px] font-medium text-[#64748B]">Courses</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#475569]">
                <div className="flex justify-between"><span>Development</span><span className="font-bold text-[#0F172A]">50%</span></div>
                <div className="flex justify-between"><span>Design</span><span className="font-bold text-[#0F172A]">33%</span></div>
                <div className="flex justify-between"><span>Data Science</span><span className="font-bold text-[#0F172A]">17%</span></div>
              </div>
            </div>
          </div>

          {/* Per-Course Monthly Attendance */}
          <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">Per-Course Monthly Attendance</h3>
                <p className="text-xs text-[#64748B]">October 2026: Live session attendance across top courses</p>
              </div>
              <button
                onClick={() => alert("Exported CSV")}
                className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                    <th className="pb-3">Course</th>
                    <th className="pb-3">Enrolled</th>
                    <th className="pb-3">Sessions</th>
                    <th className="pb-3">Attendance Rate</th>
                    <th className="pb-3">Avg Score</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8FAFC]">
                  {(data?.attendance || [
                    { course: "ML Foundation Model Strategy", enrolled: 1295, sessions: "15 / 15", rate: 92, avgScore: "78 / 100", status: "On Track" },
                    { course: "UI/UX Typography & Hierarchies", enrolled: 984, sessions: "12 / 12", rate: 95, avgScore: "82 / 100", status: "On Track" },
                    { course: "React Advanced Patterns", enrolled: 762, sessions: "10 / 12", rate: 74, avgScore: "69 / 100", status: "Underway" },
                    { course: "Data Science Bootcamp: Python", enrolled: 543, sessions: "6 / 10", rate: 68, avgScore: "65 / 100", status: "At Risk" },
                    { course: "Cloud Infrastructure Essentials", enrolled: 421, sessions: "8 / 8", rate: 92, avgScore: "76 / 100", status: "On Track" }
                  ]).map((a: any) => (
                    <tr key={a.course} className="hover:bg-[#F8FAFC]">
                      <td className="py-3.5 font-bold text-[#0F172A]">{a.course}</td>
                      <td className="py-3.5 font-semibold text-[#0F172A]">{a.enrolled}</td>
                      <td className="py-3.5 text-[#475569]">{a.sessions}</td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#0F172A] w-8">{a.rate}%</span>
                          <div className="w-20 bg-slate-100 rounded-full h-1.5">
                            <div className="bg-[#FF5500] h-full rounded-full" style={{ width: `${a.rate}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 font-extrabold text-[#0F172A]">{a.avgScore}</td>
                      <td className="py-3.5 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          a.status === "On Track" ? "bg-emerald-100 text-emerald-700" :
                          a.status === "Underway" ? "bg-blue-100 text-blue-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assessment Breakdown & Mentor Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Assessment Performance Breakdown</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <p className="font-bold text-[#0F172A]">Exams</p>
                  <p className="text-2xl font-extrabold text-[#0F172A] mt-1">148</p>
                  <p className="text-[11px] text-[#64748B]">134 submissions · 82% pass</p>
                </div>
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <p className="font-bold text-[#0F172A]">Assignments</p>
                  <p className="text-2xl font-extrabold text-[#0F172A] mt-1">392</p>
                  <p className="text-[11px] text-[#64748B]">341 submitted · 87% on-time</p>
                </div>
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <p className="font-bold text-[#0F172A]">Projects</p>
                  <p className="text-2xl font-extrabold text-[#0F172A] mt-1">87</p>
                  <p className="text-[11px] text-[#64748B]">64 submitted · 58 approved</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Report Status</h3>
              <p className="text-xs text-[#64748B]">Mentors published reports for October 2026</p>

              <div className="space-y-2 text-xs text-[#475569]">
                <p className="flex justify-between"><span>Published:</span> <span className="font-bold text-emerald-600">184</span></p>
                <p className="flex justify-between"><span>Draft:</span> <span className="font-bold text-amber-600">28</span></p>
                <p className="flex justify-between"><span>Pending:</span> <span className="font-bold text-slate-500">22</span></p>
              </div>

              <button
                onClick={() => alert("Viewing all 234 reports...")}
                className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                View All 234 Reports
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
