"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminCourseFolders } from "@/lib/api";
import { Plus } from "lucide-react";

interface FileItem {
  name: string;
  type: string;
  owner: string;
  access: string;
  destination?: string;
  moveToMonth?: string;
  selected?: boolean;
}

export default function AdminCourseFoldersPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Selected file state
  const [selectedFile, setSelectedFile] = useState<FileItem>({
    name: "Advanced patterns",
    type: "Video · 18:24",
    owner: "Admin import · 14 Oct",
    access: "Draft",
    destination: "TypeScript 5 Bootcamp / 2026 / October",
    moveToMonth: "2026 / November"
  });

  useEffect(() => {
    let isMounted = true;
    getAdminCourseFolders()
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

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Course folders & monthly content"
          subtitle="Organize the curriculum by course, year and month with explicit permissions."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={() => alert("Create month folder dialog opened")}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create month folder</span>
            </button>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {loading && (
            <div className="p-3 bg-slate-50 border border-slate-200 text-slate-500 text-xs rounded-xl font-medium animate-pulse">
              Loading course folders structure...
            </div>
          )}
          {/* Breadcrumb & Filters */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#64748B] overflow-x-auto w-full md:w-auto">
              <Link href="/admin/courses" className="hover:underline">Courses</Link>
              <span>/</span>
              <span className="font-bold text-[#0F172A]">Ultimate TypeScript 5 Bootcamp</span>
              <span>/</span>
              <span>2026</span>
              <span>/</span>
              <span className="font-bold text-[#FF5500]">October</span>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] outline-none">
                <option>Ultimate TypeScript 5 Bootcamp</option>
                <option>Machine Learning Foundation</option>
              </select>
              <select className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] outline-none">
                <option>October</option>
                <option>September</option>
                <option>August</option>
              </select>
              <select className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] outline-none">
                <option>2026</option>
                <option>2025</option>
              </select>
            </div>
          </div>

          {/* Main 2-Col Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Course Hierarchy */}
            <div className="space-y-4">
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Course hierarchy</h3>

                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <p className="text-xs font-bold text-[#0F172A]">TypeScript 5 Bootcamp</p>
                  <p className="text-[11px] text-[#64748B]">Assigned: Verified Course Mentor</p>
                </div>

                <div className="space-y-1.5 pl-2 border-l-2 border-slate-200 text-xs">
                  <p className="text-[11px] font-bold text-[#94A3B8] uppercase">· 2026</p>
                  <div className="p-2.5 bg-[#FFF4ED] border border-[#FFCCB3] rounded-xl font-bold text-[#FF5500] flex items-center justify-between">
                    <span>October</span>
                    <span className="text-[10px] text-[#C2410C]">8 materials · Selected</span>
                  </div>
                  <div className="p-2.5 hover:bg-[#F8FAFC] rounded-xl text-[#475569] flex items-center justify-between cursor-pointer">
                    <span>September</span>
                    <span className="text-[10px] text-[#94A3B8]">12 materials</span>
                  </div>
                  <div className="p-2.5 hover:bg-[#F8FAFC] rounded-xl text-[#475569] flex items-center justify-between cursor-pointer">
                    <span>August</span>
                    <span className="text-[10px] text-[#94A3B8]">9 materials</span>
                  </div>

                  <p className="text-[11px] font-bold text-[#94A3B8] uppercase pt-2">· 2025 · Archived year</p>
                  <p className="text-[11px] text-[#64748B] pl-2">Responsive UI Architectures with CSS</p>
                  <p className="text-[11px] text-[#64748B] pl-2">Rust Programming for Web Devs</p>
                </div>

                <button
                  type="button"
                  onClick={() => alert("Add year/month folder form opened")}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl transition-colors"
                >
                  + Add year / month folder
                </button>
              </div>
            </div>

            {/* Right 2 Cols: Content, Selected File & Activity */}
            <div className="lg:col-span-2 space-y-6">
              {/* October 2026 Content Table */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Curriculum Module Materials</h3>
                    <p className="text-xs text-[#64748B]">Active materials and monthly course folder organization</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => alert("Move selected files opened")}
                      className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Move selected
                    </button>
                    <button
                      onClick={() => alert("Archive selected files")}
                      className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Archive selected
                    </button>
                    <button
                      onClick={() => alert("Upload file")}
                      className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
                    >
                      Upload file
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Type / Size</th>
                        <th className="pb-3">Owner / Date</th>
                        <th className="pb-3 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {[
                        { name: "Generics workbook", type: "Notes · PDF 2.4 MB", owner: "Sarah · 14 Oct", access: "Published" },
                        { name: "Advanced patterns", type: "Video · 18:24", owner: "Admin import · 14 Oct", access: "Draft", selected: true },
                        { name: "Type constraints exercise", type: "Assignment · 1.2 MB", owner: "Sarah · 10 Oct", access: "Published" },
                        { name: "API client brief", type: "Project · PDF 1.1 MB", owner: "Sarah · 08 Oct", access: "Published" },
                        { name: "Assessment instructions", type: "Exam · PDF 620 KB", owner: "Sarah · 12 Oct", access: "Published" },
                      ].map((f) => (
                        <tr
                          key={f.name}
                          onClick={() => setSelectedFile(f)}
                          className={`cursor-pointer transition-colors ${
                            f.name === selectedFile.name ? "bg-[#FFF4ED]" : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <td className="py-3.5 font-bold text-[#0F172A]">{f.name}</td>
                          <td className="py-3.5 text-[#475569]">{f.type}</td>
                          <td className="py-3.5 text-[#64748B]">{f.owner}</td>
                          <td className="py-3.5 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              f.access === "Published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                            }`}>
                              {f.access}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Selected File Details */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Selected file · {selectedFile.name}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Current destination</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">TypeScript 5 Bootcamp / 2026 / October</p>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Move to month</p>
                    <select className="w-full mt-0.5 bg-transparent font-bold text-[#0F172A] outline-none">
                      <option>2026 / November</option>
                      <option>2026 / December</option>
                    </select>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Video source</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">Google Drive · Authorized course folder</p>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Assigned mentor</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">Verified Course Mentor</p>
                  </div>
                </div>

                <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
                  <p className="font-bold text-[#C2410C] mb-1">Permission detail</p>
                  <p className="text-[11px] leading-relaxed">
                    Admin can organize all course folders. Assigned course mentors can manage materials within their course folders. Students access published resources while their course assignment is active.
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => alert("Previewing video...")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl"
                  >
                    Preview video
                  </button>
                  <button
                    onClick={() => alert("File moved to selected month folder")}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Move file
                  </button>
                  <button
                    onClick={() => alert("File archived")}
                    className="px-4 py-2 bg-white border border-[#E2E8F0] text-slate-500 hover:text-slate-800 text-xs font-medium rounded-xl"
                  >
                    Archive file
                  </button>
                </div>
              </div>

              {/* Folder Activity Log */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Folder activity</h3>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-2">Event</th>
                        <th className="pb-2">Actor</th>
                        <th className="pb-2 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {[
                        { event: "Curriculum folder initialized", actor: "Super Administrator", time: "01 Oct, 09:00" },
                        { event: "Lecture notes published", actor: "Assigned Mentor", time: "14 Oct, 09:20" },
                        { event: "Video imported to Drive", actor: "Super Administrator", time: "14 Oct, 10:05" }
                      ].map((a) => (
                        <tr key={a.event}>
                          <td className="py-2.5 font-bold text-[#0F172A]">{a.event}</td>
                          <td className="py-2.5 text-[#475569]">{a.actor}</td>
                          <td className="py-2.5 text-right text-[#64748B]">{a.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
