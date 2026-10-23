"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  getAdminAllUsers, 
  getAdminBatches,
  createAdminBatch,
  getAdminCoursesCatalog,
  getCourses,
  updateAdminUserStatus, 
  assignCourseToStudent 
} from "@/lib/api";
import { 
  Users, 
  Search, 
  Plus, 
  BookOpen, 
  Layers, 
  GraduationCap, 
  CheckCircle, 
  Clock, 
  X, 
  RefreshCw,
  ArrowRight,
  UserPlus,
  Folder
} from "lucide-react";

interface StudentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  cohort: string;
  batch?: string;
  learningHours?: number;
  enrolledCourses?: string[];
  createdAt?: number;
}

interface BatchMember {
  id: string;
  name: string;
  email: string;
  status: string;
  cohort: string;
}

interface BatchItem {
  id: string;
  name: string;
  courseName: string;
  courseId?: string;
  cohort?: string;
  studentEmails: string[];
  studentCount: number;
  members?: BatchMember[];
  status: string;
  createdAt: number;
}

interface CourseItem {
  id: string;
  _id?: string;
  name?: string;
  title?: string;
  code?: string;
  instructor?: string;
  category?: string;
  mentorFolders?: Array<{
    id: string;
    name: string;
    mentorName?: string;
    month?: string;
    classes?: any[];
  }>;
}

function AdminUsersContent() {
  const [viewMode, setViewMode] = useState<"individual" | "batches">("individual");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Live Data from MongoDB Atlas
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);

  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [batchFilter, setBatchFilter] = useState("ALL");

  // Assign Course Modal state
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [targetStudent, setTargetStudent] = useState<StudentUser | null>(null);
  const [selectedCourseName, setSelectedCourseName] = useState("");
  const [selectedBatchOption, setSelectedBatchOption] = useState<"subfolder" | "existing" | "new" | "none">("subfolder");
  const [chosenSubfolder, setChosenSubfolder] = useState("");
  const [chosenExistingBatch, setChosenExistingBatch] = useState("");
  const [customBatchName, setCustomBatchName] = useState("");
  const [assigningLoading, setAssigningLoading] = useState(false);

  // Create Batch Modal state
  const [createBatchModalOpen, setCreateBatchModalOpen] = useState(false);
  const [newBatchName, setNewBatchName] = useState("");
  const [newBatchCourseName, setNewBatchCourseName] = useState("");
  const [newBatchCohort, setNewBatchCohort] = useState("2026-A");
  const [selectedStudentEmails, setSelectedStudentEmails] = useState<string[]>([]);
  const [createBatchLoading, setCreateBatchLoading] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const [uData, bData, cData] = await Promise.all([
        getAdminAllUsers("STUDENT"),
        getAdminBatches().catch(() => []),
        getAdminCoursesCatalog().catch(() => getCourses().catch(() => []))
      ]);

      const validStudents = Array.isArray(uData) ? uData : [];
      const validBatches = Array.isArray(bData) ? bData : [];
      const validCourses = Array.isArray(cData) ? cData : [];

      setStudents(validStudents);
      setBatches(validBatches);
      setCourses(validCourses);

      if (validCourses.length > 0 && !selectedCourseName) {
        setSelectedCourseName(validCourses[0].name || validCourses[0].title || "web development");
      }
    } catch (err) {
      console.error("Error loading user data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        s.name.toLowerCase().includes(q) || 
        s.email.toLowerCase().includes(q) || 
        (s.batch && s.batch.toLowerCase().includes(q)) ||
        (s.enrolledCourses && s.enrolledCourses.some((c) => c.toLowerCase().includes(q)));

      const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
      const matchesBatch = batchFilter === "ALL" || 
        (batchFilter === "UNASSIGNED" ? !s.batch : s.batch === batchFilter);

      return matchesSearch && matchesStatus && matchesBatch;
    });
  }, [students, searchQuery, statusFilter, batchFilter]);

  // Unique Batch names for filter
  const existingBatchNames = useMemo(() => {
    const set = new Set<string>();
    batches.forEach((b) => {
      if (b.name) set.add(b.name);
    });
    students.forEach((s) => {
      if (s.batch) set.add(s.batch);
    });
    return Array.from(set);
  }, [batches, students]);

  // Open Assign Course Modal for a specific student
  const openAssignModal = (student: StudentUser) => {
    setTargetStudent(student);
    const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
    setSelectedCourseName(defaultCourse);
    const matched = courses.find((c) => (c.name || c.title) === defaultCourse || c.id === defaultCourse || c._id === defaultCourse);
    if (matched?.mentorFolders && matched.mentorFolders.length > 0) {
      setSelectedBatchOption("subfolder");
      setChosenSubfolder(matched.mentorFolders[0].name);
    } else if (student.batch) {
      setSelectedBatchOption("existing");
      setChosenExistingBatch(student.batch);
    } else {
      setSelectedBatchOption("new");
      setCustomBatchName(`${defaultCourse} - Batch Alpha`);
    }
    setAssignModalOpen(true);
  };

  // Submit Course Assignment
  const handleAssignCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudent || !selectedCourseName) return;

    let finalBatch = "";
    if (selectedBatchOption === "subfolder") {
      finalBatch = chosenSubfolder;
    } else if (selectedBatchOption === "existing") {
      finalBatch = chosenExistingBatch;
    } else if (selectedBatchOption === "new") {
      finalBatch = customBatchName.trim();
    }

    try {
      setAssigningLoading(true);
      await assignCourseToStudent(
        targetStudent.id, 
        selectedCourseName, 
        finalBatch || undefined, 
        targetStudent.email
      );

      showToast(`Assigned "${selectedCourseName}" to ${targetStudent.name}${finalBatch ? ` (${finalBatch})` : ""}!`);
      setAssignModalOpen(false);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to assign course. Please try again.");
    } finally {
      setAssigningLoading(false);
    }
  };

  // Submit Create New Batch
  const handleCreateBatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchName.trim() || !newBatchCourseName.trim()) {
      alert("Please provide both Batch Name and Live Course.");
      return;
    }

    try {
      setCreateBatchLoading(true);
      await createAdminBatch({
        name: newBatchName.trim(),
        courseName: newBatchCourseName.trim(),
        cohort: newBatchCohort,
        studentEmails: selectedStudentEmails,
      });

      showToast(`Batch "${newBatchName.trim()}" created with ${selectedStudentEmails.length} students!`);
      setCreateBatchModalOpen(false);
      setNewBatchName("");
      setSelectedStudentEmails([]);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to create batch. Please try again.");
    } finally {
      setCreateBatchLoading(false);
    }
  };

  const handleToggleStudentStatus = async (studentId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Active" ? "Suspended" : "Active";
    try {
      await updateAdminUserStatus(studentId, nextStatus);
      showToast(`Student status updated to ${nextStatus}`);
      await loadData();
    } catch {
      alert("Failed to update student status");
    }
  };

  // Metrics (Live database calculations)
  const totalStudentsCount = students.length;
  const totalBatchesCount = batches.length;
  const liveCoursesCount = courses.length;
  const unassignedCount = students.filter((s) => !s.enrolledCourses || s.enrolledCourses.length === 0).length;

  return (
    <div className="flex h-screen w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sidebar */}
      <div className="w-[260px] shrink-0 h-full hidden lg:block">
        <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      </div>
      {mobileOpen && (
        <div className="lg:hidden">
          <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden relative">
        <AdminHeader
          title="Student & Batch Management"
          subtitle="Signed-up students, live course allocations, cohorts, and batch assignments synced with MongoDB."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
                  setNewBatchCourseName(defaultCourse);
                  setNewBatchName(`${defaultCourse} - Batch Beta`);
                  setCreateBatchModalOpen(true);
                }}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm hover:shadow active:scale-95 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Create Batch</span>
              </button>
            </div>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto overflow-x-hidden">
          {/* Top 4 Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Enrolled Students</p>
                <span className="p-2 bg-orange-50 text-[#FF5500] rounded-xl"><GraduationCap className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">{totalStudentsCount}</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Live registered learners</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Active Batches</p>
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl"><Layers className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">{totalBatchesCount}</p>
              <p className="text-[11px] text-indigo-600 font-semibold mt-1">Cohort & course groups</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Live Catalog Courses</p>
                <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><BookOpen className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">{liveCoursesCount}</p>
              <p className="text-[11px] text-blue-600 font-semibold mt-1">Available for assignment</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Pending Assignment</p>
                <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Clock className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">{unassignedCount}</p>
              <p className="text-[11px] text-amber-600 font-semibold mt-1">Ready for course allocation</p>
            </div>
          </div>

          {/* Unified Controls & Sub-Navigation Bar */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* View Switcher Segmented Control */}
            <div className="flex items-center p-1 bg-[#F1F5F9] rounded-xl w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setViewMode("individual")}
                className={`flex-1 lg:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  viewMode === "individual"
                    ? "bg-white text-[#FF5500] shadow-sm"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Individual Students ({students.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("batches")}
                className={`flex-1 lg:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  viewMode === "batches"
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Course Batches & Cohorts ({batches.length})</span>
              </button>
            </div>

            {/* Right Tools: Search & Dropdowns */}
            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
              <div className="relative flex-1 sm:w-64 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Search student, course, batch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-7 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {viewMode === "individual" && (
                <>
                  <select
                    value={batchFilter}
                    onChange={(e) => setBatchFilter(e.target.value)}
                    className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#475569] outline-none"
                  >
                    <option value="ALL">All Batches</option>
                    <option value="UNASSIGNED">Unassigned Batch</option>
                    {existingBatchNames.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#475569] outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </>
              )}

              <button
                type="button"
                onClick={() => loadData(true)}
                title="Refresh student data"
                className="p-2 border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 rounded-xl text-slate-600 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#FF5500]" : ""}`} />
              </button>
            </div>
          </div>

          {/* VIEW 1: INDIVIDUAL STUDENTS DIRECTORY */}
          {viewMode === "individual" && (
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Enrolled Student Directory</h3>
                  <p className="text-xs text-[#64748B]">Active students who have registered. Assign live courses and organize them into learning batches.</p>
                </div>
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl self-start sm:self-auto">
                  Showing {filteredStudents.length} Students
                </span>
              </div>

              {loading ? (
                <div className="py-16 text-center text-xs text-slate-400">Loading student directory from MongoDB Atlas...</div>
              ) : students.length === 0 ? (
                <div className="py-16 text-center space-y-3 bg-[#F8FAFC] rounded-2xl border border-dashed border-[#E2E8F0]">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF5500] flex items-center justify-center mx-auto">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-[#0F172A]">No Registered Students Yet</h4>
                    <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">
                      Learners who sign up through the registration portal will appear here automatically in real-time. You can then assign them live catalog courses and organize them into learning batches.
                    </p>
                  </div>
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                  <p>No students found matching your filters.</p>
                  <button
                    onClick={() => { setSearchQuery(""); setStatusFilter("ALL"); setBatchFilter("ALL"); }}
                    className="text-[#FF5500] font-bold hover:underline"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                        <th className="pb-3">Student</th>
                        <th className="pb-3">Cohort</th>
                        <th className="pb-3">Assigned Batch</th>
                        <th className="pb-3">Enrolled Live Courses</th>
                        <th className="pb-3">Learning</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Assign Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {filteredStudents.map((s) => (
                        <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                                {s.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-[#0F172A]">{s.name}</p>
                                <p className="text-[11px] text-[#64748B]">{s.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 text-[#475569] font-medium">
                            {s.cohort || "2026-A"}
                          </td>

                          <td className="py-3.5">
                            {s.batch ? (
                              <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-[10px] rounded-lg inline-flex items-center gap-1">
                                <Layers className="w-3 h-3 text-indigo-500" />
                                {s.batch}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-semibold rounded">
                                Unassigned
                              </span>
                            )}
                          </td>

                          <td className="py-3.5">
                            <div className="flex flex-wrap gap-1.5 max-w-xs">
                              {s.enrolledCourses && s.enrolledCourses.length > 0 ? (
                                s.enrolledCourses.map((cName) => (
                                  <span key={cName} className="px-2 py-0.5 bg-orange-50 border border-orange-100 text-[#FF5500] font-semibold text-[10px] rounded-md">
                                    {cName}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[11px] text-amber-600 italic font-medium">
                                  No courses assigned yet
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 text-[#475569] font-medium">
                            {s.learningHours || 0} hrs
                          </td>

                          <td className="py-3.5">
                            <button
                              onClick={() => handleToggleStudentStatus(s.id, s.status || "Active")}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                                s.status === "Active" 
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" 
                                  : "bg-red-100 text-red-700 hover:bg-red-200"
                              }`}
                              title="Click to toggle status"
                            >
                              {s.status || "Active"}
                            </button>
                          </td>

                          <td className="py-3.5 text-right">
                            <button
                              onClick={() => openAssignModal(s)}
                              className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Assign Course</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: COURSE BATCHES & COHORTS */}
          {viewMode === "batches" && (
            <div className="space-y-6">
              {/* Batches Header */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Course Batches & Learning Cohorts</h3>
                  <p className="text-xs text-[#64748B]">Group students who take the same course into collaborative learning cohorts.</p>
                </div>
                <button
                  onClick={() => {
                    const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
                    setNewBatchCourseName(defaultCourse);
                    setNewBatchName(`${defaultCourse} - Batch Beta`);
                    setCreateBatchModalOpen(true);
                  }}
                  className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Create New Batch</span>
                </button>
              </div>

              {/* Batch Cards Grid */}
              {batches.length === 0 ? (
                <div className="p-16 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-[#0F172A]">No Course Batches Created Yet</h4>
                    <p className="text-xs text-[#64748B] mt-1 max-w-md mx-auto">
                      Organize your students into collaborative learning cohorts and batches. Click below to configure your first batch.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
                      setNewBatchCourseName(defaultCourse);
                      setNewBatchName(`${defaultCourse} - Batch 1`);
                      setCreateBatchModalOpen(true);
                    }}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Create First Batch</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {batches.map((b) => (
                  <div key={b.id || b.name} className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-indigo-200 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                              <Layers className="w-4 h-4" />
                            </span>
                            <h4 className="text-sm font-extrabold text-[#0F172A]">{b.name}</h4>
                          </div>
                          <p className="text-xs font-bold text-[#FF5500] mt-1.5 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{b.courseName}</span>
                          </p>
                        </div>

                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] rounded-xl border border-indigo-100">
                          {b.studentCount} {b.studentCount === 1 ? "Student" : "Students"}
                        </span>
                      </div>

                      {/* Enrolled Students inside this batch */}
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <p className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                          Enrolled Students in this Batch:
                        </p>
                        <div className="space-y-2">
                          {b.members && b.members.length > 0 ? (
                            b.members.map((m) => (
                              <div key={m.email} className="flex items-center justify-between p-2 bg-[#F8FAFC] rounded-xl border border-slate-100 text-xs">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center">
                                    {m.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="font-bold text-[#0F172A]">{m.name}</p>
                                    <p className="text-[10px] text-[#64748B]">{m.email}</p>
                                  </div>
                                </div>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  {m.cohort || "2026-A"}
                                </span>
                              </div>
                            ))
                          ) : (
                            b.studentEmails.map((email) => (
                              <div key={email} className="flex items-center justify-between p-2 bg-[#F8FAFC] rounded-xl border border-slate-100 text-xs">
                                <span className="font-semibold text-[#0F172A]">{email}</span>
                                <span className="text-[10px] text-slate-400">Enrolled</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-medium text-slate-400">
                        Cohort: {b.cohort || "2026-A"}
                      </span>
                      <button
                        onClick={() => {
                          setNewBatchCourseName(b.courseName);
                          setNewBatchName(b.name);
                          setCreateBatchModalOpen(true);
                        }}
                        className="text-xs font-bold text-[#FF5500] hover:text-[#E64D00] flex items-center gap-1"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Add Students</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ASSIGN LIVE COURSE & BATCH MODAL */}
      {assignModalOpen && targetStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 bg-orange-50 text-[#FF5500] font-bold text-[10px] rounded-lg uppercase tracking-wider">
                  Live Course Assignment
                </span>
                <h3 className="text-base font-extrabold text-[#0F172A] mt-1">
                  Assign Course to {targetStudent.name}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Select a live course from MongoDB catalog and associate with a batch.
                </p>
              </div>
              <button
                onClick={() => setAssignModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Info Pill */}
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-[#0F172A]">{targetStudent.name}</p>
                <p className="text-[11px] text-[#64748B]">{targetStudent.email} · Cohort {targetStudent.cohort}</p>
              </div>
              {targetStudent.batch ? (
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 font-bold text-[10px] rounded-lg">
                  Batch: {targetStudent.batch}
                </span>
              ) : (
                <span className="px-2 py-1 bg-slate-100 text-slate-500 font-semibold text-[10px] rounded-lg">
                  No batch assigned
                </span>
              )}
            </div>

            <form onSubmit={handleAssignCourseSubmit} className="space-y-4">
              {/* Select Live Course */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Live Course from Platform Catalog <span className="text-[#FF5500]">*</span>
                </label>
                <select
                  value={selectedCourseName}
                  onChange={(e) => {
                    const cVal = e.target.value;
                    setSelectedCourseName(cVal);
                    const matched = courses.find((c) => (c.name || c.title) === cVal || c.id === cVal || c._id === cVal);
                    if (matched?.mentorFolders && matched.mentorFolders.length > 0) {
                      setSelectedBatchOption("subfolder");
                      setChosenSubfolder(matched.mentorFolders[0].name);
                    } else if (selectedBatchOption === "new") {
                      setCustomBatchName(`${cVal} - Batch Alpha`);
                    }
                  }}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                >
                  {courses.map((c) => {
                    const cName = c.name || c.title || "Course";
                    const fCount = c.mentorFolders?.length || 0;
                    return (
                      <option key={c.id || c._id || cName} value={cName}>
                        {cName} {c.code ? `(${c.code})` : ""} {fCount > 0 ? `• [${fCount} Subfolder Batches]` : ""}
                      </option>
                    );
                  })}
                </select>
                <p className="text-[10px] text-[#94A3B8] mt-1">
                  Loading courses from active MongoDB catalog ({courses.length} courses).
                </p>
              </div>

              {/* Batch Assignment Options */}
              {(() => {
                const matchedCourse = courses.find((c) => (c.name || c.title) === selectedCourseName || c.id === selectedCourseName || c._id === selectedCourseName);
                const subfolders = matchedCourse?.mentorFolders || [];
                const hasSubfolders = subfolders.length > 0;

                return (
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                      Batch &amp; Cohort Association
                    </label>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      {hasSubfolders && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBatchOption("subfolder");
                            if (!chosenSubfolder && subfolders.length > 0) {
                              setChosenSubfolder(subfolders[0].name);
                            }
                          }}
                          className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                            selectedBatchOption === "subfolder"
                              ? "border-[#FF5500] bg-[#FFF4ED] text-[#FF5500] shadow-2xs"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:bg-slate-100"
                          }`}
                        >
                          📂 Subfolder Batch ({subfolders.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedBatchOption("existing")}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                          selectedBatchOption === "existing"
                            ? "border-[#FF5500] bg-[#FFF4ED] text-[#FF5500] shadow-2xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:bg-slate-100"
                        }`}
                      >
                        Existing Batch
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBatchOption("new");
                          if (!customBatchName) {
                            setCustomBatchName(`${selectedCourseName} - Batch Beta`);
                          }
                        }}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                          selectedBatchOption === "new"
                            ? "border-[#FF5500] bg-[#FFF4ED] text-[#FF5500] shadow-2xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:bg-slate-100"
                        }`}
                      >
                        + New Batch
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedBatchOption("none")}
                        className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                          selectedBatchOption === "none"
                            ? "border-[#FF5500] bg-[#FFF4ED] text-[#FF5500] shadow-2xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:bg-slate-100"
                        }`}
                      >
                        All Tracks (No Batch)
                      </button>
                    </div>

                    {selectedBatchOption === "subfolder" && hasSubfolders && (
                      <div className="space-y-1.5">
                        <select
                          value={chosenSubfolder}
                          onChange={(e) => setChosenSubfolder(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#FFCCB3] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-bold text-[#0F172A] outline-none"
                          required
                        >
                          <option value="">Select a Month/Mentor Subfolder Course...</option>
                          {subfolders.map((f) => (
                            <option key={f.id} value={f.name}>
                              📂 {f.name} ({f.month || "Current"} · Mentor: {f.mentorName || "Faculty"} · {f.classes?.length || 0} Classes)
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-slate-500 italic">
                          The student will only have access to classes in this specific month/mentor subfolder card.
                        </p>
                      </div>
                    )}

                    {selectedBatchOption === "existing" && (
                      <select
                        value={chosenExistingBatch}
                        onChange={(e) => setChosenExistingBatch(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      >
                        <option value="">Select an existing batch...</option>
                        {batches.map((b) => (
                          <option key={b.name} value={b.name}>
                            {b.name} ({b.studentCount} students · {b.courseName})
                          </option>
                        ))}
                      </select>
                    )}

                    {selectedBatchOption === "new" && (
                      <input
                        type="text"
                        placeholder="e.g. Web Development - Batch 2"
                        value={customBatchName}
                        onChange={(e) => setCustomBatchName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                      />
                    )}
                  </div>
                );
              })()}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#64748B] hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigningLoading}
                  className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {assigningLoading ? (
                    <span>Assigning...</span>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Confirm & Assign Course</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEW BATCH MODAL */}
      {createBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 font-bold text-[10px] rounded-lg uppercase tracking-wider">
                  Cohort & Batch Creation
                </span>
                <h3 className="text-base font-extrabold text-[#0F172A] mt-1">
                  Create New Course Batch
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Select a live course and add multiple signed-up students together to form a batch.
                </p>
              </div>
              <button
                onClick={() => setCreateBatchModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBatchSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Live Course <span className="text-[#FF5500]">*</span>
                </label>
                <select
                  value={newBatchCourseName}
                  onChange={(e) => {
                    setNewBatchCourseName(e.target.value);
                    if (!newBatchName || newBatchName.includes("Batch")) {
                      setNewBatchName(`${e.target.value} - Batch Beta`);
                    }
                  }}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                >
                  {courses.map((c) => {
                    const cName = c.name || c.title || "Course";
                    return (
                      <option key={c.id || c._id || cName} value={cName}>
                        {cName}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Batch Name <span className="text-[#FF5500]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Web Development - Batch 1"
                  value={newBatchName}
                  onChange={(e) => setNewBatchName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs font-semibold text-[#0F172A] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Select Students to Enroll into this Batch:
                </label>
                <div className="max-h-48 overflow-y-auto border border-[#E2E8F0] rounded-xl p-2.5 space-y-1.5 bg-[#F8FAFC]">
                  {students.map((s) => {
                    const isChecked = selectedStudentEmails.includes(s.email);
                    return (
                      <label key={s.email} className="flex items-center gap-2.5 p-2 bg-white rounded-lg border border-slate-100 hover:border-slate-300 cursor-pointer transition-colors text-xs">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStudentEmails((prev) => [...prev, s.email]);
                            } else {
                              setSelectedStudentEmails((prev) => prev.filter((em) => em !== s.email));
                            }
                          }}
                          className="accent-[#FF5500] w-4 h-4 rounded"
                        />
                        <div className="flex-1">
                          <p className="font-bold text-[#0F172A]">{s.name}</p>
                          <p className="text-[10px] text-[#64748B]">{s.email} {s.batch ? `· Currently in: ${s.batch}` : ""}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                <p className="text-[11px] font-semibold text-[#FF5500] mt-1.5">
                  {selectedStudentEmails.length} students selected for this batch
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateBatchModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#64748B] hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createBatchLoading}
                  className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {createBatchLoading ? (
                    <span>Creating Batch...</span>
                  ) : (
                    <>
                      <Layers className="w-4 h-4" />
                      <span>Create Batch & Enroll</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center font-['Outfit'] text-slate-500 text-sm">Loading student operations...</div>}>
      <AdminUsersContent />
    </Suspense>
  );
}
