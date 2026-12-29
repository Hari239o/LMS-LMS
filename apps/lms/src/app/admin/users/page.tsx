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
  resetStudentDeviceLock,
  deleteAdminStudent,
  updateAdminStudentMobile,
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
  Check,
  Laptop,
  Smartphone,
  ShieldOff,
  Loader2,
  ShieldCheck,
  Monitor,
  Unlink,
  Phone,
  Pencil
} from "lucide-react";

interface BoundDeviceSlot {
  deviceId: string;
  deviceType: "DESKTOP" | "MOBILE";
  deviceName: string;
  boundAt?: number;
  lastSeenAt?: number;
}

interface StudentUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  status: string;
  isRevoked?: boolean;
  boundDevices?: {
    desktop?: BoundDeviceSlot | null;
    mobile?: BoundDeviceSlot | null;
  };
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
  mobile?: string;
  mobileNumber?: string;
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

interface CourseClassPreview {
  id?: string;
  title?: string;
  duration?: string;
  classNumber?: number;
  videoUrl?: string;
  driveUrl?: string;
  driveFileId?: string;
}

interface CourseItem {
  id: string;
  _id?: string;
  name?: string;
  title?: string;
  code?: string;
  instructor?: string;
  category?: string;
  curriculum?: Array<{ id?: string; title?: string; duration?: string }>;
  mentorFolders?: Array<{
    id: string;
    name: string;
    mentorName?: string;
    month?: string;
    level?: string;
    classes?: CourseClassPreview[];
  }>;
}

interface SubCourseOption {
  id: string;
  name: string;
  mentorName?: string;
  month?: string;
  level?: string;
  classesCount: number;
  classes: CourseClassPreview[];
  studentCount?: number;
  source: "folder" | "batch";
}

function formatVideoDuration(seconds: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return "";
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function resolveStreamUrlForClass(cls: CourseClassPreview): string {
  if (cls.driveFileId) return `/api/video-stream?id=${cls.driveFileId}`;
  const raw = (cls.videoUrl || cls.driveUrl || "").trim();
  if (!raw) return "";
  if (/youtube\.com|youtu\.be|vimeo\.com/i.test(raw)) return "";
  const fileDMatch = raw.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
  if (fileDMatch?.[1]) return `/api/video-stream?id=${fileDMatch[1]}`;
  const idParamMatch = raw.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
  if (idParamMatch?.[1]) return `/api/video-stream?id=${idParamMatch[1]}`;
  if (/^[a-zA-Z0-9_-]{20,80}$/.test(raw)) return `/api/video-stream?id=${raw}`;
  if (raw.includes("/preview")) return "";
  return raw;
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
  const [subCourseSearch, setSubCourseSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState<"all" | "enrolled" | "available">("all");
  const [focusedSubCourseName, setFocusedSubCourseName] = useState("");
  const [detectedClassDurations, setDetectedClassDurations] = useState<Record<string, string>>({});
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

  // Student Profile Modal (Devices 1L+1M, Learning Meter, Access Status, Delete) + Delete Confirm
  const [profileStudent, setProfileStudent] = useState<StudentUser | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<StudentUser | null>(null);
  const [deletingStudentLoading, setDeletingStudentLoading] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [deviceUpdatingKey, setDeviceUpdatingKey] = useState<string | null>(null);
  const [editingMobileStudentId, setEditingMobileStudentId] = useState<string | null>(null);
  const [mobileDraft, setMobileDraft] = useState("");
  const [savingMobileLoading, setSavingMobileLoading] = useState(false);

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

      setProfileStudent((prev) => {
        if (!prev) return prev;
        const prevId = prev.id || prev._id;
        return validStudents.find((s) => (s.id || s._id) === prevId) || prev;
      });
      setTargetStudent((prev) => {
        if (!prev) return prev;
        const prevId = prev.id || prev._id;
        return validStudents.find((s) => (s.id || s._id) === prevId) || prev;
      });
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
        String(s.mobile || s.phone || s.mobileNumber || "").toLowerCase().includes(q) ||
        (s.batch && s.batch.toLowerCase().includes(q)) ||
        (s.enrolledCourses && s.enrolledCourses.some((c) => c.toLowerCase().includes(q)));

      const stuRevoked =
        s.isRevoked === true ||
        ["REVOKED", "SUSPENDED", "DISABLED", "INACTIVE", "BLOCKED"].includes(
          String(s.status || "").trim().toUpperCase()
        );
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "Active" ? !stuRevoked : stuRevoked);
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

  const getStudentMobile = (student: StudentUser): string => {
    return String(student.mobile || student.phone || student.mobileNumber || "").trim();
  };

  const formatLearningHours = (hrs?: number) => {
    const val = Number(hrs || 0);
    if (!Number.isFinite(val) || val <= 0) return "0";
    return String(Math.round(val * 100) / 100);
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

  // Resolve all sub-courses & total classes for any course track name
  const getSubCoursesForTrack = useCallback(
    (trackName: string): SubCourseOption[] => {
      if (!trackName) return [];
      const lower = trackName.trim().toLowerCase();
      const matchingDocs = courses.filter((c) => {
        const label = (c.name || c.title || "").trim().toLowerCase();
        return label === lower || c.id === trackName || c._id === trackName;
      });

      const result: SubCourseOption[] = [];
      const seen = new Set<string>();

      for (const doc of matchingDocs) {
        if (Array.isArray(doc.mentorFolders)) {
          for (const f of doc.mentorFolders) {
            if (!f.name) continue;
            const key = f.name.trim().toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            result.push({
              id: f.id || "",
              name: f.name,
              mentorName: f.mentorName || doc.instructor || "Faculty",
              month: f.month,
              level: f.level,
              classesCount: Array.isArray(f.classes) ? f.classes.length : 0,
              classes: Array.isArray(f.classes)
                ? f.classes.map((cls, idx) => ({
                    id: cls.id,
                    title: cls.title || `Class ${idx + 1}`,
                    duration: cls.duration && cls.duration.trim().toLowerCase() !== "45 mins" ? cls.duration.trim() : "",
                    classNumber: cls.classNumber ?? idx + 1,
                    videoUrl: cls.videoUrl,
                    driveUrl: cls.driveUrl,
                    driveFileId: cls.driveFileId,
                  }))
                : [],
              source: "folder",
            });
          }
        }
      }

      // Include any standalone batch cohorts for this course track not already in mentorFolders
      for (const b of batches) {
        if (b.courseName && b.courseName.trim().toLowerCase() === lower && b.name) {
          const key = b.name.trim().toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            result.push({
              id: b.id || "",
              name: b.name,
              mentorName: "Batch Cohort",
              classesCount: 0,
              classes: [],
              studentCount: b.studentCount || 0,
              source: "batch",
            });
          }
        }
      }

      return result;
    },
    [courses, batches]
  );

  // Deduplicated Course Tracks with total sub-courses and total classes
  const courseTracks = useMemo(() => {
    const trackMap = new Map<string, { id: string; name: string; subCourses: SubCourseOption[]; totalClasses: number }>();
    for (const c of courses) {
      const name = (c.name || c.title || "Course").trim();
      const key = name.toLowerCase();
      if (trackMap.has(key)) continue;
      const subCourses = getSubCoursesForTrack(name);
      const folderClasses = subCourses.reduce((sum, s) => sum + s.classesCount, 0);
      const curriculumClasses = Array.isArray(c.curriculum) ? c.curriculum.length : 0;
      trackMap.set(key, {
        id: c.id || (typeof c._id === "string" ? c._id : "") || "",
        name,
        subCourses,
        totalClasses: folderClasses > 0 ? folderClasses : curriculumClasses,
      });
    }
    return Array.from(trackMap.values());
  }, [courses, getSubCoursesForTrack]);

  // Dynamically compute all sub-courses / batches for the selected course
  const currentAvailableSubCourses = useMemo(
    () => getSubCoursesForTrack(selectedCourseName),
    [selectedCourseName, getSubCoursesForTrack]
  );

  useEffect(() => {
    if (!assignModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAssignModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [assignModalOpen]);

  // Auto-detect real video timings for classes without a stored duration (ignoring legacy "45 mins" placeholder)
  useEffect(() => {
    if (!assignModalOpen || currentAvailableSubCourses.length === 0) return;
    const focused =
      currentAvailableSubCourses.find((s) => s.name.toLowerCase() === focusedSubCourseName.toLowerCase()) ||
      currentAvailableSubCourses[0];
    if (!focused || focused.classes.length === 0) return;

    let cancelled = false;
    const cleanups: Array<() => void> = [];

    focused.classes.forEach((cls, idx) => {
      const clsKey = cls.id || `${focused.name}-${idx}`;
      if (cls.duration || detectedClassDurations[clsKey]) return;
      const streamUrl = resolveStreamUrlForClass(cls);
      if (!streamUrl) return;

      const video = document.createElement("video");
      video.preload = "metadata";
      video.src = streamUrl;

      const applyDuration = (durSec: number) => {
        if (cancelled) return;
        const formatted = formatVideoDuration(durSec);
        if (formatted) {
          setDetectedClassDurations((prev) => (prev[clsKey] ? prev : { ...prev, [clsKey]: formatted }));
        }
      };

      const onLoaded = () => {
        if (video.duration === Infinity) {
          video.currentTime = 1e101;
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            if (Number.isFinite(video.duration) && video.duration > 0) {
              applyDuration(video.duration);
            }
            video.remove();
          };
          video.addEventListener("seeked", onSeeked);
        } else if (Number.isFinite(video.duration) && video.duration > 0) {
          applyDuration(video.duration);
          video.remove();
        }
      };

      const onError = () => video.remove();
      video.addEventListener("loadedmetadata", onLoaded);
      video.addEventListener("error", onError);
      const timer = setTimeout(() => video.remove(), 8000);

      cleanups.push(() => {
        clearTimeout(timer);
        video.removeEventListener("loadedmetadata", onLoaded);
        video.removeEventListener("error", onError);
        video.remove();
      });
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [assignModalOpen, currentAvailableSubCourses, focusedSubCourseName, detectedClassDurations]);

  const selectTrackWithSubCourses = (trackName: string, trackId?: string, student?: StudentUser | null) => {
    setSelectedCourseName(trackName);
    setSelectedCourseId(trackId || "");
    setSubCourseSearch("");

    const subList = getSubCoursesForTrack(trackName);
    const enrolledSubs = student ? getStudentSubCourses(student, courses).map((s) => s.toLowerCase()) : [];
    const preMatched = subList.filter((s) => enrolledSubs.includes(s.name.toLowerCase()));

    setFocusedSubCourseName(subList[0]?.name || "");
    if (preMatched.length > 0) {
      setSelectedBatches(preMatched.map((s) => ({ name: s.name, folderId: s.id })));
    } else if (subList.length > 0) {
      setSelectedBatches(subList.map((s) => ({ name: s.name, folderId: s.id })));
    } else {
      setSelectedBatches([]);
    }
  };

  const handleCourseChange = (newCourseName: string) => {
    const matched = courseTracks.find((t) => t.name.toLowerCase() === newCourseName.toLowerCase());
    selectTrackWithSubCourses(matched?.name || newCourseName, matched?.id || "", targetStudent);
  };

  const toggleSubCourseBatch = (batchName: string, folderId?: string) => {
    setFocusedSubCourseName(batchName);
    setSelectedBatches((prev) => {
      const exists = prev.some((b) => b.name.toLowerCase() === batchName.toLowerCase());
      if (exists) {
        return prev.filter((b) => b.name.toLowerCase() !== batchName.toLowerCase());
      } else {
        return [...prev, { name: batchName, folderId: folderId || "" }];
      }
    });
  };

  // Open Assign Course Modal for a specific student
  const openAssignModal = (student: StudentUser) => {
    setTargetStudent(student);
    const existingMain = getStudentMainCourses(student, courses).map((c) => c.toLowerCase());

    const candidate =
      courseTracks.find((t) => !existingMain.includes(t.name.toLowerCase())) || courseTracks[0];

    setAssignCourseSearch("");
    setSubCourseSearch("");
    setTrackFilter("all");
    selectTrackWithSubCourses(candidate?.name || "JAVA", candidate?.id || "", student);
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

  const isStudentRevoked = (s: { status?: string; isRevoked?: boolean }) =>
    s.isRevoked === true ||
    ["REVOKED", "SUSPENDED", "DISABLED", "INACTIVE", "BLOCKED"].includes(
      String(s.status || "").trim().toUpperCase()
    );

  const handleToggleStudentStatus = async (studentId: string, student: StudentUser) => {
    const resolvedId = studentId || student.id || student._id || "";
    if (!resolvedId) return;
    const currentlyRevoked = isStudentRevoked(student);
    const nextStatus = currentlyRevoked ? "Active" : "Revoked";
    setStatusUpdatingId(resolvedId);
    try {
      await updateAdminUserStatus(resolvedId, nextStatus);
      const isNowRevoked = nextStatus === "Revoked";
      setStudents((prev) =>
        prev.map((s) =>
          (s.id || s._id) === resolvedId
            ? { ...s, status: nextStatus, isRevoked: isNowRevoked }
            : s
        )
      );
      setTargetStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, status: nextStatus, isRevoked: isNowRevoked }
          : prev
      );
      setProfileStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, status: nextStatus, isRevoked: isNowRevoked }
          : prev
      );
      showToast(
        isNowRevoked
          ? `Access revoked for ${student.name} — login disabled immediately`
          : `Access restored for ${student.name}`
      );
      await loadData(true);
    } catch {
      alert("Failed to update student status");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const handleResetDevice = async (
    studentId: string,
    slot: "desktop" | "mobile" | "all",
    studentName: string
  ) => {
    const resolvedId = studentId || "";
    if (!resolvedId) return;
    const opKey = `${resolvedId}:${slot}`;
    setDeviceUpdatingKey(opKey);
    try {
      const res = await resetStudentDeviceLock(resolvedId, slot);
      const slotLabel = slot === "desktop" ? "Laptop" : slot === "mobile" ? "Mobile" : "All devices";
      showToast(`${slotLabel} unlinked for ${studentName}`);
      setStudents((prev) =>
        prev.map((s) =>
          (s.id || s._id) === resolvedId
            ? { ...s, boundDevices: res.boundDevices }
            : s
        )
      );
      setTargetStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, boundDevices: res.boundDevices }
          : prev
      );
      setProfileStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, boundDevices: res.boundDevices }
          : prev
      );
      await loadData(true);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to unlink device");
    } finally {
      setDeviceUpdatingKey(null);
    }
  };

  const handleSaveStudentMobile = async (studentId: string, studentName: string) => {
    const resolvedId = studentId || "";
    if (!resolvedId) return;
    const trimmed = mobileDraft.trim();
    setSavingMobileLoading(true);
    try {
      const res = await updateAdminStudentMobile(resolvedId, trimmed);
      const savedMobile = String(res?.mobile ?? trimmed).trim();
      setStudents((prev) =>
        prev.map((s) =>
          (s.id || s._id) === resolvedId
            ? { ...s, mobile: savedMobile, phone: savedMobile }
            : s
        )
      );
      setProfileStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, mobile: savedMobile, phone: savedMobile }
          : prev
      );
      setTargetStudent((prev) =>
        prev && (prev.id === resolvedId || prev._id === resolvedId)
          ? { ...prev, mobile: savedMobile, phone: savedMobile }
          : prev
      );
      setEditingMobileStudentId(null);
      showToast(savedMobile ? `Mobile number updated for ${studentName}` : `Mobile number cleared for ${studentName}`);
      await loadData(true);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update mobile number");
    } finally {
      setSavingMobileLoading(false);
    }
  };

  const handleExecuteDeleteStudent = async () => {
    if (!studentToDelete) return;
    const delId = studentToDelete.id || studentToDelete._id || "";
    const delName = studentToDelete.name;
    setDeletingStudentLoading(true);
    try {
      await deleteAdminStudent(delId);
      setStudents((prev) => prev.filter((s) => (s.id || s._id) !== delId));
      if (profileStudent && (profileStudent.id === delId || profileStudent._id === delId)) {
        setProfileStudent(null);
      }
      if (targetStudent && (targetStudent.id === delId || targetStudent._id === delId)) {
        setAssignModalOpen(false);
        setTargetStudent(null);
      }
      setStudentToDelete(null);
      showToast(`Deleted student "${delName}" and removed all database records`);
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete student");
    } finally {
      setDeletingStudentLoading(false);
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-[100] flex items-center gap-2 bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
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
            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-200/60 bg-white/80 backdrop-blur-md flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-2.5">
              {/* Compact Light-Morphic View Toggle */}
              <div className="flex items-center gap-2.5 flex-wrap min-w-0">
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

              {/* Right Tools: Search, Dropdowns & Refresh aligned cleanly without clipping */}
              <div className="flex flex-wrap items-center gap-2 w-full 2xl:w-auto 2xl:justify-end min-w-0">
                <div className="relative flex-1 sm:flex-none sm:w-52 xl:w-60 min-w-[160px] max-w-full">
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
                      <option value="Revoked">Revoked / Blocked</option>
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
                          <th className="py-3.5 px-3">Mobile Number</th>
                          <th className="py-3.5 px-3">Status</th>
                          <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/80">
                        {filteredStudents.map((s) => {
                          const avatarSrc = getStudentAvatar(s);
                          const initials = getStudentInitials(s.name);
                          const mainCourses = getStudentMainCourses(s, courses);
                          const subCourses = getStudentSubCourses(s, courses);

                          return (
                            <tr key={s.id} className="hover:bg-orange-50/25 transition-colors group">
                              {/* Student Profile Photo & Basic Identity (Click profile icon to open Devices, Learning Meter & Access Status) */}
                              <td className="py-4 pl-6 pr-3 align-middle">
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setProfileStudent(s)}
                                    className="relative shrink-0 rounded-full cursor-pointer hover:ring-2 hover:ring-[#FF5500]/40 transition-all focus:outline-none"
                                    title="Open Student Profile, Devices (1L + 1M), Learning Meter & Access Status"
                                  >
                                    {avatarSrc ? (
                                      /* eslint-disable-next-line @next/next/no-img-element */
                                      <img 
                                        src={avatarSrc} 
                                        alt={s.name} 
                                        className="w-10 h-10 rounded-full object-cover bg-white border-2 border-white shadow-xs ring-1 ring-slate-200"
                                        onError={(e) => {
                                          (e.target as HTMLElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <div className="w-10 h-10 rounded-full bg-white text-[#0F172A] border border-slate-200 font-extrabold text-xs flex items-center justify-center shadow-xs">
                                        {initials}
                                      </div>
                                    )}
                                    <span
                                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white rounded-full ${
                                        isStudentRevoked(s) ? "bg-red-500" : "bg-emerald-500"
                                      }`}
                                      title={isStudentRevoked(s) ? "Access Revoked" : "Active Student"}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setProfileStudent(s)}
                                    className="space-y-0.5 text-left cursor-pointer group/name"
                                    title="Click to open Student Profile, Devices (1L + 1M), Learning Meter & Access Status"
                                  >
                                    <p className="font-extrabold text-[#0F172A] group-hover/name:text-[#FF5500] transition-colors">
                                      {s.name}
                                    </p>
                                    <p className="text-[11px] text-[#64748B]">
                                      {s.email}
                                    </p>
                                  </button>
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

                              {/* Mobile Number */}
                              <td className="py-4 px-3 align-middle">
                                {(() => {
                                  const stuMobile = getStudentMobile(s);
                                  return stuMobile ? (
                                    <span className="px-2.5 py-1.5 bg-white border border-slate-200/80 text-[#0F172A] font-semibold text-[11px] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs">
                                      <Phone className="w-3 h-3 text-[#FF5500] shrink-0" />
                                      <span>{stuMobile}</span>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProfileStudent(s);
                                        setEditingMobileStudentId(s.id || s._id || "");
                                        setMobileDraft("");
                                      }}
                                      className="px-2.5 py-1 bg-white hover:border-[#FF5500]/40 hover:text-[#FF5500] border border-slate-200/80 text-slate-400 italic font-medium text-[11px] rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                                      title="Click to add student mobile number"
                                    >
                                      <Phone className="w-3 h-3 shrink-0" />
                                      <span>Not provided</span>
                                    </button>
                                  );
                                })()}
                              </td>

                              {/* Status */}
                              <td className="py-4 px-3 align-middle">
                                {(() => {
                                  const revoked = isStudentRevoked(s);
                                  const sid = s.id || s._id || "";
                                  const isUpdating = statusUpdatingId === sid;
                                  return (
                                    <button
                                      type="button"
                                      disabled={isUpdating}
                                      onClick={() => handleToggleStudentStatus(sid, s)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                                        !revoked
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70 hover:bg-emerald-100"
                                          : "bg-red-50 text-red-700 border border-red-200/70 hover:bg-red-100"
                                      }`}
                                      title={revoked ? "Click to restore login access" : "Click to revoke login access"}
                                    >
                                      {isUpdating ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <span className={`w-1.5 h-1.5 rounded-full ${!revoked ? "bg-emerald-500" : "bg-red-500"}`} />
                                      )}
                                      {isUpdating ? "Updating..." : revoked ? "Revoked" : "Active"}
                                    </button>
                                  );
                                })()}
                              </td>

                              {/* Action Buttons */}
                              <td className="py-4 pl-3 pr-6 text-right align-middle">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openAssignModal(s)}
                                    className="px-3.5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-xs hover:shadow active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                                    title="Add or assign courses without disturbing existing enrollments"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>{mainCourses.length > 0 ? "Add Course" : "Assign Course"}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setStudentToDelete(s)}
                                    className="p-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                    title={`Delete ${s.name}`}
                                    aria-label={`Delete ${s.name}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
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

      {/* FULL-SCREEN 3-PANE COURSE & SUB-COURSE ENROLLMENT WORKSPACE */}
      {assignModalOpen && targetStudent && (() => {
        const activeMainCourses = getStudentMainCourses(targetStudent, courses);
        const activeSubCourses = getStudentSubCourses(targetStudent, courses);
        const avatarSrc = getStudentAvatar(targetStudent);
        const initials = getStudentInitials(targetStudent.name);
        const filteredTracks = courseTracks.filter((t) => {
          const matchesSearch = !assignCourseSearch.trim() || t.name.toLowerCase().includes(assignCourseSearch.toLowerCase());
          const isEnrolled = activeMainCourses.some((amc) => amc.toLowerCase() === t.name.toLowerCase());
          const matchesFilter =
            trackFilter === "all" ||
            (trackFilter === "enrolled" && isEnrolled) ||
            (trackFilter === "available" && !isEnrolled);
          return matchesSearch && matchesFilter;
        });
        const filteredSubCourses = currentAvailableSubCourses.filter((f) => {
          const q = subCourseSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            f.name.toLowerCase().includes(q) ||
            (f.mentorName || "").toLowerCase().includes(q) ||
            (f.month || "").toLowerCase().includes(q)
          );
        });
        const activeTrackObj = courseTracks.find(
          (t) => t.name.toLowerCase() === selectedCourseName.toLowerCase()
        );
        const totalAvailableClasses = currentAvailableSubCourses.reduce(
          (sum, s) => sum + (s.classesCount || 0),
          0
        ) || (activeTrackObj?.totalClasses || 0);
        const selectedSubCoursesClasses = currentAvailableSubCourses
          .filter((s) => selectedBatches.some((b) => b.name.toLowerCase() === s.name.toLowerCase()))
          .reduce((sum, s) => sum + (s.classesCount || 0), 0);
        const totalSelectedCount = selectedBatches.length;
        const focusedSubCourse =
          currentAvailableSubCourses.find((s) => s.name.toLowerCase() === focusedSubCourseName.toLowerCase()) ||
          currentAvailableSubCourses[0] ||
          null;

        return (
          <div className="fixed inset-0 z-50 w-screen h-screen h-[100dvh] bg-white/95 backdrop-blur-2xl flex flex-col overflow-hidden divide-y divide-slate-200/80 animate-in fade-in duration-150">

            {/* Full-Screen Top Bar */}
            <div className="px-4 sm:px-6 lg:px-8 py-3.5 bg-white/80 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {avatarSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={avatarSrc} alt={targetStudent.name} className="w-10 h-10 rounded-full object-cover bg-white border border-slate-200 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white text-[#0F172A] border border-slate-200 font-bold text-xs flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-black tracking-tight truncate">
                      Course & Sub-Course Enrollment
                    </h3>
                    <span className="hidden sm:inline-flex px-2 py-0.5 border border-slate-200 rounded-md text-[10px] font-bold text-slate-600 uppercase">
                      {isStudentRevoked(targetStudent) ? "REVOKED" : "ACTIVE"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    <span className="font-semibold text-slate-800">{targetStudent.name}</span> · {targetStudent.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={statusUpdatingId === (targetStudent.id || targetStudent._id || "")}
                  onClick={() => handleToggleStudentStatus(targetStudent.id || targetStudent._id || "", targetStudent)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 ${
                    isStudentRevoked(targetStudent)
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-[#FF3B1F] hover:bg-[#E02E14] text-white"
                  }`}
                >
                  {statusUpdatingId === (targetStudent.id || targetStudent._id || "") ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isStudentRevoked(targetStudent) ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {statusUpdatingId === (targetStudent.id || targetStudent._id || "")
                      ? "Updating..."
                      : isStudentRevoked(targetStudent)
                      ? "Restore Access"
                      : "Revoke Access"}
                  </span>
                </button>
                {(targetStudent.boundDevices?.desktop || targetStudent.boundDevices?.mobile) && (
                  <button
                    type="button"
                    disabled={deviceUpdatingKey === `${targetStudent.id || targetStudent._id || ""}:all`}
                    onClick={() => handleResetDevice(targetStudent.id || targetStudent._id || "", "all", targetStudent.name)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white hover:border-[#FF3B1F] hover:text-[#FF3B1F] text-slate-700 border border-slate-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                    title="Unlink both laptop and mobile device locks"
                  >
                    {deviceUpdatingKey === `${targetStudent.id || targetStudent._id || ""}:all` ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Unlink className="w-3.5 h-3.5" />
                    )}
                    <span>Unlink Devices</span>
                  </button>
                )}
                {/* Quick Student Switcher */}
                {students.length > 1 && (
                  <select
                    aria-label="Switch student"
                    value={targetStudent.id || targetStudent._id || ""}
                    onChange={(e) => {
                      const nextStu = students.find((s) => (s.id || s._id) === e.target.value);
                      if (nextStu) openAssignModal(nextStu);
                    }}
                    className="hidden md:block max-w-[220px] px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-black outline-none focus:border-black cursor-pointer"
                  >
                    {students.map((s) => (
                      <option key={s.id || s._id || s.email} value={s.id || s._id || ""}>
                        {s.name} ({s.email})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-black hover:border-black/30 transition-colors cursor-pointer"
                  aria-label="Close workspace"
                >
                  <span className="hidden sm:inline text-[11px] text-slate-400">Esc</span>
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3-Pane Full-Screen Split Workspace */}
            <form
              onSubmit={handleAssignCourseSubmit}
              id="subcourse-assign-form"
              className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 overflow-hidden"
            >
              {/* PANE 1: Course Tracks */}
              <div className="lg:col-span-3 flex flex-col min-h-0 bg-slate-50/40">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      1. Course Tracks
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                      {filteredTracks.length}/{courseTracks.length}
                    </span>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search course tracks..."
                      value={assignCourseSearch}
                      onChange={(e) => setAssignCourseSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-black placeholder:text-slate-400 outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-1 text-[11px]">
                    {(["all", "enrolled", "available"] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setTrackFilter(tab)}
                        className={`px-2.5 py-1 rounded-lg font-semibold capitalize transition-colors cursor-pointer ${
                          trackFilter === tab
                            ? "bg-black text-white"
                            : "text-slate-500 hover:text-black hover:bg-black/5"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  {filteredTracks.map((track) => {
                    const isSelected = selectedCourseName.toLowerCase() === track.name.toLowerCase();
                    const isAlready = activeMainCourses.some((amc) => amc.toLowerCase() === track.name.toLowerCase());

                    return (
                      <button
                        key={track.id || track.name}
                        type="button"
                        onClick={() => handleCourseChange(track.name)}
                        className={`w-full text-left px-4 sm:px-5 py-3.5 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? "bg-black text-white"
                            : "hover:bg-black/[0.03] text-slate-800"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs font-extrabold truncate ${isSelected ? "text-white" : "text-black"}`}>
                              {track.name}
                            </span>
                            {isAlready && (
                              <span className={`text-[10px] font-semibold ${isSelected ? "text-white/70" : "text-slate-400"}`}>
                                · Enrolled
                              </span>
                            )}
                          </div>
                          <p className={`text-[11px] mt-0.5 tabular-nums ${isSelected ? "text-white/75" : "text-slate-500"}`}>
                            {track.subCourses.length} {track.subCourses.length === 1 ? "sub-course" : "sub-courses"} · {track.totalClasses} {track.totalClasses === 1 ? "class" : "classes"}
                          </p>
                        </div>
                        <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : "text-slate-300"}`} />
                      </button>
                    );
                  })}
                  {filteredTracks.length === 0 && (
                    <p className="py-10 text-center text-xs text-slate-400">No matching course tracks.</p>
                  )}
                </div>
              </div>

              {/* PANE 2: Sub-Courses & Class Counts */}
              <div className="lg:col-span-5 flex flex-col min-h-0 bg-white/70">
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        2. Sub-Courses · {selectedCourseName || "Track"}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {currentAvailableSubCourses.length} {currentAvailableSubCourses.length === 1 ? "sub-course" : "sub-courses"} · {totalAvailableClasses} total {totalAvailableClasses === 1 ? "class" : "classes"}
                      </span>
                    </div>
                    {currentAvailableSubCourses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedBatches.length === currentAvailableSubCourses.length) {
                            setSelectedBatches([]);
                          } else {
                            setSelectedBatches(currentAvailableSubCourses.map((f) => ({ name: f.name, folderId: f.id })));
                          }
                        }}
                        className="text-[11px] font-bold text-black hover:underline cursor-pointer shrink-0"
                      >
                        {selectedBatches.length === currentAvailableSubCourses.length ? "Clear All" : "Select All"}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter sub-courses or mentor..."
                      value={subCourseSearch}
                      onChange={(e) => setSubCourseSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-black placeholder:text-slate-400 outline-none focus:border-black transition-colors"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  {filteredSubCourses.length > 0 ? (
                    filteredSubCourses.map((f) => {
                      const isChecked = selectedBatches.some(
                        (b) => b.name.toLowerCase() === f.name.toLowerCase()
                      );
                      const isFocused = focusedSubCourse?.name.toLowerCase() === f.name.toLowerCase();

                      return (
                        <div
                          key={f.id || f.name}
                          onMouseEnter={() => setFocusedSubCourseName(f.name)}
                          className={`flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 transition-colors ${
                            isFocused ? "bg-slate-900/[0.04]" : "hover:bg-slate-50/70"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSubCourseBatch(f.name, f.id)}
                            className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                                isChecked
                                  ? "bg-black border-black text-white"
                                  : "bg-white border-slate-300 text-transparent"
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                            <div className="min-w-0">
                              <p className={`text-xs font-bold truncate ${isChecked ? "text-black" : "text-slate-700"}`}>
                                {f.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {f.mentorName || "Faculty"}
                                {f.month ? ` · ${f.month}` : ""}
                                {f.level ? ` · ${f.level}` : ""}
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setFocusedSubCourseName(f.name)}
                            className="text-[11px] font-bold text-slate-700 hover:text-black tabular-nums shrink-0 cursor-pointer"
                            title="Inspect classes"
                          >
                            {f.source === "batch" && f.classesCount === 0
                              ? `${f.studentCount ?? 0} ${f.studentCount === 1 ? "student" : "students"}`
                              : `${f.classesCount} ${f.classesCount === 1 ? "class" : "classes"}`}
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-10 text-center text-xs text-slate-400">
                      {currentAvailableSubCourses.length === 0
                        ? `No sub-courses found under ${selectedCourseName}.`
                        : "No sub-courses match your search."}
                    </div>
                  )}
                </div>
              </div>

              {/* PANE 3: Class Curriculum Inspector & Active Enrollments */}
              <div className="lg:col-span-4 flex flex-col min-h-0 bg-slate-50/30 divide-y divide-slate-200/80">
                {/* Sub-Course Class List Preview */}
                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/70 flex items-center justify-between gap-2 shrink-0">
                    <div className="min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        3. Classes Breakdown
                      </span>
                      <span className="text-xs font-bold text-black truncate block">
                        {focusedSubCourse ? focusedSubCourse.name : "Select a sub-course"}
                      </span>
                    </div>
                    {focusedSubCourse && (
                      <span className="text-[11px] font-bold text-slate-600 tabular-nums shrink-0">
                        {focusedSubCourse.classesCount} {focusedSubCourse.classesCount === 1 ? "class" : "classes"}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                    {focusedSubCourse && focusedSubCourse.classes.length > 0 ? (
                      focusedSubCourse.classes.map((cls, idx) => {
                        const clsKey = cls.id || `${focusedSubCourse.name}-${idx}`;
                        const resolvedTiming = cls.duration || detectedClassDurations[clsKey] || "Stream Ready";

                        return (
                          <div key={cls.id || `${cls.title}-${idx}`} className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-[11px] font-bold text-slate-400 tabular-nums w-5 shrink-0">
                                {String(cls.classNumber ?? idx + 1).padStart(2, "0")}
                              </span>
                              <span className="text-xs font-medium text-slate-800 truncate">
                                {cls.title}
                              </span>
                            </div>
                            <span className="text-[11px] font-medium text-slate-500 tabular-nums shrink-0">
                              {resolvedTiming}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-400">
                        {focusedSubCourse
                          ? "No classes uploaded in this sub-course yet."
                          : "Hover or click a sub-course to inspect its classes."}
                      </div>
                    )}
                  </div>
                </div>

                {/* Active Student Enrollments */}
                <div className="max-h-[40%] min-h-[140px] flex flex-col bg-white/60">
                  <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/70 flex items-center justify-between shrink-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Active Enrollments ({activeMainCourses.length})
                    </span>
                    <span className="text-[11px] text-slate-400">Revoke anytime</span>
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                    {activeMainCourses.length > 0 ? (
                      activeMainCourses.map((cName, idx) => {
                        const batchDisplay = activeSubCourses[idx] || activeSubCourses[0] || "";
                        const isRevoking = revokingCourse === cName;

                        return (
                          <div key={cName} className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-black truncate">{cName}</p>
                              {batchDisplay && (
                                <p className="text-[11px] text-slate-500 truncate">{batchDisplay}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRevokeCourse(cName)}
                              disabled={isRevoking}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                              title={`Revoke ${cName}`}
                            >
                              {isRevoking ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <p className="p-5 text-center text-xs text-slate-400">
                        No courses currently assigned to this student.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </form>

            {/* Full-Screen Bottom Action Bar */}
            <div className="px-4 sm:px-6 lg:px-8 py-3.5 bg-white/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div className="text-xs text-slate-500 tabular-nums">
                Ready to assign:{" "}
                <strong className="text-black">{selectedCourseName || "None"}</strong>
                {" · "}
                <span className="font-semibold text-slate-800">
                  {totalSelectedCount} {totalSelectedCount === 1 ? "sub-course" : "sub-courses"}
                </span>
                {" · "}
                <span className="font-semibold text-slate-800">
                  {selectedSubCoursesClasses} {selectedSubCoursesClasses === 1 ? "class" : "classes"}
                </span>
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssignModalOpen(false)}
                  className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="subcourse-assign-form"
                  disabled={assigningLoading || totalSelectedCount === 0}
                  className="px-6 py-2 bg-black hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {assigningLoading ? "Assigning..." : "Assign Course"}
                </button>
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

      {/* STUDENT PROFILE POPUP MODAL (Clean Pure White UI - Opens when clicking student profile icon) */}
      {profileStudent && (() => {
        const sid = profileStudent.id || profileStudent._id || "";
        const avatarSrc = getStudentAvatar(profileStudent);
        const initials = getStudentInitials(profileStudent.name);
        const revoked = isStudentRevoked(profileStudent);
        const mainCourses = getStudentMainCourses(profileStudent, courses);
        const subCourses = getStudentSubCourses(profileStudent, courses);
        const desktopSlot = profileStudent.boundDevices?.desktop || null;
        const mobileSlot = profileStudent.boundDevices?.mobile || null;
        const isStatusUpdating = statusUpdatingId === sid;
        const isDesktopUpdating = deviceUpdatingKey === `${sid}:desktop` || deviceUpdatingKey === `${sid}:all`;
        const isMobileUpdating = deviceUpdatingKey === `${sid}:mobile` || deviceUpdatingKey === `${sid}:all`;
        const isAnyDeviceUpdating = deviceUpdatingKey === `${sid}:all`;

        return (
          <div
            onClick={() => setProfileStudent(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-150"
            >
              {/* Clean Pure White Header */}
              <div className="px-6 py-5 bg-white border-b border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {avatarSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarSrc}
                      alt={profileStudent.name}
                      className="w-12 h-12 rounded-full object-cover bg-white border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white text-[#0F172A] border border-slate-200 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-[#0F172A] truncate">
                      {profileStudent.name}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">{profileStudent.email}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Registered {formatRegistrationDate(profileStudent)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileStudent(null);
                    setEditingMobileStudentId(null);
                  }}
                  className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer shrink-0"
                  aria-label="Close student profile"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body: Clean Flat White Rows Separated by Hairline Dividers */}
              <div className="bg-white divide-y divide-slate-100 max-h-[75vh] overflow-y-auto custom-scrollbar">
                {/* 0. MOBILE NUMBER */}
                <div className="px-6 py-4 bg-white flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Mobile Number
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Student contact number stored in database
                    </p>
                  </div>
                  {editingMobileStudentId === sid ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={mobileDraft}
                        onChange={(e) => setMobileDraft(e.target.value)}
                        className="h-8.5 px-3 bg-white border border-slate-200 focus:border-[#FF5500] rounded-lg text-xs font-semibold text-[#0F172A] outline-none w-44"
                      />
                      <button
                        type="button"
                        disabled={savingMobileLoading}
                        onClick={() => handleSaveStudentMobile(sid, profileStudent.name)}
                        className="px-3 py-1.5 rounded-lg bg-[#FF5500] hover:bg-[#E04604] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        {savingMobileLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingMobileLoading}
                        onClick={() => setEditingMobileStudentId(null)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-[11px] font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span>{getStudentMobile(profileStudent) || "Not provided"}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMobileStudentId(sid);
                          setMobileDraft(getStudentMobile(profileStudent));
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#FF5500] hover:text-[#FF5500] text-slate-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{getStudentMobile(profileStudent) ? "Edit" : "Add"}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 1. ACCESS STATUS */}
                <div className="px-6 py-4 bg-white flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Access Status
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Controls whether student can sign into the portal
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border ${
                        !revoked
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      {!revoked ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <ShieldOff className="w-3.5 h-3.5 text-red-600" />
                      )}
                      <span>{revoked ? "Revoked" : "Active"}</span>
                    </span>

                    <button
                      type="button"
                      disabled={isStatusUpdating}
                      onClick={() => handleToggleStudentStatus(sid, profileStudent)}
                      className={`px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs disabled:opacity-60 ${
                        revoked
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-[#FF3B1F] hover:bg-[#E02E14] text-white"
                      }`}
                    >
                      {isStatusUpdating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : revoked ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <X className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isStatusUpdating
                          ? revoked
                            ? "Restoring..."
                            : "Revoking..."
                          : revoked
                          ? "RESTORE ACCESS"
                          : "REVOKE ACCESS"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 2. SECURITY PAIRING · DEVICES (1L + 1M) */}
                <div className="px-6 py-4 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Devices (1L + 1M) · Security Pairing
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Strictly 1 Laptop &amp; 1 Mobile device per student
                      </p>
                    </div>
                    {(desktopSlot || mobileSlot) && (
                      <button
                        type="button"
                        disabled={isAnyDeviceUpdating}
                        onClick={() => handleResetDevice(sid, "all", profileStudent.name)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#FF3B1F] hover:text-[#FF3B1F] text-slate-600 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
                      >
                        {isAnyDeviceUpdating ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Unlink className="w-3.5 h-3.5" />
                        )}
                        <span>{isAnyDeviceUpdating ? "Unlinking All..." : "Unlink All"}</span>
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 border-t border-slate-100">
                    {/* Laptop Slot Row */}
                    <div className="py-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                          <Laptop className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A]">Laptop / Desktop</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {desktopSlot ? desktopSlot.deviceName : "No laptop linked"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {desktopSlot ? (
                          <>
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5">
                              <Monitor className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Linked</span>
                            </span>
                            <button
                              type="button"
                              disabled={isDesktopUpdating}
                              onClick={() => handleResetDevice(sid, "desktop", profileStudent.name)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#FF3B1F] hover:bg-[#E02E14] text-white text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs disabled:opacity-60"
                            >
                              {isDesktopUpdating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <X className="w-3.5 h-3.5" />
                              )}
                              <span>{isDesktopUpdating ? "Unlinking..." : "UNLINK DEVICE"}</span>
                            </button>
                          </>
                        ) : (
                          <span className="px-3.5 py-1.5 rounded-lg bg-white text-slate-400 border border-slate-200 text-[11px] font-bold uppercase tracking-wide inline-flex items-center gap-1.5">
                            <Monitor className="w-3.5 h-3.5" />
                            <span>UNPAIRED</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mobile Slot Row */}
                    <div className="py-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A]">Mobile Device</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {mobileSlot ? mobileSlot.deviceName : "No mobile linked"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {mobileSlot ? (
                          <>
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5">
                              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Linked</span>
                            </span>
                            <button
                              type="button"
                              disabled={isMobileUpdating}
                              onClick={() => handleResetDevice(sid, "mobile", profileStudent.name)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#FF3B1F] hover:bg-[#E02E14] text-white text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs disabled:opacity-60"
                            >
                              {isMobileUpdating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <X className="w-3.5 h-3.5" />
                              )}
                              <span>{isMobileUpdating ? "Unlinking..." : "UNLINK DEVICE"}</span>
                            </button>
                          </>
                        ) : (
                          <span className="px-3.5 py-1.5 rounded-lg bg-white text-slate-400 border border-slate-200 text-[11px] font-bold uppercase tracking-wide inline-flex items-center gap-1.5">
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>UNPAIRED</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. LEARNING METER & ENROLLMENTS */}
                <div className="px-6 py-4 bg-white space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Learning Meter
                    </p>
                    <span className="text-sm font-extrabold text-[#0F172A]">
                      {formatLearningHours(profileStudent.learningHours)} hrs
                    </span>
                  </div>
                  <div className="w-full bg-orange-100/70 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#FF5500] h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(4, ((profileStudent.learningHours || 0) / 100) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {mainCourses.map((cName) => (
                      <span
                        key={cName}
                        className="px-2.5 py-1 bg-white border border-orange-200 text-[#C2410C] font-semibold text-[11px] rounded-lg"
                      >
                        {cName}
                      </span>
                    ))}
                    {subCourses.map((bName) => (
                      <span
                        key={bName}
                        className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-semibold text-[11px] rounded-lg"
                      >
                        {bName}
                      </span>
                    ))}
                    {mainCourses.length === 0 && subCourses.length === 0 && (
                      <span className="text-xs text-slate-400 italic">No courses assigned yet</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Clean Pure White Footer Actions */}
              <div className="px-6 py-4 bg-white border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const st = profileStudent;
                    setProfileStudent(null);
                    setStudentToDelete(st);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const st = profileStudent;
                    setProfileStudent(null);
                    openAssignModal(st);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{mainCourses.length > 0 ? "Manage Courses" : "Assign Course"}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* CONFIRM DELETE STUDENT MODAL */}
      {studentToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full overflow-hidden p-6 text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Delete Student Account?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete <strong>{studentToDelete.name}</strong> ({studentToDelete.email})?
              </p>
              <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5 mt-2.5">
                This will permanently remove the student, their course enrollments, device locks, and learning history from the database.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingStudentLoading}
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingStudentLoading}
                onClick={handleExecuteDeleteStudent}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {deletingStudentLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Yes, Delete Student</span>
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
