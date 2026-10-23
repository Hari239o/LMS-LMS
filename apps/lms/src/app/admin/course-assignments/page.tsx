"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminAllUsers, getCourses, assignCourseToStudent } from "@/lib/api";
import { BookOpen, Users } from "lucide-react";

interface StudentItem {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  cohort?: string;
}

interface CourseItem {
  id?: string;
  _id?: string;
  name?: string;
  title?: string;
  mentorFolders?: Array<{ id: string; name: string; mentorName?: string }>;
}

export default function AdminCourseAssignmentsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Selection state
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [selectedCourseName, setSelectedCourseName] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [uData, cData] = await Promise.all([
          getAdminAllUsers("STUDENT").catch(() => []),
          getCourses().catch(() => [])
        ]);
        const validStudents = Array.isArray(uData) ? uData : [];
        const validCourses = Array.isArray(cData) ? cData : [];
        setStudents(validStudents);
        setCourses(validCourses);

        if (validStudents.length > 0) setSelectedStudentId(validStudents[0].id);
        if (validCourses.length > 0) {
          setSelectedCourseName(validCourses[0].name || validCourses[0].title || "");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseName) {
      alert("Please select both a student and a course.");
      return;
    }
    try {
      setSubmitting(true);
      await assignCourseToStudent(selectedStudentId, selectedCourseName);
      alert(`Successfully assigned ${selectedCourseName}!`);
    } catch {
      alert("Failed to assign course.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Student Course Assignments"
          subtitle="Grant course-scoped access to individual learners or selected cohorts."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <Link
              href="/admin/users"
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Manage in Users Directory</span>
            </Link>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Breadcrumb */}
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <Link href="/admin" className="hover:underline">ADMIN WORKSPACE</Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Course Assignments</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Assignment Form Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Assign Course to Registered Student</h3>
                <p className="text-xs text-[#64748B]">Select a verified student from MongoDB and assign a live course.</p>

                {loading ? (
                  <div className="py-12 text-center text-xs text-slate-400">Loading student directory and courses...</div>
                ) : students.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-[#F8FAFC] rounded-xl border border-dashed border-[#E2E8F0]">
                    <Users className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold text-[#0F172A]">No Registered Students Found</p>
                    <p className="text-xs text-[#64748B]">When students sign up, you can allocate courses to them here or via the Users section.</p>
                  </div>
                ) : (
                  <form onSubmit={handleAssign} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Select Student</label>
                      <select
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] outline-none"
                      >
                        {students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.email}) — Cohort {s.cohort || "2026-A"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Course to Assign</label>
                      <select
                        value={selectedCourseName}
                        onChange={(e) => setSelectedCourseName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] outline-none"
                      >
                        {courses.map((c: CourseItem) => {
                          const title = c.name || c.title || "Course";
                          const folders = c.mentorFolders || [];
                          if (folders.length > 0) {
                            return (
                              <optgroup key={c.id || c._id || title} label={title}>
                                <option value={title}>
                                  {title} (Full Course Access)
                                </option>
                                {folders.map((f) => (
                                  <option key={f.id} value={`${title} - ${f.name}`}>
                                    ↳ ${title}: ${f.name} (Mentor: ${f.mentorName || "Assigned"})
                                  </option>
                                ))}
                              </optgroup>
                            );
                          }
                          return (
                            <option key={c.id || c._id || title} value={title}>
                              {title}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>{submitting ? "Assigning..." : "Confirm Course Assignment"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Information Card */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Batch & Cohort Organization</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                For organizing multiple students into course batches (e.g., assigning web development to 3 students in a cohort batch), use the comprehensive batch tools in the Users section.
              </p>
              <Link
                href="/admin/users"
                className="w-full py-2.5 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-[#FFCCB3]"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Go to Users & Batches Console &rarr;</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
