"use client";

import { useState, useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminExams } from "@/lib/api";
import { Search, Plus } from "lucide-react";

interface SelectedExamState {
  title: string;
  course: string;
  passMark: string;
  duration: string;
  attempts: string;
  from: string;
  to: string;
  shuffle: boolean;
  releaseImmediate: boolean;
  requireProctoring: boolean;
  status: string;
}

interface ExamItem {
  id?: string;
  title: string;
  date?: string;
  status: string;
  action?: string;
  active?: boolean;
}

export default function AdminExamsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected exam configuration
  const [selectedExam, setSelectedExam] = useState<SelectedExamState>({
    title: "LLM Evaluation Essentials",
    course: "Machine Learning Foundation Model Strategy",
    passMark: "70%",
    duration: "45 minutes",
    attempts: "2",
    from: "October 14, 2026 · 9:00 AM EST",
    to: "October 18, 2026 · 11:59 PM EST",
    shuffle: true,
    releaseImmediate: true,
    requireProctoring: false,
    status: "Active"
  });

  useEffect(() => {
    let isMounted = true;
    getAdminExams()
      .then((data) => {
        if (isMounted && Array.isArray(data)) setExams(data);
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSaveConfig = () => {
    alert("Exam configuration saved and recorded in audit log!");
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Exam Management"
          subtitle="Govern assessments, monitor schedules and configure a fair exam experience."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={() => alert("Create exam wizard opened")}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create exam</span>
            </button>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            {[
              { id: "all", label: "All exams" },
              { id: "scheduled", label: "Scheduled" },
              { id: "active", label: "Active" },
              { id: "results", label: "Results" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#FFF4ED] text-[#FF5500] border-b-2 border-[#FF5500]"
                    : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search exam title or course..."
                className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <select className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#475569]">
                <option>All categories</option>
                <option>Development</option>
                <option>Design</option>
              </select>
              <select className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#475569]">
                <option>All statuses</option>
                <option>Active</option>
                <option>Scheduled</option>
                <option>Draft</option>
              </select>
              <div className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#475569]">
                October 2026
              </div>
            </div>
          </div>

          {/* Main 2-Col Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Assessment Catalog & Configuration */}
            <div className="lg:col-span-2 space-y-6">
              {/* Assessment Catalog Table */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <h3 className="text-sm font-extrabold text-[#0F172A] mb-1">
                  Assessment catalog
                  {loading && <span className="text-[10px] text-slate-400 font-normal ml-2 animate-pulse">Syncing...</span>}
                </h3>
                <p className="text-xs text-[#64748B] mb-4">Course assessments, quizzes and certification exams</p>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-3">Exam</th>
                        <th className="pb-3">Date / Duration / Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {(exams.length > 0 ? exams : [
                        { title: "LLM Evaluation Essentials", date: "Oct 18 · 45 min", status: "Active", action: "Configure", active: true },
                        { title: "Typography & Hierarchy", date: "Oct 21 · 60 min", status: "Scheduled", action: "Configure" },
                        { title: "Model Strategy Final", date: "Oct 25 · 90 min", status: "Scheduled", action: "Configure" },
                        { title: "TypeScript Certification", date: "Oct 28 · 75 min", status: "Draft", action: "Configure" },
                        { title: "Design Foundations", date: "Oct 5 · 45 min", status: "Completed", action: "Results" },
                        { title: "Rust Ownership Assessment", date: "Oct 2 · 60 min", status: "Completed", action: "Results" },
                      ]).map((e) => (
                        <tr
                          key={e.title}
                          onClick={() => setSelectedExam({ ...selectedExam, title: e.title, status: e.status })}
                          className={`cursor-pointer transition-colors ${
                            selectedExam.title === e.title ? "bg-[#FFF4ED]" : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <td className="py-3.5 font-bold text-[#0F172A]">{e.title}</td>
                          <td className="py-3.5 text-[#475569]">
                            <span>{e.date}</span>
                            <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              e.status === "Active" ? "bg-emerald-100 text-emerald-700" :
                              e.status === "Scheduled" ? "bg-blue-100 text-blue-700" :
                              e.status === "Completed" ? "bg-slate-100 text-slate-700" :
                              "bg-amber-100 text-amber-700"
                            }`}>
                              {e.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right font-bold text-[#FF5500] hover:underline">
                            {e.action}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Selected Exam Configuration */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Selected exam configuration</h3>
                    <p className="text-xs text-[#64748B]">{selectedExam.title} · {selectedExam.course}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded">
                    ● {selectedExam.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Exam title</p>
                    <input
                      type="text"
                      value={selectedExam.title}
                      onChange={(e) => setSelectedExam({ ...selectedExam, title: e.target.value })}
                      className="w-full mt-0.5 bg-transparent font-bold text-[#0F172A] outline-none"
                    />
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Pass mark</p>
                    <input
                      type="text"
                      value={selectedExam.passMark}
                      onChange={(e) => setSelectedExam({ ...selectedExam, passMark: e.target.value })}
                      className="w-full mt-0.5 bg-transparent font-bold text-[#0F172A] outline-none"
                    />
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Duration</p>
                    <input
                      type="text"
                      value={selectedExam.duration}
                      onChange={(e) => setSelectedExam({ ...selectedExam, duration: e.target.value })}
                      className="w-full mt-0.5 bg-transparent font-bold text-[#0F172A] outline-none"
                    />
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Maximum attempts</p>
                    <input
                      type="text"
                      value={selectedExam.attempts}
                      onChange={(e) => setSelectedExam({ ...selectedExam, attempts: e.target.value })}
                      className="w-full mt-0.5 bg-transparent font-bold text-[#0F172A] outline-none"
                    />
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3 pt-2 text-xs">
                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Shuffle questions</p>
                      <p className="text-[11px] text-[#64748B]">Randomize question order for each learner.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedExam.shuffle}
                      onChange={(e) => setSelectedExam({ ...selectedExam, shuffle: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Release results after submission</p>
                      <p className="text-[11px] text-[#64748B]">Show scores and explanations immediately.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedExam.releaseImmediate}
                      onChange={(e) => setSelectedExam({ ...selectedExam, releaseImmediate: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Require proctoring</p>
                      <p className="text-[11px] text-[#64748B]">Verify identity and monitor the assessment session.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedExam.requireProctoring}
                      onChange={(e) => setSelectedExam({ ...selectedExam, requireProctoring: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleSaveConfig}
                    className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Save configuration
                  </button>
                  <button
                    onClick={() => alert("Previewing exam as student")}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl"
                  >
                    Preview exam
                  </button>
                  <button
                    onClick={() => alert("Exam paused")}
                    className="px-4 py-2.5 bg-white border border-[#E2E8F0] text-slate-500 hover:text-slate-800 text-xs font-medium rounded-xl"
                  >
                    Pause exam
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Mini Calendar & Question Bank */}
            <div className="space-y-6">
              {/* Mini Calendar Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">October 2026</h3>
                  <span className="text-xs text-[#64748B]">EST</span>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#64748B] pt-2">
                  <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#0F172A] pt-1">
                  <span className="text-slate-300">28</span><span className="text-slate-300">29</span><span className="text-slate-300">30</span>
                  <span>1</span><span>2</span><span>3</span><span>4</span>
                  <span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span>
                  <span>12</span><span>13</span>
                  <span className="bg-[#FF5500] text-white font-extrabold rounded-lg p-1">14</span>
                  <span className="bg-[#FFF4ED] text-[#C2410C] font-bold rounded-lg p-1">15</span>
                  <span className="bg-[#FFF4ED] text-[#C2410C] font-bold rounded-lg p-1">16</span>
                  <span className="bg-[#FFF4ED] text-[#C2410C] font-bold rounded-lg p-1">17</span>
                  <span className="bg-[#FFF4ED] text-[#C2410C] font-bold rounded-lg p-1">18</span>
                  <span>19</span><span>20</span><span>21</span><span>22</span><span>23</span><span>24</span><span>25</span>
                  <span>26</span><span>27</span><span>28</span><span>29</span><span>30</span><span>31</span><span className="text-slate-300">1</span>
                </div>

                <p className="text-[11px] text-[#64748B] pt-2 border-t border-slate-100 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF5500]" />
                  <span>Scheduled session · Times shown in EST</span>
                </p>
              </div>

              {/* Question Bank Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Question bank</h3>

                <div className="space-y-1.5 text-xs text-[#475569]">
                  <p className="flex justify-between"><span>Total questions:</span> <span className="font-bold text-[#0F172A]">30</span></p>
                  <p className="flex justify-between"><span>Multiple choice:</span> <span className="font-bold text-[#0F172A]">24</span></p>
                  <p className="flex justify-between"><span>Scenario questions:</span> <span className="font-bold text-[#0F172A]">6</span></p>
                  <p className="flex justify-between border-t border-slate-100 pt-1.5"><span>Total points:</span> <span className="font-extrabold text-[#0F172A]">100</span></p>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => alert("Manage questions opened")}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl"
                  >
                    Manage questions
                  </button>
                  <button
                    onClick={() => alert("Import question bank modal opened")}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl"
                  >
                    Import question bank
                  </button>
                </div>
              </div>

              {/* Safeguards note */}
              <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-xs space-y-1">
                <p className="font-bold text-[#0F172A]">Schedule safeguards</p>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Changing an active exam&apos;s timer or pass mark requires confirmation and is recorded in the audit log.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
