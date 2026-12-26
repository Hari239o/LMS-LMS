"use client";

import { useState, useEffect, useMemo, useCallback, Suspense } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  getAdminAllUsers, 
  getAdminBatches,
  createAdminBatch,
  deleteAdminBatch,
  transferAdminBatchStudents,
  getAdminCoursesCatalog,
  getCourses,
  updateAdminUserStatus, 
  assignCourseToStudent,
  revokeCourseFromStudent
} from "@/lib/api";
import { 
  Users, 
  Search, 
  Plus, 
  BookOpen, 
  Layers, 
  CheckCircle, 
  X, 
  RefreshCw,
  ArrowRight,
  ArrowRightLeft,
  UserPlus,
  AlertCircle,
  GraduationCap,
  Calendar,
  Trash2,
  Check
} from "lucide-react";

interface StudentUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  status: string;
  cohort: string;
  batch?: string;
  batches?: string[];
  mainCourses?: string[];
  referenceCourses?: string[];
  referenceCourse?: string;
  learningHours?: number;
  enrolledCourses?: string[];
  assignedCourses?: string[];
  avatarUrl?: string;
  photoUrl?: string;
  profileImage?: string;
  avatar?: string;
  phone?: string;
  studentIdNumber?: string;
  studentId?: string;
  studyStreak?: number;
  daysUsingLms?: number;
  createdAt?: number;
  updatedAt?: number;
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
    classes?: Array<{ id?: string; title?: string; duration?: string; driveUrl?: string }>;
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

  // Assign Course Modal state (Clean, single-course pattern)
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [targetStudent, setTargetStudent] = useState<StudentUser | null>(null);
  const [selectedCourseName, setSelectedCourseName] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedBatches, setSelectedBatches] = useState<Array<{ name: string; folderId?: string }>>([]);
  const [assignCourseSearch, setAssignCourseSearch] = useState("");
  const [isCustomBatch, setIsCustomBatch] = useState(false);
  const [customBatchInput, setCustomBatchInput] = useState("");
  const [assigningLoading, setAssigningLoading] = useState(false);
  const [revokingCourse, setRevokingCourse] = useState<string | null>(null);


  // Create Batch Modal state
  const [createBatchModalOpen, setCreateBatchModalOpen] = useState(false);
  const [newBatchName, setNewBatchName] = useState("");
  const [newBatchCourseName, setNewBatchCourseName] = useState("");
  const newBatchCohort = "2026-A";
  const [selectedStudentEmails, setSelectedStudentEmails] = useState<string[]>([]);
  const [createBatchLoading, setCreateBatchLoading] = useState(false);

  // Transfer Batch Modal state
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferSourceBatch, setTransferSourceBatch] = useState<BatchItem | null>(null);
  const [transferTargetBatchName, setTransferTargetBatchName] = useState("");
  const [transferLoading, setTransferLoading] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState<BatchItem | null>(null);
  const [deletingBatchLoading, setDeletingBatchLoading] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = useCallback(async (isManualRefresh = false) => {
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
    } catch (err) {
      console.error("Error loading user data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const fetchInitial = async () => {
      if (active) await loadData();
    };
    fetchInitial();
    return () => {
      active = false;
    };
  }, [loadData]);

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

  // Helpers for student avatar and profile styling
  const getStudentAvatar = (student: StudentUser) => {
    return student.avatarUrl || student.photoUrl || student.profileImage || student.avatar || null;
  };

  const getStudentInitials = (name: string) => {
    if (!name) return "S";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarGradient = (str: string) => {
    const gradients = [
      "from-orange-500 to-amber-600",
      "from-indigo-600 to-blue-500",
      "from-purple-600 to-pink-500",
      "from-emerald-500 to-teal-600",
      "from-rose-500 to-red-600",
      "from-cyan-600 to-blue-600"
    ];
    let hash = 0;
    for (let i = 0; i < (str || "").length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const idx = Math.abs(hash) % gradients.length;
    return gradients[idx];
  };

  // Helper to format student registration date
  const formatRegistrationDate = (student: StudentUser): string => {
    try {
      if (student.createdAt) {
        const d = new Date(student.createdAt);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
        }
      }
      const rawId = student._id || student.id;
      if (rawId && /^[0-9a-fA-F]{24}$/.test(rawId)) {
        const timestamp = parseInt(rawId.substring(0, 8), 16) * 1000;
        const d = new Date(timestamp);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
        }
      }
    } catch {
      // fallback
    }
    return "Nov 02, 2026";
  };

  // Helper to get clean main course names (filtering out hex objectIds, composite keys, codes, and sub-courses)
  const getStudentMainCourses = (student: StudentUser, catalogCourses: CourseItem[]): string[] => {
    const courseMap = new Map<string, string>(); // lowercase -> display name

    const addCleanCourse = (c: string) => {
      if (!c || typeof c !== "string") return;
      const trimmed = c.trim();
      // Exclude 24-character hexadecimal MongoDB ObjectIDs (e.g. 6adc64785465a234dc1abf77)
      if (/^[0-9a-fA-F]{24}$/.test(trimmed)) return;
      // Exclude mentor folder ids (mf-...)
      if (trimmed.startsWith("mf-")) return;
      // Exclude composite sync IDs or compound batch keys
      if (trimmed.includes(":") || trimmed.includes(" - ")) return;
      // Exclude course codes like CRS-233, CRS-537 unless matching a course name
      if (/^[A-Za-z]{2,5}-[0-9]{2,}$/.test(trimmed)) {
        const byCode = catalogCourses.find((cc) => cc.code?.toLowerCase() === trimmed.toLowerCase());
        if (byCode) {
          const display = byCode.name || byCode.title || trimmed;
          courseMap.set(display.toLowerCase(), display);
        }
        return;
      }

      // Check if matches catalog course
      const matched = catalogCourses.find(
        (cc) =>
          cc.name?.toLowerCase() === trimmed.toLowerCase() ||
          cc.title?.toLowerCase() === trimmed.toLowerCase() ||
          cc.id === trimmed ||
          cc.code?.toLowerCase() === trimmed.toLowerCase()
      );
      if (matched) {
        const display = matched.name || matched.title || trimmed;
        courseMap.set(display.toLowerCase(), display);
      } else if (trimmed.length < 40 && !/^[0-9a-fA-F]+$/.test(trimmed)) {
        courseMap.set(trimmed.toLowerCase(), trimmed);
      }
    };

    if (Array.isArray(student.mainCourses)) {
      student.mainCourses.forEach(addCleanCourse);
    }
    if (Array.isArray(student.referenceCourses)) {
      student.referenceCourses.forEach(addCleanCourse);
    }
    if (student.referenceCourse) {
      addCleanCourse(student.referenceCourse);
    }

    const allSubCourseNames = new Set<string>();
    catalogCourses.forEach((cc) => {
      (cc.mentorFolders || []).forEach((f) => {
        if (f.name) allSubCourseNames.add(f.name.toLowerCase());
        if (f.id) allSubCourseNames.add(f.id.toLowerCase());
      });
    });
    if (student.batch) allSubCourseNames.add(student.batch.toLowerCase());
    if (Array.isArray(student.batches)) {
      student.batches.forEach((b) => {
        if (b) allSubCourseNames.add(b.toLowerCase());
      });
    }

    (student.enrolledCourses || []).forEach((item) => {
      if (!item || typeof item !== "string") return;
      const lower = item.trim().toLowerCase();
      if (allSubCourseNames.has(lower)) return;
      addCleanCourse(item);
    });

    return Array.from(courseMap.values());
  };

  // Helper to get assigned sub-courses for student
  const getStudentSubCourses = (student: StudentUser, catalogCourses: CourseItem[]): string[] => {
    const subSet = new Set<string>();

    if (Array.isArray(student.batches)) {
      student.batches.forEach((b) => {
        if (b && typeof b === "string" && !/^[0-9a-fA-F]{24}$/.test(b)) subSet.add(b.trim());
      });
    }
    if (student.batch && typeof student.batch === "string" && !/^[0-9a-fA-F]{24}$/.test(student.batch)) {
      subSet.add(student.batch.trim());
    }

    const folderNameMap = new Map<string, string>();
    catalogCourses.forEach((cc) => {
      (cc.mentorFolders || []).forEach((f) => {
        if (f.name) folderNameMap.set(f.name.toLowerCase(), f.name);
        if (f.id && f.name) folderNameMap.set(f.id.toLowerCase(), f.name);
      });
    });

    (student.enrolledCourses || []).forEach((item) => {
      if (!item || typeof item !== "string") return;
      const lower = item.trim().toLowerCase();
      if (folderNameMap.has(lower)) {
        subSet.add(folderNameMap.get(lower)!);
      }
    });

    return Array.from(subSet);
  };

  // Dynamically compute all sub-courses / batches for the selected course
  const currentAvailableSubCourses = useMemo(() => {
    if (!selectedCourseName) return [];
    const matched = courses.find(
      (c) =>
        (c.name || c.title || "").toLowerCase() === selectedCourseName.toLowerCase() ||
        c.id === selectedCourseName ||
        c._id === selectedCourseName
    );
    const result: Array<{ id: string; name: string; mentorName?: string; classesCount?: number }> = [];
    const seen = new Set<string>();

    // 1. From mentorFolders inside the course (e.g. JAVA has BOBBY)
    if (matched && Array.isArray(matched.mentorFolders)) {
      for (const f of matched.mentorFolders) {
        if (f.name && !seen.has(f.name.toLowerCase())) {
          seen.add(f.name.toLowerCase());
          result.push({
            id: f.id || "",
            name: f.name,
            mentorName: f.mentorName || "Faculty",
            classesCount: f.classes?.length || 0,
          });
        }
      }
    }

    // 2. From batches collection matching courseName (e.g. pyhton has Batch-Alpha)
    for (const b of batches) {
      if (
        b.courseName &&
        b.courseName.toLowerCase() === selectedCourseName.toLowerCase() &&
        b.name &&
        !seen.has(b.name.toLowerCase())
      ) {
        seen.add(b.name.toLowerCase());
        result.push({
          id: b.id || "",
          name: b.name,
          mentorName: "Batch Cohort",
          classesCount: b.studentCount || 0,
        });
      }
    }

    return result;
  }, [selectedCourseName, courses, batches]);

  const handleCourseChange = (newCourseName: string) => {
    setSelectedCourseName(newCourseName);
    const matched = courses.find(
      (c) =>
        (c.name || c.title || "").toLowerCase() === newCourseName.toLowerCase() ||
        c.id === newCourseName ||
        c._id === newCourseName
    );
    const cId = matched?.id || (typeof matched?._id === "string" ? matched._id : "");
    setSelectedCourseId(cId);
    setIsCustomBatch(false);
    setCustomBatchInput("");

    // Find available subcourses for the new course
    const subList: Array<{ name: string; folderId?: string }> = [];
    if (matched && Array.isArray(matched.mentorFolders)) {
      matched.mentorFolders.forEach((f) => {
        if (f.name) subList.push({ name: f.name, folderId: f.id });
      });
    }
    batches.forEach((b) => {
      if (b.courseName?.toLowerCase() === newCourseName.toLowerCase() && b.name) {
        if (!subList.some((s) => s.name.toLowerCase() === b.name.toLowerCase())) {
          subList.push({ name: b.name, folderId: "" });
        }
      }
    });

    if (subList.length > 0) {
      setSelectedBatches([subList[0]]);
    } else {
      setSelectedBatches([]);
    }
  };

  const toggleSubCourseBatch = (batchName: string, folderId?: string) => {
    setSelectedBatches((prev) => {
      const exists = prev.some((b) => b.name.toLowerCase() === batchName.toLowerCase());
      if (exists) {
        return prev.filter((b) => b.name.toLowerCase() !== batchName.toLowerCase());
      } else {
        return [...prev, { name: batchName, folderId: folderId || "" }];
      }
    });
  };

  // Open Assign Course Modal for a specific student (Clean single-course flow)
  const openAssignModal = (student: StudentUser) => {
    setTargetStudent(student);
    const existingMain = getStudentMainCourses(student, courses).map((c) => c.toLowerCase());

    // Prefer candidate course not yet enrolled, else first course
    const candidate = courses.find((c) => {
      const cName = (c.name || c.title || "").toLowerCase();
      return cName && !existingMain.includes(cName);
    }) || courses[0];

    const cName = candidate?.name || candidate?.title || "JAVA";
    const cId = candidate?.id || (typeof candidate?._id === "string" ? candidate._id : "");
    setSelectedCourseName(cName);
    setSelectedCourseId(cId);
    setIsCustomBatch(false);
    setCustomBatchInput("");
    setAssignCourseSearch("");

    // Look up initial subcourses for this candidate
    const subList: Array<{ name: string; folderId?: string }> = [];
    if (candidate && Array.isArray(candidate.mentorFolders)) {
      candidate.mentorFolders.forEach((f) => {
        if (f.name) subList.push({ name: f.name, folderId: f.id });
      });
    }
    batches.forEach((b) => {
      if (b.courseName?.toLowerCase() === cName.toLowerCase() && b.name) {
        if (!subList.some((s) => s.name.toLowerCase() === b.name.toLowerCase())) {
          subList.push({ name: b.name, folderId: "" });
        }
      }
    });

    if (subList.length > 0) {
      setSelectedBatches([subList[0]]);
    } else {
      setSelectedBatches([]);
    }

    setAssignModalOpen(true);
  };

  // Revoke / Unassign course coursewise with instant optimistic update
  const handleRevokeCourse = async (courseName: string) => {
    if (!targetStudent) return;
    const studentId = targetStudent.id || targetStudent._id || "";
    const studentEmail = targetStudent.email;

    try {
      setRevokingCourse(courseName);

      // 1. Instantly remove course and associated subcourse tokens from modal state
      const lower = courseName.toLowerCase();
      const matchedCourse = courses.find(
        (c) => (c.name || c.title || "").toLowerCase() === lower || c.id === courseName
      );
      const subNamesToRemove = new Set<string>();
      if (matchedCourse && Array.isArray(matchedCourse.mentorFolders)) {
        matchedCourse.mentorFolders.forEach((f) => {
          if (f.name) subNamesToRemove.add(f.name.toLowerCase());
          if (f.id) subNamesToRemove.add(f.id.toLowerCase());
        });
      }
      batches.forEach((b) => {
        if (b.courseName?.toLowerCase() === lower && b.name) {
          subNamesToRemove.add(b.name.toLowerCase());
        }
      });

      setTargetStudent((prev) => {
        if (!prev) return null;
        const remainingMain = (prev.mainCourses || []).filter(
          (c) => c.toLowerCase() !== lower
        );
        const remainingEnrolled = (prev.enrolledCourses || []).filter((c) => {
          const cl = c.toLowerCase();
          return cl !== lower && !subNamesToRemove.has(cl) && !cl.startsWith(`${lower} - `) && !cl.startsWith(`${lower}:`);
        });
        const remainingAssigned = (prev.assignedCourses || []).filter((c) => {
          const cl = c.toLowerCase();
          return cl !== lower && !subNamesToRemove.has(cl);
        });
        const remainingBatches = (prev.batches || []).filter(
          (b) => !subNamesToRemove.has(b.toLowerCase())
        );
        const remainingRefCourses = (prev.referenceCourses || []).filter(
          (c) => c.toLowerCase() !== lower
        );
        const remainingRefCourse = prev.referenceCourse?.toLowerCase() === lower ? (remainingMain[0] || "") : prev.referenceCourse;
        const remainingBatch = subNamesToRemove.has((prev.batch || "").toLowerCase()) ? (remainingBatches[0] || "") : prev.batch;

        return {
          ...prev,
          mainCourses: remainingMain,
          enrolledCourses: remainingEnrolled,
          assignedCourses: remainingAssigned,
          batches: remainingBatches,
          batch: remainingBatch,
          referenceCourses: remainingRefCourses,
          referenceCourse: remainingRefCourse,
        };
      });

      // 2. Call API to delete course assignment
      await revokeCourseFromStudent(studentId, courseName, studentEmail);
      showToast(`Removed "${courseName}" from ${targetStudent.name}`);

      // 3. Sync latest student data from server
      const uData = await getAdminAllUsers("STUDENT").catch(() => null);
      if (Array.isArray(uData)) {
        setStudents(uData);
        const fresh = uData.find(
          (u) => (u.id && u.id === studentId) || (u._id && u._id === studentId) || (u.email && u.email.toLowerCase() === studentEmail.toLowerCase())
        );
        if (fresh) {
          setTargetStudent(fresh);
        }
      }
    } catch (err) {
      console.error("Error revoking course:", err);
      await loadData();
      alert(`Failed to revoke "${courseName}". Please try again.`);
    } finally {
      setRevokingCourse(null);
    }
  };

  // Submit Course Assignment (Single course with selected checkbox sub-courses)
  const handleAssignCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudent) return;

    const batchesToAssign = [...selectedBatches];
    if (isCustomBatch && customBatchInput.trim()) {
      if (!batchesToAssign.some((b) => b.name.toLowerCase() === customBatchInput.trim().toLowerCase())) {
        batchesToAssign.push({ name: customBatchInput.trim() });
      }
    }

    if (!selectedCourseName.trim()) {
      alert("Please select a Course.");
      return;
    }
    if (batchesToAssign.length === 0) {
      alert("Please select at least one Sub-Course / Batch.");
      return;
    }

    const sId = targetStudent.id || targetStudent._id || "";
    const sEmail = targetStudent.email;

    try {
      setAssigningLoading(true);
      if (batchesToAssign.length === 1) {
        await assignCourseToStudent({
          userId: sId,
          email: sEmail,
          courseName: selectedCourseName,
          courseId: selectedCourseId,
          batch: batchesToAssign[0].name,
          folderId: batchesToAssign[0].folderId,
        });
      } else {
        await assignCourseToStudent({
          userId: sId,
          email: sEmail,
          courseName: selectedCourseName,
          courseId: selectedCourseId,
          courses: batchesToAssign.map((b) => ({
            courseName: selectedCourseName,
            courseId: selectedCourseId,
            batch: b.name,
            folderId: b.folderId,
          })),
        });
      }

      showToast(`Successfully assigned "${selectedCourseName}" (${batchesToAssign.map((b) => b.name).join(", ")}) to ${targetStudent.name}!`);
      setAssignModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to assign course. Please try again.";
      alert(errMsg);
    } finally {
      setAssigningLoading(false);
    }
  };

  // Trigger Delete Batch Modal
  const confirmDeleteBatch = (batch: BatchItem) => {
    setBatchToDelete(batch);
  };

  // Execute Delete Batch with optimistic UI removal
  const handleExecuteDeleteBatch = async () => {
    if (!batchToDelete) return;
    const targetName = batchToDelete.name;

    try {
      setDeletingBatchLoading(true);

      // 1. Optimistic removal for instantaneous UI feedback
      setBatches((prev) => prev.filter((b) => b.name.toLowerCase() !== targetName.toLowerCase()));

      // 2. Call API to delete batch and clean up student records
      await deleteAdminBatch(targetName);

      showToast(`Batch "${targetName}" deleted successfully.`);
      setBatchToDelete(null);

      // 3. Re-sync with server
      await loadData();
    } catch (err) {
      console.error("Error deleting batch:", err);
      alert(err instanceof Error ? err.message : "Failed to delete batch. Please try again.");
      await loadData();
    } finally {
      setDeletingBatchLoading(false);
    }
  };

  // Open Transfer Modal
  const openTransferModal = (batch: BatchItem) => {
    setTransferSourceBatch(batch);
    const otherBatches = batches.filter((b) => b.name.toLowerCase() !== batch.name.toLowerCase());
    setTransferTargetBatchName(otherBatches[0]?.name || "");
    setTransferModalOpen(true);
  };

  // Submit Transfer Students
  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferSourceBatch) return;
    if (!transferTargetBatchName.trim()) {
      alert("Please select a target batch to transfer students into.");
      return;
    }

    try {
      setTransferLoading(true);
      const res = await transferAdminBatchStudents(transferSourceBatch.name, transferTargetBatchName);
      showToast(res.message || `Transferred students to "${transferTargetBatchName}"!`);
      setTransferModalOpen(false);
      setTransferSourceBatch(null);
      await loadData();
    } catch (err) {
      console.error("Error transferring students:", err);
      alert(err instanceof Error ? err.message : "Failed to transfer students. Please try again.");
    } finally {
      setTransferLoading(false);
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

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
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
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-gradient-to-br from-[#FFFFFF] via-[#FFFDFB] to-[#FFF6F0]">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-5 lg:p-6 space-y-5 max-w-[1600px] w-full mx-auto overflow-x-hidden min-w-0">
          {/* Unified Light-Morphism Directory Container */}
          <div className="bg-white/85 backdrop-blur-xl border border-white ring-1 ring-slate-200/70 rounded-3xl shadow-[0_20px_50px_-16px_rgba(15,23,42,0.06),inset_0_1px_1px_rgba(255,255,255,0.95)] overflow-hidden">
            {/* Integrated Controls & Sub-Navigation Bar */}
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-200/60 bg-white/80 backdrop-blur-md flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              {/* Compact Light-Morphic View Toggle */}
              <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                <div className="inline-flex items-center p-0.5 bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05)] w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setViewMode("individual")}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-[10px] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      viewMode === "individual"
                        ? "bg-gradient-to-r from-[#FFF5EF] to-[#FFECE0] text-[#FF5500] border border-[#FF5500]/20 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span>Individual Students ({students.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("batches")}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-[10px] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      viewMode === "batches"
                        ? "bg-gradient-to-r from-indigo-50/90 to-blue-50/80 text-indigo-600 border border-indigo-200/80 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Course Batches & Cohorts ({batches.length})</span>
                  </button>
                </div>

                {viewMode === "individual" && (
                  <span className="text-[11px] font-bold text-slate-600 bg-white border border-slate-200/80 px-2.5 py-1.5 rounded-xl whitespace-nowrap shadow-2xs">
                    Showing {filteredStudents.length} {filteredStudents.length === 1 ? "Student" : "Students"}
                  </span>
                )}
              </div>

              {/* Right Tools: Search, Dropdowns & Refresh aligned cleanly on one row */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto lg:justify-end">
                <div className="relative flex-1 sm:flex-none sm:w-52 xl:w-60 min-w-[170px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search student, course, batch..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-8.5 pl-8.5 pr-7 py-1.5 bg-white border border-slate-200/80 focus:border-[#FF5500] focus:ring-2 focus:ring-[#FF5500]/15 rounded-xl text-xs text-[#0F172A] outline-none transition-all shadow-2xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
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
                      className="h-8.5 px-2.5 py-1.5 bg-white border border-slate-200/80 focus:border-[#FF5500] rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer shadow-2xs"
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
                      className="h-8.5 px-2.5 py-1.5 bg-white border border-slate-200/80 focus:border-[#FF5500] rounded-xl text-xs font-semibold text-slate-700 outline-none cursor-pointer shadow-2xs"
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
                  className="h-8.5 w-8.5 shrink-0 border border-slate-200/80 bg-white hover:bg-orange-50/40 rounded-xl text-slate-600 transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#FF5500]" : ""}`} />
                </button>
              </div>
            </div>

            {/* VIEW 1: INDIVIDUAL STUDENTS TABLE */}
            {viewMode === "individual" && (
              <div>
                {loading ? (
                  <div className="py-16 text-center text-xs text-slate-400">Loading student directory from MongoDB Atlas...</div>
                ) : students.length === 0 ? (
                  <div className="m-6 py-16 text-center space-y-3 bg-[#F8FAFC] rounded-2xl border border-dashed border-[#E2E8F0]">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF5500] flex items-center justify-center mx-auto">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                    <p>No students found matching your filters.</p>
                    <button
                      onClick={() => { setSearchQuery(""); setStatusFilter("ALL"); setBatchFilter("ALL"); }}
                      className="text-[#FF5500] font-bold hover:underline cursor-pointer"
                    >
                      Reset all filters
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left text-xs min-w-[860px] border-collapse">
                      <thead>
                        <tr className="bg-white/95 border-b border-slate-200/70 text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                          <th className="py-3.5 pl-6 pr-3">Student</th>
                          <th className="py-3.5 px-3">Registered Date</th>
                          <th className="py-3.5 px-3">Assigned Sub-Course</th>
                          <th className="py-3.5 px-3">Main Course</th>
                          <th className="py-3.5 px-3">Learning Meter</th>
                          <th className="py-3.5 px-3">Status</th>
                          <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80">
                        {filteredStudents.map((s) => {
                          const avatarSrc = getStudentAvatar(s);
                          const initials = getStudentInitials(s.name);
                          const gradient = getAvatarGradient(s.name || s.email);
                          const stuId = (s.studentIdNumber || s.id.slice(-5)).toUpperCase();
                          const mainCourses = getStudentMainCourses(s, courses);
                          const subCourses = getStudentSubCourses(s, courses);

                          return (
                            <tr key={s.id} className="hover:bg-orange-50/25 transition-colors group">
                              {/* Student Profile Photo & Basic Identity */}
                              <td className="py-4 pl-6 pr-3 align-middle">
                                <div className="flex items-center gap-3">
                                  <div className="relative shrink-0">
                                    {avatarSrc ? (
                                      /* eslint-disable-next-line @next/next/no-img-element */
                                      <img 
                                        src={avatarSrc} 
                                        alt={s.name} 
                                        className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs ring-1 ring-slate-200"
                                        onError={(e) => {
                                          (e.target as HTMLElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} text-white font-extrabold text-xs flex items-center justify-center shadow-xs ring-1 ring-white`}>
                                        {initials}
                                      </div>
                                    )}
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" title="Active Student" />
                                  </div>
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <p className="font-extrabold text-[#0F172A]">
                                        {s.name}
                                      </p>
                                      <span className="px-1.5 py-0.5 bg-white border border-slate-200/80 text-slate-500 font-mono text-[10px] font-bold rounded-md">
                                        #{stuId}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-[#64748B]">
                                      {s.email}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              {/* Registered Date */}
                              <td className="py-4 px-3 align-middle">
                                <span className="px-2.5 py-1.5 bg-white border border-slate-200/80 text-slate-700 font-semibold text-[11px] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                  <Calendar className="w-3 h-3 text-slate-400" />
                                  {formatRegistrationDate(s)}
                                </span>
                              </td>

                              {/* Assigned Sub-Course */}
                              <td className="py-4 px-3 align-middle">
                                {subCourses.length > 0 ? (
                                  <div className="flex flex-wrap gap-1.5 max-w-xs">
                                    {subCourses.map((bName) => (
                                      <span 
                                        key={bName}
                                        className="px-2.5 py-1 bg-white border border-slate-200/80 text-slate-700 font-semibold text-[11px] rounded-lg inline-block shadow-2xs"
                                      >
                                        {bName}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="px-2 py-0.5 bg-white border border-slate-200/80 text-slate-500 text-[10px] font-medium rounded-md inline-flex items-center gap-1">
                                    Unassigned
                                  </span>
                                )}
                              </td>

                              {/* Main Course */}
                              <td className="py-4 px-3 align-middle">
                                <div className="flex flex-wrap gap-1.5 max-w-xs">
                                  {mainCourses.length > 0 ? (
                                    mainCourses.map((cName) => (
                                      <span 
                                        key={cName} 
                                        className="px-2.5 py-1 bg-orange-50/70 border border-orange-200/70 text-[#C2410C] font-semibold text-[11px] rounded-lg inline-block"
                                      >
                                        {cName}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[11px] text-slate-400 italic font-medium">
                                      No course assigned
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Learning Meter */}
                              <td className="py-4 px-3 align-middle">
                                <div className="space-y-1.5">
                                  <span className="text-xs font-bold text-[#0F172A]">{s.learningHours || 0} hrs</span>
                                  <div className="w-24 bg-orange-100/60 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-[#FF5500] h-full rounded-full transition-all"
                                      style={{ width: `${Math.min(100, Math.max(6, ((s.learningHours || 0) / 100) * 100))}%` }} 
                                    />
                                  </div>
                                </div>
                              </td>

                              {/* Status */}
                              <td className="py-4 px-3 align-middle">
                                <button
                                  onClick={() => handleToggleStudentStatus(s.id, s.status || "Active")}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                                    s.status === "Active" 
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70 hover:bg-emerald-100" 
                                      : "bg-red-50 text-red-700 border border-red-200/70 hover:bg-red-100"
                                  }`}
                                  title="Click to toggle status"
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${s.status === "Active" ? "bg-emerald-500" : "bg-red-500"}`} />
                                  {s.status || "Active"}
                                </button>
                              </td>

                              {/* Action Buttons */}
                              <td className="py-4 pl-3 pr-6 text-right align-middle">
                                <div className="flex items-center justify-end">
                                  <button
                                    onClick={() => openAssignModal(s)}
                                    className="px-3.5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-xs hover:shadow active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                                    title="Add or assign courses without disturbing existing enrollments"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>{mainCourses.length > 0 ? "Add Course" : "Assign Course"}</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* VIEW 2: COURSE BATCHES & COHORTS */}
            {viewMode === "batches" && (
              <div className="p-4 sm:p-6 space-y-5">
                {batches.length === 0 ? (
                  <div className="p-14 bg-white/85 backdrop-blur-md border border-dashed border-indigo-200/80 ring-1 ring-white rounded-2xl text-center space-y-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50/90 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
                      <Layers className="w-6 h-6" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
                        setNewBatchCourseName(defaultCourse);
                        setNewBatchName(`${defaultCourse} - Batch 1`);
                        setCreateBatchModalOpen(true);
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-[#FF5500] to-[#FF7433] hover:from-[#E64D00] hover:to-[#FF5500] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 transition-all shadow-[0_6px_16px_-4px_rgba(255,85,0,0.4)] active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Batch</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const defaultCourse = courses[0]?.name || courses[0]?.title || "web development";
                          setNewBatchCourseName(defaultCourse);
                          setNewBatchName(`${defaultCourse} - Batch Beta`);
                          setCreateBatchModalOpen(true);
                        }}
                        className="px-4 py-2 bg-gradient-to-r from-[#FF5500] to-[#FF7433] hover:from-[#E64D00] hover:to-[#FF5500] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-[0_6px_16px_-4px_rgba(255,85,0,0.4)] active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Batch</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {batches.map((b) => {
                    return (
                      <div key={b.id || b.name} className="p-5 bg-white/90 border border-slate-200/75 rounded-2xl hover:border-indigo-200 hover:bg-white transition-all flex flex-col justify-between shadow-2xs">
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

                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-[11px] rounded-xl border border-indigo-100">
                              {b.studentCount} {b.studentCount === 1 ? "Student" : "Students"}
                            </span>

                            {/* DELETE BATCH BUTTON */}
                            <button
                              type="button"
                              onClick={() => confirmDeleteBatch(b)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title={`Delete Batch "${b.name}"`}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-600" />
                            </button>
                          </div>
                        </div>

                        {/* Enrolled Students inside this batch */}
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <p className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
                            Enrolled Students in this Batch:
                          </p>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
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
                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10px] font-medium text-slate-400">
                          Cohort: {b.cohort || "2026-A"}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* TRANSFER BUTTON */}
                          <button
                            type="button"
                            onClick={() => openTransferModal(b)}
                            disabled={b.studentCount === 0}
                            className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title={b.studentCount === 0 ? "No students in this batch to transfer" : `Transfer all ${b.studentCount} students to another batch`}
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                            <span>Transfer</span>
                          </button>

                          {/* Add Students Button */}
                          <button
                            onClick={() => {
                              setNewBatchCourseName(b.courseName);
                              setNewBatchName(b.name);
                              setCreateBatchModalOpen(true);
                            }}
                            className="text-xs font-bold text-[#FF5500] hover:text-[#E64D00] flex items-center gap-1 cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Add Students</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
              )}
            </div>
          )}
          </div>
        </main>
        </div>
      </div>

      {/* ADVANCED COURSE & SUB-COURSE ENROLLMENT WORKSPACE MODAL */}
      {assignModalOpen && targetStudent && (() => {
        const activeMainCourses = getStudentMainCourses(targetStudent, courses);
        const activeSubCourses = getStudentSubCourses(targetStudent, courses);
        const avatarSrc = getStudentAvatar(targetStudent);
        const initials = getStudentInitials(targetStudent.name);
        const avatarGrad = getAvatarGradient(targetStudent.name || targetStudent.email);
        const stuId = (targetStudent.studentIdNumber || targetStudent.id.slice(-5)).toUpperCase();
        const filteredAssignCourses = courses.filter((c) => {
          const label = (c.name || c.title || "").toLowerCase();
          return !assignCourseSearch.trim() || label.includes(assignCourseSearch.toLowerCase());
        });
        const totalSelectedCount =
          selectedBatches.length +
          (isCustomBatch && customBatchInput.trim() && !selectedBatches.some((b) => b.name.toLowerCase() === customBatchInput.trim().toLowerCase()) ? 1 : 0);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/35 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_28px_70px_-15px_rgba(15,23,42,0.2)] border border-white ring-1 ring-slate-200/80 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">

              {/* Modal Header */}
              <div className="px-5 py-4 sm:px-6 border-b border-slate-200/70 bg-white flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  {avatarSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={avatarSrc} alt={targetStudent.name} className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGrad} text-white font-extrabold text-xs flex items-center justify-center shrink-0`}>
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                        Manage Course Enrollment
                      </h3>
                      <span className="px-2 py-0.5 bg-[#FFF4ED] text-[#FF5500] border border-[#FFE0CC] rounded-full text-[10px] font-bold">
                        {activeMainCourses.length} Active
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      <span className="font-bold text-slate-700">{targetStudent.name}</span> · #{stuId} · {targetStudent.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Workspace Body */}
              <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 bg-[#FAFBFD] custom-scrollbar">
                {/* Active Enrolled Courses Bar */}
                {activeMainCourses.length > 0 && (
                  <div className="p-4 bg-white border border-slate-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Active Enrolled Courses</span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Click trash to revoke access
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeMainCourses.map((cName, idx) => {
                        const batchDisplay = activeSubCourses[idx] || activeSubCourses[0] || "Standard Batch";
                        const isRevoking = revokingCourse === cName;

                        return (
                          <div
                            key={cName}
                            className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 bg-[#FFFBF8] border border-[#FFD6BF] rounded-xl text-xs"
                          >
                            <span className="font-extrabold text-[#0F172A]">{cName}</span>
                            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-600">
                              {batchDisplay}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleRevokeCourse(cName);
                              }}
                              disabled={isRevoking}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                              title={`Revoke ${cName}`}
                            >
                              {isRevoking ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-500" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Unified Two-Pane Interactive Course & Sub-Course Selector */}
                <form onSubmit={handleAssignCourseSubmit} id="subcourse-assign-form" className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  {/* LEFT PANE: Course Track Selection */}
                  <div className="md:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span>1. Select Course Track</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">{courses.length} Tracks</span>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Filter courses..."
                        value={assignCourseSearch}
                        onChange={(e) => setAssignCourseSearch(e.target.value)}
                        className="w-full pl-8.5 pr-3 py-2 bg-[#FAFBFD] border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                      />
                    </div>

                    <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1 custom-scrollbar">
                      {filteredAssignCourses.map((c) => {
                        const cName = c.name || c.title || "Course";
                        const isSelected = selectedCourseName.toLowerCase() === cName.toLowerCase();
                        const isAlready = activeMainCourses.some((amc) => amc.toLowerCase() === cName.toLowerCase());
                        const folderCount = c.mentorFolders?.length || 0;

                        return (
                          <button
                            key={c.id || c._id || cName}
                            type="button"
                            onClick={() => handleCourseChange(cName)}
                            className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? "bg-[#FFF4ED] border-[#FF5500] shadow-2xs"
                                : "bg-white hover:bg-slate-50/70 border-slate-200/80"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className={`text-xs font-extrabold truncate ${isSelected ? "text-[#FF5500]" : "text-[#0F172A]"}`}>
                                {cName}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">
                                {folderCount} {folderCount === 1 ? "Sub-Course" : "Sub-Courses"}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {isAlready && (
                                <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-bold">
                                  Enrolled
                                </span>
                              )}
                              {isSelected && (
                                <span className="w-5 h-5 rounded-full bg-[#FF5500] text-white flex items-center justify-center">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                      {filteredAssignCourses.length === 0 && (
                        <p className="py-6 text-center text-xs text-slate-400">No matching courses found.</p>
                      )}
                    </div>
                  </div>

                  {/* RIGHT PANE: Sub-Courses & Batches Inline Selector */}
                  <div className="md:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-3 shadow-2xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span>2. Select Sub-Courses for {selectedCourseName || "Track"}</span>
                      </span>
                      {currentAvailableSubCourses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedBatches.length === currentAvailableSubCourses.length) {
                              setSelectedBatches([]);
                            } else {
                              setSelectedBatches(currentAvailableSubCourses.map((f) => ({ name: f.name, folderId: f.id })));
                            }
                          }}
                          className="text-[11px] font-bold text-[#FF5500] hover:underline cursor-pointer"
                        >
                          {selectedBatches.length === currentAvailableSubCourses.length ? "Clear All" : "Select All"}
                        </button>
                      )}
                    </div>

                    <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1 custom-scrollbar">
                      {currentAvailableSubCourses.length > 0 ? (
                        currentAvailableSubCourses.map((f) => {
                          const isChecked = selectedBatches.some(
                            (b) => b.name.toLowerCase() === f.name.toLowerCase()
                          );

                          return (
                            <button
                              key={f.id || f.name}
                              type="button"
                              onClick={() => toggleSubCourseBatch(f.name, f.id)}
                              className={`w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                                isChecked
                                  ? "border-[#FF5500] bg-[#FFF8F4] shadow-2xs"
                                  : "border-slate-200/80 bg-white hover:border-slate-300"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                                    isChecked
                                      ? "bg-[#FF5500] border-[#FF5500] text-white"
                                      : "bg-white border-slate-300 text-transparent"
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </span>
                                <div className="min-w-0">
                                  <p className={`text-xs font-extrabold truncate ${isChecked ? "text-[#0F172A]" : "text-slate-700"}`}>
                                    {f.name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                                    Mentor: {f.mentorName || "Faculty"} {f.classesCount !== undefined ? `· ${f.classesCount} ${f.classesCount === 1 ? "Class" : "Classes"}` : ""}
                                  </p>
                                </div>
                              </div>
                              {isChecked && (
                                <span className="px-2 py-0.5 bg-white border border-[#FFD6BF] text-[#FF5500] rounded-full text-[10px] font-bold shrink-0">
                                  Selected
                                </span>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-6 text-center bg-[#FAFBFD] border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                          No predefined sub-courses for {selectedCourseName}. Add a custom batch below.
                        </div>
                      )}
                    </div>

                    {/* Inline Custom Sub-Course / Batch Toggle */}
                    <div className="pt-2.5 mt-auto border-t border-slate-100 space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomBatch((prev) => {
                            if (prev) setCustomBatchInput("");
                            return !prev;
                          });
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#FF5500] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span>{isCustomBatch ? "Hide Custom Batch" : "Add Custom Sub-Course / Batch"}</span>
                      </button>
                      {isCustomBatch && (
                        <input
                          type="text"
                          placeholder="e.g. Morning Batch or Fast Track"
                          value={customBatchInput}
                          onChange={(e) => setCustomBatchInput(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                        />
                      )}
                    </div>
                  </div>
                </form>
              </div>

              {/* Modal Footer with Live Summary */}
              <div className="px-5 py-3.5 sm:px-6 bg-white border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div className="text-xs text-slate-500">
                  Selected:{" "}
                  <strong className="text-[#0F172A]">{selectedCourseName || "None"}</strong>
                  {" · "}
                  <span className="font-bold text-[#FF5500]">
                    {totalSelectedCount} {totalSelectedCount === 1 ? "sub-course" : "sub-courses"}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAssignModalOpen(false)}
                    className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="subcourse-assign-form"
                    disabled={assigningLoading || totalSelectedCount === 0}
                    className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {assigningLoading ? "Saving..." : "Assign Course"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* CREATE NEW BATCH MODAL */}
      {createBatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 animate-in zoom-in-95 duration-150">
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

      {/* TRANSFER BATCH STUDENTS MODAL */}
      {transferModalOpen && transferSourceBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                  <span>Transfer Students Batch</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Move all enrolled students to another cohort
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTransferModalOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleTransferSubmit} className="p-6 space-y-4">
              {/* Source Batch Info */}
              <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-1 text-xs">
                <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider block">
                  Current Source Batch:
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{transferSourceBatch.name}</span>
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded font-semibold text-[11px]">
                    {transferSourceBatch.studentCount} {transferSourceBatch.studentCount === 1 ? "Student" : "Students"}
                  </span>
                </div>
                <span className="text-[11px] text-indigo-700 block">
                  Course: {transferSourceBatch.courseName}
                </span>
              </div>

              {/* Destination Batch Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Transfer to Destination Batch:
                </label>
                <select
                  value={transferTargetBatchName}
                  onChange={(e) => setTransferTargetBatchName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-none focus:border-indigo-500"
                >
                  <option value="" disabled>-- Select Destination Batch --</option>
                  {batches
                    .filter((b) => b.name.toLowerCase() !== transferSourceBatch.name.toLowerCase())
                    .map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name} ({b.courseName} · {b.studentCount} current students)
                      </option>
                    ))}
                </select>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Transfer Action Details:</span>
                </p>
                <p>
                  All <strong>{transferSourceBatch.studentCount}</strong> students in <strong>{transferSourceBatch.name}</strong> will be moved into <strong>{transferTargetBatchName || "the selected batch"}</strong>, updating their batch enrollment.
                </p>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={transferLoading || !transferTargetBatchName || transferSourceBatch.studentCount === 0}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {transferLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Transferring...</span>
                    </>
                  ) : (
                    <>
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>Transfer Students Now</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE BATCH MODAL */}
      {batchToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full overflow-hidden p-6 text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Delete Course Batch?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete batch <strong>&quot;{batchToDelete.name}&quot;</strong>?
              </p>
              {batchToDelete.studentCount > 0 ? (
                <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 mt-2.5">
                  {batchToDelete.studentCount} {batchToDelete.studentCount === 1 ? "student" : "students"} currently in this cohort will be automatically unassigned.
                </p>
              ) : (
                <p className="text-[11px] text-slate-400 mt-1">
                  This batch currently has 0 enrolled students.
                </p>
              )}
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingBatchLoading}
                onClick={() => setBatchToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingBatchLoading}
                onClick={handleExecuteDeleteBatch}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {deletingBatchLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Yes, Delete Batch</span>
                  </>
                )}
              </button>
            </div>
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
