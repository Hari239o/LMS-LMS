"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { createAdminCourse } from "@/lib/api";
import { Save } from "lucide-react";

export default function AdminCourseCreatePage() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Software Development");
  const [level, setLevel] = useState("Intermediate");
  const [courseCode, setCourseCode] = useState("");
  const [language, setLanguage] = useState("English");
  const [description, setDescription] = useState("");
  const [mentor, setMentor] = useState("");
  const [duration, setDuration] = useState("");
  const [learningOutcomes, setLearningOutcomes] = useState("");
  const [price, setPrice] = useState("");

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      await createAdminCourse({
        name: title,
        category,
        level,
        courseCode,
        description,
        assignedMentorName: mentor.split(" · ")[0],
        duration,
        learningOutcomes,
        price: parseFloat(price) || 129,
        status: "Draft",
        visibility: "Hidden"
      });
      alert("Course draft saved successfully!");
      router.push("/admin/courses");
    } catch {
      alert("Failed to save course draft");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setLoading(true);
    try {
      await createAdminCourse({
        name: title,
        category,
        level,
        courseCode,
        description,
        assignedMentorName: mentor.split(" · ")[0],
        duration,
        learningOutcomes,
        price: parseFloat(price) || 129,
        status: "Published",
        visibility: "Public"
      });
      alert("Course published successfully!");
      router.push("/admin/courses");
    } catch {
      alert("Failed to publish course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Create a course"
          subtitle="Define curriculum, mentor scope, learner access and monthly content structure."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={handleSaveDraft}
              disabled={loading}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{loading ? "Saving..." : "Save course draft"}</span>
            </button>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Breadcrumb */}
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <Link href="/admin" className="hover:underline">ADMIN WORKSPACE</Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Create Course</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Form sections */}
            <div className="lg:col-span-2 space-y-6">
              {/* Section 1: Course Details */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Course details</h3>
                <p className="text-xs text-[#64748B]">New course · Admin-owned creation</p>

                {/* Preset Chips */}
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1.5">Quick Main Course Presets:</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { name: "JAVA MASTERCLASS", cat: "Software Development", code: "JAVA-2026" },
                      { name: "PYTHON & AI/ML", cat: "Data Science & AI", code: "PY-2026" },
                      { name: "WEB DEVELOPMENT", cat: "Software Development", code: "WEB-2026" },
                      { name: "CLOUD & DEVOPS", cat: "Software Development", code: "CLOUD-2026" },
                      { name: "DATA SCIENCE", cat: "Data Science & AI", code: "DS-2026" }
                    ].map(p => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          setTitle(p.name);
                          setCategory(p.cat);
                          setCourseCode(p.code);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-[#FFF4ED] hover:text-[#FF5500] hover:border-[#FFCCB3] border border-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        + {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Course title</label>
                    <input
                      type="text"
                      placeholder="e.g. JAVA MASTERCLASS or PYTHON & AI/ML"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      >
                        <option value="Software Development">Software Development</option>
                        <option value="Design & UX">Design & UX</option>
                        <option value="Data Science & AI">Data Science & AI</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Level</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Course code</label>
                      <input
                        type="text"
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Language</label>
                      <input
                        type="text"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Course description</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Assigned mentor</label>
                      <input
                        type="text"
                        value={mentor}
                        onChange={(e) => setMentor(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Course duration</label>
                      <input
                        type="text"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Learning outcomes</label>
                    <textarea
                      rows={2}
                      value={learningOutcomes}
                      onChange={(e) => setLearningOutcomes(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Curriculum & year / month folders */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Curriculum & year / month folders</h3>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Year</label>
                    <select className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                      <option>2026</option>
                      <option>2027</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Starting month</label>
                    <select className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                      <option>November</option>
                      <option>December</option>
                      <option>January</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-2">Month folder</th>
                        <th className="pb-2">Curriculum module</th>
                        <th className="pb-2">Resources / assessment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      <tr>
                        <td className="py-3 font-bold text-[#FF5500]">2026 / November</td>
                        <td className="py-3 font-semibold text-[#0F172A]">Type-safe foundations</td>
                        <td className="py-3 text-[#64748B]">4 lessons · Notes · Assignment</td>
                      </tr>
                      <tr>
                        <td className="py-3 font-bold text-[#0F172A]">2026 / December</td>
                        <td className="py-3 font-semibold text-[#0F172A]">API architecture</td>
                        <td className="py-3 text-[#64748B]">5 lessons · Lab · Exam</td>
                      </tr>
                      <tr>
                        <td className="py-3 font-bold text-[#0F172A]">2027 / January</td>
                        <td className="py-3 font-semibold text-[#0F172A]">Reliability & capstone</td>
                        <td className="py-3 text-[#64748B]">3 lessons · Final project</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => alert("Added module slot")}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                  >
                    Add curriculum module
                  </button>
                  <button
                    type="button"
                    onClick={() => alert("Created month folder slot")}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                  >
                    Create month folder
                  </button>
                </div>

                {/* Google Drive video source selector */}
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2 text-xs">
                  <p className="font-bold text-[#0F172A]">Google Drive video source</p>
                  <p className="text-[11px] text-[#64748B]">Admin-authorized library / TypeScript / api-design-intro.mp4</p>
                  <div className="p-2.5 bg-white border border-[#E2E8F0] rounded-lg text-[11px] text-[#475569]">
                    <span className="font-bold text-[#0F172A]">api-design-intro.mp4</span> · Selected (Drive asset · Ready for upload)
                  </div>
                  <Link
                    href="/admin/drive-library"
                    className="inline-block pt-1 text-xs font-bold text-[#FF5500] hover:underline"
                  >
                    Browse authorized Drive Library &rarr;
                  </Link>
                </div>
              </div>

              {/* Section 3: Student access & pricing */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Student access & pricing</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Enrollment model</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">Admin-assigned learners / cohorts</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <label className="block text-[11px] text-[#64748B] font-bold mb-1">Course Price (₹)</label>
                    <input
                      type="number"
                      placeholder="3999"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs font-bold text-[#0F172A] outline-none"
                    />
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Access begins</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">01 Nov 2026</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Access ends</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">31 Jan 2027</p>
                  </div>
                </div>

                <div className="p-3.5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-xl text-xs text-[#9A3412]">
                  <p className="font-bold text-[#C2410C] mb-1">Permissions stay course-scoped</p>
                  <p className="text-[11px] leading-relaxed">
                    Publishing creates the course, not student enrollment. Assign students separately. Mentors upload and manage resources only after admin assigns their course scope.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Preview & Checklist */}
            <div className="space-y-6">
              {/* Course preview card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Course preview</h3>
                  <span className="px-2 py-0.5 bg-[#FFF4ED] text-[#C2410C] font-bold text-[10px] rounded">
                    Draft preview
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-[#0F172A]">{title}</h4>
                  <p className="text-xs text-[#64748B] mt-1">{description.slice(0, 80)}...</p>
                  <p className="text-[11px] font-semibold text-[#475569] mt-2">
                    {mentor} · {duration} · {language}
                  </p>
                </div>

                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs space-y-1">
                  <p className="font-bold text-[#0F172A]">3 monthly folders</p>
                  <p className="text-[11px] text-[#64748B]">Nov 2026 &rarr; Jan 2027</p>
                  <p className="font-bold text-[#0F172A] pt-1">12 planned lessons</p>
                  <p className="text-[11px] text-[#64748B]">Notes, exams and project resources</p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-2xl font-extrabold text-[#0F172A]">₹{price || 0}</p>
                  <p className="text-[11px] text-[#64748B]">Controlled by admin assignment.</p>
                </div>

                <button
                  type="button"
                  onClick={() => alert("Student preview modal opened")}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl transition-colors"
                >
                  Open full student preview
                </button>
              </div>

              {/* Publishing checklist */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Publishing checklist</h3>
                <div className="space-y-1.5 text-xs text-[#475569]">
                  <p className="text-emerald-700 font-medium">✓ Details & category complete</p>
                  <p className="text-emerald-700 font-medium">✓ Verified mentor selected</p>
                  <p className="text-emerald-700 font-medium">✓ Curriculum structured</p>
                  <p className="text-emerald-700 font-medium">✓ Year/month folders defined</p>
                  <p className="text-emerald-700 font-medium">✓ Access & pricing reviewed</p>
                  <p className="text-[#94A3B8]">○ Drive video import pending</p>
                  <p className="text-[#94A3B8]">○ Final admin confirmation</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <button
                    onClick={handleSaveDraft}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl transition-colors"
                  >
                    Save draft
                  </button>
                  <button
                    onClick={handlePublish}
                    className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Review & publish
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
