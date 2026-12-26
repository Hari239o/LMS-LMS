"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminAllUsers, getCourses, assignCourseToStudent, assignCourseToMentor } from "@/lib/api";
import { BookOpen, Users, GraduationCap, CheckCircle2 } from "lucide-react";

interface UserItem {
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
  const [activeTab, setActiveTab] = useState<"STUDENT" | "MENTOR">("MENTOR");
  const [students, setStudents] = useState<UserItem[]>([]);
  const [mentors, setMentors] = useState<UserItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Selection state
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [selectedMentorId, setSelectedMentorId] = useState<string>("");
  const [selectedCourseName, setSelectedCourseName] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [uStudents, uMentors, cData, onboardingMentors] = await Promise.all([
          getAdminAllUsers("STUDENT").catch(() => []),
          getAdminAllUsers("MENTOR").catch(() => []),
          getCourses().catch(() => []),
          fetch("/api/admin/mentors/onboarding").then((r) => (r.ok ? r.json() : [])).catch(() => []),
        ]);

        const validStudents: UserItem[] = Array.isArray(uStudents) ? uStudents : [];
        const validCourses: CourseItem[] = Array.isArray(cData) ? cData : [];

        // Build unique mentors list
        const mentorMap = new Map<string, UserItem>();
        if (Array.isArray(uMentors)) {
          uMentors.forEach((m: UserItem) => {
            if (m.id || m.email) mentorMap.set(m.id || m.email || "", m);
          });
        }
        if (Array.isArray(onboardingMentors)) {
          onboardingMentors.forEach((m: { id?: string; _id?: string; name?: string; displayName?: string; email?: string; contactEmail?: string }) => {
            const id = m.id || m._id || m.email || "";
            if (!mentorMap.has(id)) {
              mentorMap.set(id, {
                id,
                name: m.displayName || m.name || "Mentor",
                email: m.contactEmail || m.email || "",
                role: "MENTOR",
              });
            }
          });
        }

        const validMentors = Array.from(mentorMap.values());

        setStudents(validStudents);
        setMentors(validMentors);
        setCourses(validCourses);

        if (validStudents.length > 0) setSelectedStudentId(validStudents[0].id);
        if (validMentors.length > 0) setSelectedMentorId(validMentors[0].id);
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
    setSuccessMsg(null);

    if (activeTab === "STUDENT") {
      if (!selectedStudentId || !selectedCourseName) {
        alert("Please select both a student and a course.");
        return;
      }
      try {
        setSubmitting(true);
        await assignCourseToStudent(selectedStudentId, selectedCourseName);
        const stuObj = students.find((s) => s.id === selectedStudentId);
        setSuccessMsg(`Successfully assigned "${selectedCourseName}" to student ${stuObj?.name || selectedStudentId}!`);
      } catch {
        alert("Failed to assign course to student.");
      } finally {
        setSubmitting(false);
      }
    } else {
      if (!selectedMentorId || !selectedCourseName) {
        alert("Please select both a mentor and a course.");
        return;
      }
      try {
        setSubmitting(true);
        const mentorObj = mentors.find((m) => m.id === selectedMentorId);
        await assignCourseToMentor(selectedMentorId, selectedCourseName, mentorObj?.email);
        setSuccessMsg(`Successfully allocated "${selectedCourseName}" to mentor ${mentorObj?.name || selectedMentorId}! That mentor now has exclusive individual portal access.`);
      } catch {
        alert("Failed to assign course to mentor.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Course Assignments & Allocations"
          subtitle="Grant isolated course access to verified mentors or enrolled students."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <Link
              href="/admin/courses"
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Manage Course Tracks</span>
            </Link>
          }
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Breadcrumb */}
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <Link href="/admin" className="hover:underline">ADMIN WORKSPACE</Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Course Assignments</span>
          </div>

          {/* Tab Selector */}
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => { setActiveTab("MENTOR"); setSuccessMsg(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === "MENTOR"
                  ? "bg-[#FF5500] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Assign Course to Mentor</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("STUDENT"); setSuccessMsg(null); }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === "STUDENT"
                  ? "bg-[#FF5500] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-slate-900 border border-slate-200"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Assign Course to Student</span>
            </button>
          </div>

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Assignment Form Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {activeTab === "MENTOR" ? "Assign Course or Sub-Course to Mentor" : "Assign Course to Registered Student"}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {activeTab === "MENTOR"
                    ? "When a course is assigned to a mentor, that mentor will have exclusive access to it in their individual mentor portal."
                    : "Select a registered learner to grant immediate access to the course track."}
                </p>

                {loading ? (
                  <div className="py-12 text-center text-xs text-slate-400">Loading directory and courses...</div>
                ) : activeTab === "MENTOR" && mentors.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-[#F8FAFC] rounded-xl border border-dashed border-[#E2E8F0]">
                    <GraduationCap className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold text-[#0F172A]">No Verified Mentors Found</p>
                    <p className="text-xs text-[#64748B]">Onboard or approve mentors in the Mentor Onboarding console first.</p>
                  </div>
                ) : activeTab === "STUDENT" && students.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-[#F8FAFC] rounded-xl border border-dashed border-[#E2E8F0]">
                    <Users className="w-8 h-8 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold text-[#0F172A]">No Registered Students Found</p>
                    <p className="text-xs text-[#64748B]">When students sign up, you can allocate courses to them here.</p>
                  </div>
                ) : (
                  <form onSubmit={handleAssign} className="space-y-4 text-xs">
                    {activeTab === "MENTOR" ? (
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Select Mentor</label>
                        <select
                          value={selectedMentorId}
                          onChange={(e) => setSelectedMentorId(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] outline-none"
                        >
                          {mentors.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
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
                    )}

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Course or Track to Allocate</label>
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
                                  {title} (Main Track)
                                </option>
                                {folders.map((f) => (
                                  <option key={f.id} value={`${title} - ${f.name}`}>
                                    ↳ {title}: {f.name} (Current Mentor: {f.mentorName || "Unassigned"})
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
                      className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>{submitting ? "Assigning..." : activeTab === "MENTOR" ? "Allocate Course to Mentor" : "Confirm Student Assignment"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right Information Card */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Course Isolation</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Every mentor receives an individual portal where only courses allocated to them by administrators are displayed.
              </p>
              <ul className="text-xs text-[#475569] space-y-2 list-disc list-inside">
                <li><strong className="text-[#0F172A]">Strict Privacy:</strong> Mentors cannot see or access other mentors&apos; courses.</li>
                <li><strong className="text-[#0F172A]">Real-Time Sync:</strong> The moment you allocate a course or sub-course here, it immediately activates the mentor&apos;s overview, attendance register, materials, and student rosters.</li>
                <li><strong className="text-[#0F172A]">Sub-Course Granularity:</strong> You can assign a specific sub-course (e.g. JAVA: BOBBY) to one mentor while assigning another sub-course to a different mentor.</li>
              </ul>
              <Link
                href="/admin/courses"
                className="w-full py-2.5 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors border border-[#FFCCB3]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Go to Courses Catalog &rarr;</span>
              </Link>
            </div>
          </div>
        </main>
        </div>
      </div>
    </div>
  );
}
