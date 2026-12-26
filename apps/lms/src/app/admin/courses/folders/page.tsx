"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminCoursesCatalog } from "@/lib/api";
import { Plus, Folder, FileText, ArrowLeft, BookOpen, Layers } from "lucide-react";

interface FileItem {
  name: string;
  type: string;
  owner: string;
  access: string;
  destination?: string;
  moveToMonth?: string;
  selected?: boolean;
}

interface CourseOption {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
  mentorFolders?: Array<{ id: string; name: string; classes?: any[] }>;
}

export default function AdminCourseFoldersPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    getAdminCoursesCatalog()
      .then((data) => {
        if (!isMounted) return;
        const validCourses = Array.isArray(data) ? data : [];
        setCourses(validCourses);
        if (validCourses.length > 0) {
          setSelectedCourseId(validCourses[0].id || validCourses[0]._id || "");
        }
      })
      .catch((err) => {
        console.error("Failed to load courses:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const activeCourse = courses.find((c) => (c.id || c._id) === selectedCourseId);
  const activeFolders = activeCourse?.mentorFolders || [];

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Course folders & monthly content"
          subtitle="Organize curriculum folders, monthly materials, and class assignments."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <Link
                href="/admin/courses"
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Courses</span>
              </Link>
              <button
                onClick={() => alert("Please use 'All Courses' to create or manage tracks and sub-course folders.")}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create month folder</span>
              </button>
            </div>
          }
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {loading && (
            <div className="p-3 bg-slate-50 border border-slate-200 text-slate-500 text-xs rounded-xl font-medium animate-pulse">
              Loading course folders structure...
            </div>
          )}

          {/* Breadcrumb & Filters */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#64748B] overflow-x-auto w-full md:w-auto">
              <Link href="/admin/courses" className="hover:underline text-[#FF5500] font-bold">Courses</Link>
              <span>/</span>
              <span className="font-bold text-[#0F172A]">{activeCourse?.title || activeCourse?.name || "All Courses"}</span>
              <span>/</span>
              <span>Folders</span>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={selectedCourseId}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setSelectedFile(null);
                }}
                className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] outline-none text-xs"
              >
                {courses.length === 0 ? (
                  <option value="">No courses available</option>
                ) : (
                  courses.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>
                      {c.title || c.name || "Untitled Course"}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Main 2-Col Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Course Hierarchy */}
            <div className="space-y-4">
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Course hierarchy</h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {activeFolders.length} Folders
                  </span>
                </div>

                {activeFolders.length === 0 ? (
                  <div className="py-10 px-4 text-center bg-[#F8FAFC] border border-dashed border-slate-200 rounded-xl space-y-2">
                    <Folder className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">No folders yet</p>
                    <p className="text-[11px] text-slate-400 max-w-[220px] mx-auto">
                      No sub-course folders or monthly archives found for this track.
                    </p>
                    <Link
                      href="/admin/courses"
                      className="inline-block mt-2 px-3 py-1.5 bg-[#FFF4ED] text-[#FF5500] hover:bg-[#FFE5D6] text-xs font-bold rounded-lg transition-colors"
                    >
                      Manage in All Courses
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeFolders.map((f) => (
                      <div
                        key={f.id}
                        className="p-3 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-xl transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-bold text-[#0F172A]">{f.name}</p>
                        <p className="text-[11px] text-[#64748B]">{(f.classes || []).length} Classes uploaded</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 2 Cols: Content, Selected File & Activity */}
            <div className="lg:col-span-2 space-y-6">
              {/* Materials Table */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Curriculum Module Materials</h3>
                    <p className="text-xs text-[#64748B]">Active materials and monthly course folder organization</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href="/admin/courses"
                      className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm inline-flex items-center gap-1.5"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Manage Lessons in All Courses</span>
                    </Link>
                  </div>
                </div>

                <div className="overflow-x-auto w-full text-xs">
                  <table className="w-full text-left min-w-[550px]">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Type / Size</th>
                        <th className="pb-3">Owner / Date</th>
                        <th className="pb-3 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-400">
                          <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                          <p className="font-bold text-slate-700 text-xs">No materials uploaded</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Use All Courses to view and upload classes, Google Drive streams, and lecture notes.
                          </p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Selected File Details */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  Selected file details
                </h3>

                {selectedFile ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">File name</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">{selectedFile.name}</p>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">Access</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">{selectedFile.access}</p>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 px-4 text-center bg-[#F8FAFC] border border-dashed border-slate-200 rounded-xl">
                    <p className="text-xs font-semibold text-slate-500">No file selected</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Select a material from above to view and modify details.</p>
                  </div>
                )}
              </div>

              {/* Folder Activity Log */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Folder activity</h3>

                <div className="overflow-x-auto w-full text-xs">
                  <table className="w-full text-left min-w-[450px]">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-2">Event</th>
                        <th className="pb-2">Actor</th>
                        <th className="pb-2 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-slate-400 text-xs">
                          No recent folder activity recorded.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </main>
        </div>
      </div>
    </div>
  );
}
