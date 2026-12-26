/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import CustomLmsVideoPlayer, { formatTimeMMSS } from "@/components/CustomLmsVideoPlayer";
import { 
  getAdminCoursesCatalog, 
  createAdminCourse,
  deleteAdminCourse,
  addCourseMentorFolder,
  updateCourseMentorFolder,
  deleteCourseMentorFolder,
  addCourseClass,
  updateCourseClass,
  deleteCourseClass
} from "@/lib/api";
import { 
  Folder, 
  Plus, 
  Video, 
  Trash2, 
  BookOpen,
  Play, 
  X, 
  Edit2,
  ArrowLeft,
  Search,
  CheckCircle2,
  Upload,
  Clock,
  Zap,
  FileText,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  ListVideo,
  Download,
  Loader2
} from "lucide-react";

export const COVER_PRESETS = [
  {
    name: "Java Masterclass",
    title: "JAVA FULLSTACK MASTERCLASS",
    cat: "Software Development",
    mentor: "Dr. Sarah Chen",
    price: "4999",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
    desc: "Complete Java enterprise development with Spring Boot, Microservices, Hibernate, and AWS deployment."
  },
  {
    name: "Python & AI/ML",
    title: "PYTHON & ARTIFICIAL INTELLIGENCE",
    cat: "Data Science & AI",
    mentor: "Dr. Sarah Chen",
    price: "4999",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
    desc: "End-to-end Python programming, data analytics with pandas, machine learning algorithms, and deep learning."
  },
  {
    name: "Web Development",
    title: "WEB DEVELOPMENT (MERN & NEXT.JS)",
    cat: "Software Development",
    mentor: "Lead Full-Stack Mentor",
    price: "4999",
    image: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&auto=format&fit=crop&q=80",
    desc: "Modern full-stack web applications with React, Next.js, Node.js, MongoDB, and Tailwind CSS."
  },
  {
    name: "Cloud & DevOps",
    title: "CLOUD ARCHITECTURE & DEVOPS",
    cat: "Cloud & DevOps",
    mentor: "Senior Cloud Architect",
    price: "5999",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
    desc: "Master Docker, Kubernetes, AWS, Terraform, and CI/CD pipelines for production-ready infrastructure."
  },
  {
    name: "Data Science",
    title: "DATA SCIENCE & ANALYTICS",
    cat: "Data Science & AI",
    mentor: "Dr. Sarah Chen",
    price: "4499",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80",
    desc: "Statistical analysis, data visualization, predictive modeling, and SQL data warehousing."
  },
  {
    name: "Cybersecurity",
    title: "CYBERSECURITY & ETHICAL HACKING",
    cat: "Cybersecurity",
    mentor: "Security Ops Lead",
    price: "5499",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80",
    desc: "Network security, vulnerability assessment, penetration testing, and digital forensics."
  }
];

export const getCourseCover = (course?: CourseCatalogItem | null) => {
  if (!course) return COVER_PRESETS[0].image;
  if (course.thumbnail && course.thumbnail.startsWith("http")) return course.thumbnail;
  if (course.thumbnail && course.thumbnail.startsWith("data:image")) return course.thumbnail;
  const t = (course.title || course.name || "").toLowerCase();
  if (t.includes("java")) return COVER_PRESETS[0].image;
  if (t.includes("python") || t.includes("ai") || t.includes("machine")) return COVER_PRESETS[1].image;
  if (t.includes("web") || t.includes("next") || t.includes("react") || t.includes("mern")) return COVER_PRESETS[2].image;
  if (t.includes("cloud") || t.includes("devops") || t.includes("aws")) return COVER_PRESETS[3].image;
  if (t.includes("data") || t.includes("sql")) return COVER_PRESETS[4].image;
  if (t.includes("security") || t.includes("cyber") || t.includes("hack")) return COVER_PRESETS[5].image;
  return COVER_PRESETS[2].image;
};

export function extractGoogleDriveId(input?: string): { 
  fileId?: string; 
  isDrive: boolean; 
  embedUrl?: string; 
  streamUrl?: string; 
  isYouTube?: boolean; 
} {
  if (!input || !input.trim()) return { isDrive: false };
  const trimmed = input.trim();

  // YouTube match
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return {
      fileId: ytMatch[1],
      isDrive: false,
      isYouTube: true,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&autoplay=1`
    };
  }

  // Google Drive: /file/d/{id}
  const matchD = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
  if (matchD && matchD[1]) {
    const fileId = matchD[1];
    return {
      fileId,
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${fileId}`
    };
  }

  // Google Drive: ?id={id} or &id={id}
  const matchId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
  if (matchId && matchId[1]) {
    const fileId = matchId[1];
    return {
      fileId,
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${fileId}`
    };
  }

  // Raw Google Drive file ID
  if (/^[a-zA-Z0-9_-]{20,80}$/.test(trimmed)) {
    return {
      fileId: trimmed,
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${trimmed}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${trimmed}`
    };
  }

  return { isDrive: false, embedUrl: trimmed, streamUrl: trimmed };
}

export function formatDurationSeconds(sec: number): string {
  if (!sec || isNaN(sec) || !isFinite(sec) || sec <= 0) return '';
  return formatTimeMMSS(sec);
}

export function autoDetectVideoDuration(url: string, callback: (durationStr: string) => void) {
  if (!url || typeof window === 'undefined') return;
  const parsed = extractGoogleDriveId(url);
  const targetUrl = parsed.streamUrl || (parsed.isDrive ? `https://drive.google.com/uc?export=download&id=${parsed.fileId}` : url);
  if (!targetUrl || targetUrl.includes('/preview') || parsed.isYouTube) return;

  try {
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.crossOrigin = 'anonymous';
    tempVideo.src = targetUrl;
    
    const handleLoaded = () => {
      if (tempVideo.duration === Infinity) {
        tempVideo.currentTime = 1e101;
        const onSeeked = () => {
          tempVideo.removeEventListener('seeked', onSeeked);
          if (Number.isFinite(tempVideo.duration) && tempVideo.duration > 0) {
            callback(formatTimeMMSS(tempVideo.duration));
          }
          tempVideo.remove();
        };
        tempVideo.addEventListener('seeked', onSeeked);
      } else if (tempVideo.duration && Number.isFinite(tempVideo.duration) && tempVideo.duration > 0) {
        callback(formatTimeMMSS(tempVideo.duration));
        tempVideo.remove();
      }
    };

    tempVideo.onloadedmetadata = handleLoaded;
    tempVideo.onerror = () => {
      tempVideo.remove();
    };

    setTimeout(() => {
      tempVideo.remove();
    }, 7000);
  } catch {
    // ignore
  }
}

interface ClassItem {
  id: string;
  classNumber?: number;
  order?: number;
  title: string;
  duration?: string;
  description?: string;
  videoUrl?: string;
  driveUrl?: string;
  driveFileId?: string;
  notes?: string;
  notesPdfUrl?: string;
  notesPdfName?: string;
  resourceUrl?: string;
  status?: string;
  date?: string;
  createdAt?: number;
}

interface FolderItem {
  id: string;
  name: string;
  mentorName?: string;
  mentorEmail?: string;
  month?: string;
  price?: number;
  category?: string;
  description?: string;
  thumbnail?: string;
  level?: string;
  driveFolderUrl?: string;
  driveFolderId?: string;
  classes?: ClassItem[];
  assignedStudentEmails?: string[];
  assignedStudentIds?: string[];
  createdAt?: number;
  rating?: number;
  ratingsCount?: number;
}

interface CourseCatalogItem {
  id?: string;
  _id?: string;
  title?: string;
  name?: string;
  code?: string;
  instructor?: string;
  mentor?: string;
  assignedMentorName?: string;
  description?: string;
  category?: string;
  level?: string;
  price?: number;
  enrolledCount?: number;
  status?: string;
  thumbnail?: string;
  mentorFolders?: FolderItem[];
  rating?: number;
  ratingsCount?: number;
  createdAt?: number;
  updatedAt?: number;
}

export default function AdminCoursesPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [courses, setCourses] = useState<CourseCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Active viewing/drill-down course ID (null = showing all courses minimalist tracks)
  const [drillDownCourseId, setDrillDownCourseId] = useState<string | null>(null);

  // Active selected sub-course folder ID (null = showing sub-courses table Image 5; non-null = showing Image 3 workspace)
  const [activeSubCourseFolderId, setActiveSubCourseFolderId] = useState<string | null>(null);

  // Search & category filters for main view
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Create Sub-Course / Course Modal State (Image 2)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createCategory, setCreateCategory] = useState("");
  const [createLevel, setCreateLevel] = useState("Intermediate");
  const [createPrice, setCreatePrice] = useState("4999");
  const [createMentor, setCreateMentor] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createThumbnail, setCreateThumbnail] = useState(COVER_PRESETS[0].image);
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // Hidden file input refs for Photo Upload
  const createPhotoInputRef = useRef<HTMLInputElement>(null);
  const subPhotoInputRef = useRef<HTMLInputElement>(null);

  // Edit Sub-Course State (Image 3 Left Column)
  const [editSubName, setEditSubName] = useState("");
  const [editSubDesc, setEditSubDesc] = useState("");
  const [editSubCategory, setEditSubCategory] = useState("");
  const [editSubPrice, setEditSubPrice] = useState("");
  const [editSubMentor, setEditSubMentor] = useState("");
  const [editSubThumbnail, setEditSubThumbnail] = useState("");
  const [isSavingSubCourse, setIsSavingSubCourse] = useState(false);

  // Add Lesson Modal State (Image 4)
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonDuration, setLessonDuration] = useState("");
  const [lessonNotes, setLessonNotes] = useState("");
  const [lessonNotesPdfUrl, setLessonNotesPdfUrl] = useState("");
  const [lessonNotesPdfName, setLessonNotesPdfName] = useState("");
  const [isUploadingLessonPdf, setIsUploadingLessonPdf] = useState(false);
  const addLessonPdfInputRef = useRef<HTMLInputElement>(null);
  const [lessonResourceUrl, setLessonResourceUrl] = useState("");
  const [lessonOrder, setLessonOrder] = useState("0");
  const [isSavingLesson, setIsSavingLesson] = useState(false);

  // Edit Lesson Modal State
  const [editingLesson, setEditingLesson] = useState<ClassItem | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState("");
  const [editLessonDesc, setEditLessonDesc] = useState("");
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState("");
  const [editLessonDuration, setEditLessonDuration] = useState("");
  const [editLessonNotes, setEditLessonNotes] = useState("");
  const [editLessonNotesPdfUrl, setEditLessonNotesPdfUrl] = useState("");
  const [editLessonNotesPdfName, setEditLessonNotesPdfName] = useState("");
  const [isUploadingEditLessonPdf, setIsUploadingEditLessonPdf] = useState(false);
  const editLessonPdfInputRef = useRef<HTMLInputElement>(null);
  const [editLessonResourceUrl, setEditLessonResourceUrl] = useState("");
  const [editLessonOrder, setEditLessonOrder] = useState("0");
  const [isSavingEditLesson, setIsSavingEditLesson] = useState(false);

  // Video preview modal
  const [previewClass, setPreviewClass] = useState<ClassItem | null>(null);
  const [playerTab, setPlayerTab] = useState<"overview" | "notes" | "resources" | "playlist">("overview");
  const [liveDetectedDuration, setLiveDetectedDuration] = useState("");
  const [detectedDurations, setDetectedDurations] = useState<Record<string, string>>({});
  const [copiedNotes, setCopiedNotes] = useState(false);

  // Auto-detect duration when adding lesson video URL
  useEffect(() => {
    if (lessonVideoUrl) {
      autoDetectVideoDuration(lessonVideoUrl, (dur) => {
        setLessonDuration(dur);
      });
    }
  }, [lessonVideoUrl]);

  // Auto-detect duration when editing lesson video URL
  useEffect(() => {
    if (editLessonVideoUrl) {
      autoDetectVideoDuration(editLessonVideoUrl, (dur) => {
        if (!editLessonDuration || editLessonDuration === "45 mins") {
          setEditLessonDuration(dur);
        }
      });
    }
  }, [editLessonVideoUrl, editLessonDuration]);

  interface MentorOption {
    name: string;
    email?: string;
  }

  // Mentors list fetched dynamically from Mentor Access (no dummy data)
  const [mentorOptions, setMentorOptions] = useState<MentorOption[]>([]);

  useEffect(() => {
    let ignore = false;
    const fetchMentors = async () => {
      try {
        const [onboardingRes, usersRes] = await Promise.allSettled([
          fetch("/api/admin/mentors/onboarding").then((r) => (r.ok ? r.json() : [])),
          fetch("/api/admin/users/all?role=MENTOR").then((r) => (r.ok ? r.json() : [])),
        ]);

        if (ignore) return;

        const list: MentorOption[] = [];
        const seen = new Set<string>();

        if (onboardingRes.status === "fulfilled" && Array.isArray(onboardingRes.value)) {
          onboardingRes.value.forEach((m: { displayName?: string; name?: string; contactEmail?: string; email?: string }) => {
            const name = (m.displayName || m.name || "").trim();
            const email = (m.contactEmail || m.email || "").trim().toLowerCase();
            if (name && !seen.has(name.toLowerCase())) {
              seen.add(name.toLowerCase());
              list.push({ name, email });
            }
          });
        }

        if (usersRes.status === "fulfilled" && Array.isArray(usersRes.value)) {
          usersRes.value.forEach((u: { name?: string; email?: string }) => {
            const name = (u.name || "").trim();
            const email = (u.email || "").trim().toLowerCase();
            if (name && !seen.has(name.toLowerCase())) {
              seen.add(name.toLowerCase());
              list.push({ name, email });
            }
          });
        }

        setMentorOptions(list);
        if (list.length > 0) {
          setCreateMentor((prev) => prev || list[0].name);
        }
      } catch (err) {
        console.warn("Could not load mentor profiles:", err);
      }
    };

    fetchMentors();
    return () => {
      ignore = true;
    };
  }, []);

  const loadCourses = useCallback(async () => {
    try {
      const data = await getAdminCoursesCatalog();
      setCourses(data);
    } catch (err) {
      console.error("Failed to load catalog courses:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    getAdminCoursesCatalog()
      .then((data) => {
        if (!ignore) {
          setCourses(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load catalog courses:", err);
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const activeDrillDownCourse = useMemo(() => {
    if (!drillDownCourseId) return null;
    return courses.find((c: CourseCatalogItem) => (c.id || c._id) === drillDownCourseId) || null;
  }, [courses, drillDownCourseId]);

  const activeSubCourse = useMemo(() => {
    if (!activeDrillDownCourse || !activeSubCourseFolderId) return null;
    return activeDrillDownCourse.mentorFolders?.find((f: FolderItem) => f.id === activeSubCourseFolderId) || null;
  }, [activeDrillDownCourse, activeSubCourseFolderId]);

  // Auto-detect durations of classes when activeSubCourse changes
  useEffect(() => {
    if (!activeSubCourse?.classes) return;
    activeSubCourse.classes.forEach((cls: ClassItem) => {
      if ((!cls.duration || cls.duration === "45 mins") && (cls.videoUrl || cls.driveFileId)) {
        const parsed = extractGoogleDriveId(cls.videoUrl || cls.driveUrl || "");
        const targetUrl = parsed.streamUrl || (cls.driveFileId ? `https://drive.google.com/uc?export=download&id=${cls.driveFileId}` : cls.videoUrl || "");
        if (targetUrl && !targetUrl.includes("/preview")) {
          autoDetectVideoDuration(targetUrl, (dur) => {
            setDetectedDurations((prev) => ({ ...prev, [cls.id]: dur }));
          });
        }
      }
    });
  }, [activeSubCourse?.classes]);

  const getLmsVideoSrc = useCallback((cls: ClassItem) => {
    const fileId = cls.driveFileId || extractGoogleDriveId(cls.videoUrl || cls.driveUrl || "").fileId;
    if (fileId) {
      return `/api/video-stream?id=${fileId}`;
    }
    if (cls.videoUrl) {
      if (cls.videoUrl.includes("drive.google.com")) {
        return `/api/video-stream?url=${encodeURIComponent(cls.videoUrl)}`;
      }
      return cls.videoUrl;
    }
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
  }, []);

  const handleCopyNotes = useCallback((text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 2000);
  }, []);

  // Open Preview Modal cleanly without triggering synchronous effect renders
  const handleOpenPreview = useCallback((cls: ClassItem) => {
    setPlayerTab("overview");
    setLiveDetectedDuration(cls.duration && cls.duration !== "45 mins" ? cls.duration : "");
    setPreviewClass(cls);
    const parsed = extractGoogleDriveId(cls.videoUrl || cls.driveUrl || "");
    const targetUrl = parsed.streamUrl || (cls.driveFileId ? `https://drive.google.com/uc?export=download&id=${cls.driveFileId}` : cls.videoUrl || "");
    if (targetUrl && !targetUrl.includes("/preview")) {
      autoDetectVideoDuration(targetUrl, (dur) => {
        setLiveDetectedDuration(dur);
      });
    }
  }, []);

  // Populate Sub-Course edit form when a sub-course is chosen
  const handleSelectSubCourse = useCallback((folder: FolderItem) => {
    setActiveSubCourseFolderId(folder.id);
    setEditSubName(folder.name || "");
    setEditSubDesc(folder.description || "");
    setEditSubCategory(
      folder.category ||
      activeDrillDownCourse?.title ||
      activeDrillDownCourse?.name ||
      "JAVA"
    );
    setEditSubPrice(folder.price !== undefined ? String(folder.price) : "6999");
    setEditSubMentor(
      folder.mentorName ||
      activeDrillDownCourse?.assignedMentorName ||
      activeDrillDownCourse?.instructor ||
      ""
    );
    setEditSubThumbnail(
      folder.thumbnail ||
      (activeDrillDownCourse ? getCourseCover(activeDrillDownCourse) : "https://www.geonixa.com")
    );
  }, [activeDrillDownCourse]);

  // File upload to base64 Data URL (images)
  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setter(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Upload Class Notes PDF file to MongoDB-persisted /api/mentor/upload
  const handlePdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setUrl: (url: string) => void,
    setName: (name: string) => void,
    setUploading: (v: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("Please select a valid PDF (.pdf) file for class notes.");
      e.target.value = "";
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      alert("PDF file size must be 12 MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch("/api/mentor/upload", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || "Failed to upload PDF");
      }
      setUrl(data.url);
      setName(data.fileName || file.name);
    } catch (err: unknown) {
      console.error("PDF upload error:", err);
      alert(err instanceof Error ? err.message : "Failed to upload PDF notes");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // Filtered courses based on search & category (minimalist main courses)
  const filteredCourses = useMemo(() => {
    return courses.filter((c: CourseCatalogItem) => {
      const titleMatch = (c.name || c.title || "").toLowerCase().includes(searchQuery.toLowerCase());
      const catMatch = selectedCategory === "All" || c.category === selectedCategory;
      return titleMatch && catMatch;
    });
  }, [courses, searchQuery, selectedCategory]);


  // Open Create Course/Sub-Course Modal (Image 1 pattern)
  const handleOpenCreateModal = () => {
    if (activeDrillDownCourse) {
      // For sub-course: Course / Category automatically takes from the active main course (e.g. JAVA)!
      const trackCat = activeDrillDownCourse.category || activeDrillDownCourse.title || activeDrillDownCourse.name || "JAVA";
      setCreateCategory(trackCat);
      setCreateTitle("");
      setCreateLevel("Intermediate");
      setCreatePrice("4999");
      setCreateMentor(activeDrillDownCourse.assignedMentorName || activeDrillDownCourse.instructor || (mentorOptions[0]?.name || ""));
      setCreateDescription("");
      setCreateThumbnail(getCourseCover(activeDrillDownCourse));
    } else {
      setCreateCategory("");
      setCreateTitle("");
      setCreateLevel("Intermediate");
      setCreatePrice("0");
      setCreateMentor("Course Faculty");
      setCreateDescription("");
      setCreateThumbnail(COVER_PRESETS[0]?.image || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80");
    }
    setShowCreateModal(true);
  };

  // Submit Create Course / Sub-Course (Image 1 pattern)
  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createTitle.trim()) {
      alert("Please provide a course title.");
      return;
    }

    setIsCreatingCourse(true);
    try {
      if (activeDrillDownCourse) {
        // Create as Sub-Course under the active main track
        const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
        if (!courseId) throw new Error("Active course ID not found");

        const targetCat = (createCategory.trim() || activeDrillDownCourse.category || activeDrillDownCourse.title || "JAVA").trim();

        const selectedMentorObj = mentorOptions.find((m) => m.name === createMentor.trim());
        const mentorEmail = selectedMentorObj?.email || "";

        const res = await addCourseMentorFolder(courseId, {
          folderName: createTitle.trim(),
          name: createTitle.trim(),
          title: createTitle.trim(),
          mentorName: createMentor.trim() || activeDrillDownCourse.instructor || (mentorOptions[0]?.name || "Assigned Mentor"),
          mentorEmail: mentorEmail,
          month: new Date().toLocaleString("en-US", { month: "long", year: "numeric" }),
          price: parseFloat(createPrice) || 4999,
          level: createLevel,
          category: targetCat,
          description: createDescription.trim(),
          thumbnail: createThumbnail.trim()
        });

        setShowCreateModal(false);
        await loadCourses();
        if (res?.folder) {
          handleSelectSubCourse(res.folder);
        }
      } else {
        // Create as New Main Track (Title, Category, Level, Cover Image)
        const targetTitle = createTitle.trim();
        const targetCat = createCategory.trim() || targetTitle;
        const targetThumb = createThumbnail.trim() || COVER_PRESETS[0]?.image || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80";

        const created = await createAdminCourse({
          name: targetTitle,
          title: targetTitle,
          category: targetCat,
          level: createLevel,
          price: 0,
          instructor: "Course Faculty",
          assignedMentorName: "Course Faculty",
          description: `Main course reference track for ${targetTitle}.`,
          thumbnail: targetThumb,
          status: "Published",
          mentorFolders: []
        });

        setShowCreateModal(false);
        await loadCourses();
        alert(`Main Course Track "${targetTitle}" created successfully!`);
        const newId = created?.id || created?._id;
        if (newId) {
          setDrillDownCourseId(newId);
          setActiveSubCourseFolderId(null);
        }
      }
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to create course");
    } finally {
      setIsCreatingCourse(false);
    }
  };

  // Save changes to Sub-Course (Image 3 Left Column)
  const handleSaveSubCourseChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrillDownCourse || !activeSubCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    setIsSavingSubCourse(true);
    try {
      const selectedMentorObj = mentorOptions.find((m) => m.name.toLowerCase() === editSubMentor.trim().toLowerCase());
      const mentorEmail = selectedMentorObj?.email || "";

      await updateCourseMentorFolder(courseId, {
        folderId: activeSubCourse.id,
        folderName: editSubName.trim(),
        name: editSubName.trim(),
        title: editSubName.trim(),
        description: editSubDesc.trim(),
        category: editSubCategory.trim(),
        price: parseFloat(editSubPrice) || 0,
        thumbnail: editSubThumbnail.trim(),
        mentorName: editSubMentor.trim(),
        mentorEmail: mentorEmail,
      });
      await loadCourses();
      alert(`Course details for "${editSubName.trim()}" saved successfully!`);
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to save course changes");
    } finally {
      setIsSavingSubCourse(false);
    }
  };

  // Delete Sub-Course (Folder) only - Preserves Main Course Container
  const handleDeleteSubCourse = async (folderId: string, folderName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!activeDrillDownCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    if (!confirm(`Are you sure you want to delete Sub-Course "${folderName}"?\n\nThe parent main course track ("${activeDrillDownCourse.title || activeDrillDownCourse.name}") will remain completely safe.`)) return;

    try {
      await deleteCourseMentorFolder(courseId, folderId);
      alert(`Sub-Course "${folderName}" deleted successfully!`);
      if (activeSubCourseFolderId === folderId) {
        setActiveSubCourseFolderId(null);
      }
      await loadCourses();
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to delete sub-course");
    }
  };

  // Delete Main Course Container
  const handleDeleteMainCourse = async (courseId: string, courseTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!courseId) return;
    if (!confirm(`Are you sure you want to delete the Main Course track "${courseTitle}" and all its sub-courses?`)) return;

    try {
      await deleteAdminCourse(courseId);
      alert(`Main Course Track "${courseTitle}" deleted successfully!`);
      if (drillDownCourseId === courseId) {
        setDrillDownCourseId(null);
        setActiveSubCourseFolderId(null);
      }
      await loadCourses();
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to delete course track");
    }
  };

  // Open Add Lesson Modal
  const handleOpenAddLesson = () => {
    const currentCount = activeSubCourse?.classes?.length || 0;
    setLessonTitle(`CLASS ${currentCount + 1}`);
    setLessonDesc("");
    setLessonVideoUrl("");
    setLessonDuration("");
    setLessonNotes("");
    setLessonNotesPdfUrl("");
    setLessonNotesPdfName("");
    setLessonResourceUrl("");
    setLessonOrder(String(currentCount));
    setShowAddLessonModal(true);
  };

  // Submit Add Lesson
  const handleAddLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrillDownCourse || !activeSubCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    if (!lessonTitle.trim()) {
      alert("Please provide a lesson title.");
      return;
    }

    setIsSavingLesson(true);
    try {
      await addCourseClass(courseId, {
        folderId: activeSubCourse.id,
        title: lessonTitle.trim(),
        duration: lessonDuration.trim(),
        description: lessonDesc.trim(),
        videoUrl: lessonVideoUrl.trim(),
        driveUrl: lessonVideoUrl.trim(),
        notes: lessonNotes.trim(),
        notesPdfUrl: lessonNotesPdfUrl.trim(),
        notesPdfName: lessonNotesPdfName.trim(),
        resourceUrl: lessonResourceUrl.trim(),
        order: parseInt(lessonOrder) || 0,
      });
      setShowAddLessonModal(false);
      await loadCourses();
      alert(`Lesson "${lessonTitle.trim()}" added successfully!`);
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to add lesson");
    } finally {
      setIsSavingLesson(false);
    }
  };

  // Open Edit Lesson Modal
  const handleOpenEditLesson = (cls: ClassItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingLesson(cls);
    setEditLessonTitle(cls.title || "");
    setEditLessonDesc(cls.description || "");
    setEditLessonVideoUrl(cls.videoUrl || cls.driveUrl || "");
    setEditLessonDuration(cls.duration || "");
    setEditLessonNotes(cls.notes || "");
    setEditLessonNotesPdfUrl(cls.notesPdfUrl || "");
    setEditLessonNotesPdfName(cls.notesPdfName || (cls.notesPdfUrl ? "Class Notes.pdf" : ""));
    setEditLessonResourceUrl(cls.resourceUrl || "");
    setEditLessonOrder(cls.order !== undefined ? String(cls.order) : String(cls.classNumber || 0));
  };

  // Save Edit Lesson
  const handleSaveEditLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrillDownCourse || !activeSubCourse || !editingLesson) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    setIsSavingEditLesson(true);
    try {
      await updateCourseClass(courseId, {
        folderId: activeSubCourse.id,
        classId: editingLesson.id,
        title: editLessonTitle.trim(),
        duration: editLessonDuration.trim(),
        description: editLessonDesc.trim(),
        videoUrl: editLessonVideoUrl.trim(),
        driveUrl: editLessonVideoUrl.trim(),
        notes: editLessonNotes.trim(),
        notesPdfUrl: editLessonNotesPdfUrl.trim(),
        notesPdfName: editLessonNotesPdfName.trim(),
        resourceUrl: editLessonResourceUrl.trim(),
        order: parseInt(editLessonOrder) || 0,
      });
      setEditingLesson(null);
      await loadCourses();
      alert("Lesson updated successfully!");
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to update lesson");
    } finally {
      setIsSavingEditLesson(false);
    }
  };

  // Delete Lesson
  const handleDeleteLesson = async (classId: string, classTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!activeDrillDownCourse || !activeSubCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    if (!confirm(`Are you sure you want to remove lesson "${classTitle}"?`)) return;

    try {
      await deleteCourseClass(courseId, activeSubCourse.id, classId);
      await loadCourses();
    } catch (err: unknown) {
      console.error(err);
      alert(err instanceof Error ? err.message : "Failed to delete lesson");
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['n8n_Baumer_Uniwidth','Geist','Outfit',sans-serif] overflow-hidden w-full max-w-full">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#FAFBFD]">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-5 lg:p-6 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* =========================================================================
              VIEW LEVEL 3: ACTIVE SUB-COURSE WORKSPACE
              Primary Left Column (8 cols): Lessons (prominent priority, PDF notes indicator, clean controls)
              Secondary Right Column (4 cols): Course Details
          ========================================================================= */}
          {activeDrillDownCourse && activeSubCourse ? (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Back & Track Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200/80 gap-2">
                <button
                  onClick={() => setActiveSubCourseFolderId(null)}
                  className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] hover:text-[#FF5500] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 text-[#FF5500]" />
                  <span>Back to Courses</span>
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                  <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-600">
                    {activeDrillDownCourse.title || activeDrillDownCourse.name}
                  </span>
                  <span className="px-2.5 py-1 bg-[#FFF4ED] border border-[#FFE0CC] rounded-lg text-[#FF5500] font-bold">
                    {activeSubCourse.name}
                  </span>
                </div>
              </div>

              {/* Priority Grid: Lessons Primary (8 cols), Course Details Secondary (4 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* PRIMARY COLUMN: LESSONS WORKSPACE */}
                <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#FFF4ED] border border-[#FFE0CC] text-[#FF5500] flex items-center justify-center shrink-0">
                        <ListVideo className="w-4 h-4" />
                      </div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg font-extrabold text-[#0F172A]">Course Lessons</h3>
                        <span className="px-2.5 py-0.5 bg-[#FFF4ED] text-[#FF5500] border border-[#FFE0CC] rounded-full text-[11px] font-bold">
                          {(activeSubCourse.classes || []).length} {(activeSubCourse.classes || []).length === 1 ? "Lesson" : "Lessons"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenAddLesson}
                      className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer w-full sm:w-auto"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Lesson</span>
                    </button>
                  </div>

                  {(activeSubCourse.classes || []).length === 0 ? (
                    <div className="py-14 px-6 text-center bg-white border border-dashed border-slate-200 rounded-2xl space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#FFF4ED] text-[#FF5500] mx-auto flex items-center justify-center">
                        <Video className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-[#0F172A]">No lessons added to {activeSubCourse.name} yet</p>
                      <button
                        onClick={handleOpenAddLesson}
                        className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add First Lesson</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(activeSubCourse.classes || []).map((cls: ClassItem, idx: number) => {
                        const classTitleDisplay = cls.title.toUpperCase().startsWith("CLASS")
                          ? cls.title
                          : `CLASS ${idx + 1} - ${cls.title}`;
                        const dur = (cls.duration && cls.duration !== "45 mins") ? cls.duration : detectedDurations[cls.id];

                        return (
                          <div
                            key={cls.id || idx}
                            className="p-4 bg-white hover:bg-[#FFFBF8] border border-slate-200/90 hover:border-[#FFD1B8] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-all group"
                          >
                            <div className="flex items-start sm:items-center gap-3.5 min-w-0 w-full sm:w-auto">
                              <div className="w-10 h-10 rounded-xl bg-[#FFF4ED] border border-[#FFE0CC] text-[#FF5500] flex items-center justify-center font-extrabold text-xs shrink-0">
                                {idx + 1}
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="text-sm font-bold text-[#0F172A] truncate">
                                    {classTitleDisplay}
                                  </p>
                                  {dur && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-600 border border-slate-200">
                                      <Clock className="w-2.5 h-2.5 text-[#FF5500]" />
                                      {dur}
                                    </span>
                                  )}
                                  {cls.notesPdfUrl && (
                                    <a
                                      href={cls.notesPdfUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                      title={cls.notesPdfName || "View Lecture Notes PDF"}
                                    >
                                      <FileText className="w-2.5 h-2.5" />
                                      <span>Notes PDF</span>
                                    </a>
                                  )}
                                </div>
                                {cls.description && (
                                  <p className="text-xs text-slate-500 line-clamp-1 max-w-xl">
                                    {cls.description.replace(/Duration:\s*45\s*mins/gi, "").trim()}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center justify-end gap-2 shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                              <button
                                onClick={() => handleOpenPreview(cls)}
                                className="px-3.5 py-1.5 bg-[#FFF4ED] hover:bg-[#FFE5D6] text-[#FF5500] border border-[#FFD6BF] text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                                title="Preview Video & Notes"
                              >
                                <Play className="w-3 h-3 fill-[#FF5500]" />
                                <span>Preview</span>
                              </button>
                              <button
                                onClick={(e) => handleOpenEditLesson(cls, e)}
                                className="p-2 hover:bg-blue-50 rounded-lg text-slate-500 hover:text-blue-600 border border-transparent hover:border-blue-100 transition-colors cursor-pointer"
                                title="Edit Lesson"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => handleDeleteLesson(cls.id, cls.title, e)}
                                className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 border border-transparent hover:border-red-100 transition-colors cursor-pointer"
                                title="Delete Lesson"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* SECONDARY COLUMN: COURSE DETAILS */}
                <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="pb-3 border-b border-slate-100">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Course Details</h3>
                  </div>

                  <form onSubmit={handleSaveSubCourseChanges} className="space-y-3.5 text-xs">
                    {/* Title */}
                    <div>
                      <label className="block text-xs font-bold text-[#0F172A] mb-1">Title</label>
                      <input
                        type="text"
                        value={editSubName}
                        onChange={(e) => setEditSubName(e.target.value)}
                        placeholder="Course Title"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                        required
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-xs font-bold text-[#0F172A] mb-1">Description</label>
                      <textarea
                        rows={3}
                        value={editSubDesc}
                        onChange={(e) => setEditSubDesc(e.target.value)}
                        placeholder="Overview of syllabus and skills..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Category */}
                      <div>
                        <label className="block text-xs font-bold text-[#0F172A] mb-1">Category</label>
                        <input
                          type="text"
                          value={editSubCategory}
                          onChange={(e) => setEditSubCategory(e.target.value)}
                          placeholder="Category"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                          required
                        />
                      </div>

                      {/* Price (INR) */}
                      <div>
                        <label className="block text-xs font-bold text-[#0F172A] mb-1">Price (INR)</label>
                        <input
                          type="number"
                          value={editSubPrice}
                          onChange={(e) => setEditSubPrice(e.target.value)}
                          placeholder="4999"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                          required
                        />
                      </div>
                    </div>

                    {/* Assigned Mentor */}
                    <div>
                      <label className="block text-xs font-bold text-[#0F172A] mb-1">Assigned Mentor</label>
                      <select
                        value={editSubMentor}
                        onChange={(e) => setEditSubMentor(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                      >
                        <option value="">Select Mentor</option>
                        {mentorOptions.map((m) => (
                          <option key={m.name} value={m.name}>
                            {m.name} {m.email ? `(${m.email})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Thumbnail URL + Upload Photo */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-[#0F172A]">Thumbnail URL</label>
                        <button
                          type="button"
                          onClick={() => subPhotoInputRef.current?.click()}
                          className="text-[11px] font-bold text-[#FF5500] hover:text-[#E64D00] flex items-center gap-1 cursor-pointer"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Upload Photo</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        value={editSubThumbnail}
                        onChange={(e) => setEditSubThumbnail(e.target.value)}
                        placeholder="Image URL"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                      />

                      <input
                        type="file"
                        ref={subPhotoInputRef}
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, setEditSubThumbnail)}
                        className="hidden"
                      />

                      {/* Live Image Preview */}
                      {editSubThumbnail && (
                        <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200 bg-white aspect-video w-full max-h-32">
                          <img
                            src={editSubThumbnail}
                            alt="Course Thumbnail"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {/* Save Changes Button */}
                    <button
                      type="submit"
                      disabled={isSavingSubCourse}
                      className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-200 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer text-center"
                    >
                      {isSavingSubCourse ? "Saving Changes..." : "Save Changes"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : activeDrillDownCourse ? (
            /* =========================================================================
                VIEW LEVEL 2: SUB-COURSES TABLE (EXACTLY IMAGE 5)
                Header: Courses | + Create Course orange button
                Table Columns: TITLE (with thumbnail), CATEGORY, CREATED AT, ACTIONS
            ========================================================================= */
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Back to minimalist tracks button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-1 gap-2">
                <button
                  onClick={() => {
                    setDrillDownCourseId(null);
                    setActiveSubCourseFolderId(null);
                  }}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0F172A] bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-2xs w-fit"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#FF5500]" />
                  <span>Back to Main Tracks</span>
                </button>

                <div className="text-xs text-slate-500">
                  Main Track: <strong className="text-[#0F172A]">{activeDrillDownCourse.title || activeDrillDownCourse.name}</strong>
                </div>
              </div>

              {/* Table Card matching Image 5 */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-xs overflow-hidden">
                {/* Table Top Header: Courses title on Left, + Create Course button on Right */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-xl font-black text-[#0F172A]">Courses</h2>
                  </div>

                  <button
                    onClick={handleOpenCreateModal}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer w-full sm:w-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Create Course</span>
                  </button>
                </div>

                {/* Sub-courses Table matching Image 5: TITLE, CATEGORY, CREATED AT, ACTIONS */}
                {(!activeDrillDownCourse.mentorFolders || activeDrillDownCourse.mentorFolders.length === 0) ? (
                  <div className="p-12 text-center bg-[#F8FAFC] border-dashed border-[#CBD5E1] space-y-3">
                    <Folder className="w-12 h-12 text-orange-300 mx-auto" />
                    <p className="text-base font-bold text-slate-800">No sub-courses created under {activeDrillDownCourse.title || activeDrillDownCourse.name} yet</p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Use &quot;+ Create Course&quot; above to add a new sub-course with cover image, pricing, and curriculum classes.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left text-xs min-w-[580px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold text-[11px] uppercase tracking-wider bg-slate-50/50">
                          <th className="py-3.5 px-6">TITLE</th>
                          <th className="py-3.5 px-6">CATEGORY</th>
                          <th className="py-3.5 px-6">CREATED AT</th>
                          <th className="py-3.5 px-6 text-right">ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activeDrillDownCourse.mentorFolders.map((folder: FolderItem) => {
                          const folderThumb = folder.thumbnail || getCourseCover(activeDrillDownCourse);
                          const dateDisplay = folder.createdAt 
                            ? new Date(folder.createdAt).toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" })
                            : "9/11/2026";

                          return (
                            <tr
                              key={folder.id}
                              onClick={() => handleSelectSubCourse(folder)}
                              className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                            >
                              {/* TITLE (Thumbnail + Title Text) */}
                              <td className="py-4 px-6 font-bold text-[#0F172A]">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={folderThumb}
                                    alt={folder.name}
                                    className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                                  />
                                  <div>
                                    <span className="font-extrabold text-[#0F172A] group-hover:text-[#FF5500] transition-colors">
                                      {folder.name}
                                    </span>
                                    <span className="block text-[10px] text-slate-400 font-normal">
                                      {(folder.classes || []).length} classes
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* CATEGORY */}
                              <td className="py-4 px-6 text-slate-600 font-medium">
                                {folder.category || activeDrillDownCourse.title || "JAVA"}
                              </td>

                              {/* CREATED AT */}
                              <td className="py-4 px-6 text-slate-600 font-medium">
                                {dateDisplay}
                              </td>

                              {/* ACTIONS (Blue edit icon, Red delete icon) */}
                              <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => handleSelectSubCourse(folder)}
                                    className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors cursor-pointer"
                                    title="Edit Course and Lessons"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => handleDeleteSubCourse(folder.id, folder.name, e)}
                                    className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Sub-Course"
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
            </div>
          ) : (
            /* =========================================================================
                VIEW LEVEL 1: MAIN COURSE REFERENCE TRACKS ("just java is enough in that main course")
                User request: "see these main course you dont need to show the like these means just java is enough in that main course"
                Clean, modern, minimalist cards without bulky e-commerce price/badges clutter.
            ========================================================================= */
            <div className="space-y-6">
              {/* Search & Category Filter + Create Track */}
              <div className="bg-white/75 backdrop-blur-xl p-4 rounded-2xl border border-white/90 ring-1 ring-slate-200/75 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="relative w-full max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search courses (e.g. Java, Python)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-white/80 border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] font-semibold"
                  />
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-auto">
                  <div className="pill-track">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("All")}
                      className="pill-item-active cursor-pointer"
                    >
                      All types
                    </button>
                  </div>
                  <button
                    onClick={handleOpenCreateModal}
                    className="h-9 px-4 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Track</span>
                  </button>
                </div>
              </div>

              {/* Minimalist Course Track Cards ("just java is enough") */}
              {loading ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-[#E2E8F0]">
                  <p className="text-xs font-bold text-slate-500">Loading courses...</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="p-16 text-center bg-white border border-dashed border-[#CBD5E1] rounded-2xl space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">No courses found</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Click &quot;+ Create Track&quot; to add a main reference track like Java, Python, Web Development, etc.
                  </p>
                  <button
                    onClick={handleOpenCreateModal}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Track</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCourses.map((c: CourseCatalogItem) => {
                    const title = c.name || c.title || "JAVA";
                    const subCount = c.mentorFolders?.length || 0;

                    return (
                      <div
                        key={c.id || c._id || title}
                        onClick={() => {
                          setDrillDownCourseId(c.id || c._id || "");
                          setActiveSubCourseFolderId(null);
                        }}
                        className="bg-white border-2 border-[#E2E8F0] hover:border-[#FF5500] rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group cursor-pointer"
                      >
                        {/* Cover Image Container */}
                        <div className="relative aspect-video w-full bg-slate-100 overflow-hidden border-b border-[#E2E8F0]">
                          <img
                            src={getCourseCover(c)}
                            alt={title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 bg-white/95 backdrop-blur-xs border border-slate-200 text-[#FF5500] text-[10px] font-black rounded-lg uppercase tracking-wide shadow-xs">
                            {c.category || "JAVA"}
                          </span>
                          <span className="absolute bottom-2.5 right-3 px-2.5 py-0.5 bg-white/95 border border-slate-200 text-[10px] font-bold text-[#0F172A] rounded-md shadow-2xs">
                            {subCount} Sub-Course{subCount === 1 ? "" : "s"}
                          </span>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="text-lg font-black text-[#0F172A] group-hover:text-[#FF5500] transition-colors tracking-tight">
                              {title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                              {c.description || `Main track for ${title}. Click to manage sub-courses, batches and classes.`}
                            </p>
                          </div>

                          {/* Card Bottom: Open Sub-Courses & Delete Track */}
                          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleDeleteMainCourse(c.id || c._id || "", title, e)}
                              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                              title="Delete Course Track"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setDrillDownCourseId(c.id || c._id || "");
                                setActiveSubCourseFolderId(null);
                              }}
                              className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer ml-auto"
                            >
                              <span>Open Sub-Courses</span>
                              <span>&rarr;</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
        </div>
      </div>

      {/* =========================================================================
          MODAL 1: CREATE NEW COURSE / SUB-COURSE (EXACTLY IMAGE 2)
          Course Title *, Category (auto-inherited from main course if sub-course) & Level,
          Price (₹) * & Assigned Mentor, Course Description *, Cover Image URL, Upload Photo feature,
          Live Image Preview, and optional Initial Subfolder if creating a main track.
          NO PRESETS BAR. NO AI ICONS. 100% RESPONSIVE.
      ========================================================================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full p-4 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
              <div>
                <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                  {activeDrillDownCourse 
                    ? `Create Sub-Course (${activeDrillDownCourse.title || activeDrillDownCourse.name})` 
                    : "Create New Course Track"}
                </h4>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {activeDrillDownCourse 
                    ? `This sub-course will be created under ${activeDrillDownCourse.title || activeDrillDownCourse.name} for student enrollments.` 
                    : "Create a main reference track (e.g. Java, Python, Web Development)."}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourseSubmit} className="space-y-3.5 text-xs">
              {/* Course Title * */}
              <div>
                <label className="block text-[#0F172A] font-bold mb-1">Course Title *</label>
                <input
                  type="text"
                  placeholder={activeDrillDownCourse ? "e.g. JAVA FULLSTACK MASTERCLASS" : "e.g. JAVA, PYTHON, WEB DEV"}
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs sm:text-sm font-bold text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
                  required
                />
              </div>

              {/* Category & Level (Category automatically comes from active main course e.g. JAVA) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#0F172A] font-bold">Category</label>
                    {activeDrillDownCourse && (
                      <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        Auto-linked
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={createCategory}
                    onChange={(e) => setCreateCategory(e.target.value)}
                    readOnly={Boolean(activeDrillDownCourse)}
                    placeholder="Software Development"
                    className={`w-full px-3.5 py-2 border rounded-xl text-xs font-semibold text-[#0F172A] outline-none transition-colors ${
                      activeDrillDownCourse
                        ? "bg-slate-100/90 border-[#CBD5E1] text-[#0F172A] cursor-not-allowed"
                        : "bg-[#F8FAFC] border-[#E2E8F0] focus:border-[#FF5500]"
                    }`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#0F172A] font-bold mb-1">Level</label>
                  <select
                    value={createLevel}
                    onChange={(e) => setCreateLevel(e.target.value)}
                    className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] cursor-pointer"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
              </div>

              {/* Price, Assigned Mentor & Description are ONLY for Sub-Course (Tracks only require Title, Category, Level, Cover) */}
              {activeDrillDownCourse && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#0F172A] font-bold mb-1">Price (₹) *</label>
                      <input
                        type="number"
                        placeholder="4999"
                        value={createPrice}
                        onChange={(e) => setCreatePrice(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[#0F172A] font-bold mb-1">Assigned Mentor</label>
                      <select
                        value={createMentor}
                        onChange={(e) => setCreateMentor(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] cursor-pointer"
                      >
                        {mentorOptions.length === 0 ? (
                          <option value="">No mentors found (add in Mentor Access)</option>
                        ) : (
                          mentorOptions.map((m) => (
                            <option key={m.name} value={m.name}>
                              {m.name} {m.email ? `(${m.email})` : ""}
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#0F172A] font-bold mb-1">Course Description *</label>
                    <textarea
                      rows={3}
                      placeholder="Complete course curriculum, syllabus, and skills covered..."
                      value={createDescription}
                      onChange={(e) => setCreateDescription(e.target.value)}
                      className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                      required
                    />
                  </div>
                </>
              )}

              {/* Cover Image URL as well as Upload Photo / Document Feature */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[#0F172A] font-bold">Cover Image URL</label>
                  <button
                    type="button"
                    onClick={() => createPhotoInputRef.current?.click()}
                    className="text-[11px] font-bold text-[#FF5500] hover:text-[#E64D00] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={createThumbnail}
                  onChange={(e) => setCreateThumbnail(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none font-mono focus:border-[#FF5500]"
                />

                <input
                  type="file"
                  ref={createPhotoInputRef}
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setCreateThumbnail)}
                  className="hidden"
                />

                {/* Live Preview Box */}
                {createThumbnail && (
                  <div className="mt-2.5 relative rounded-xl overflow-hidden border border-[#E2E8F0] aspect-video w-full max-h-36 bg-slate-100">
                    <img
                      src={createThumbnail}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 bg-black/60 backdrop-blur-xs text-[10px] text-white font-semibold rounded">
                      Image Preview
                    </span>
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingCourse}
                  className="w-full sm:w-auto px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {isCreatingCourse 
                    ? "Creating..." 
                    : activeDrillDownCourse 
                    ? "Create Sub-Course" 
                    : "Create Course Track"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: ADD NEW LESSON MODAL (Notes as PDF File Upload)
      ========================================================================= */}
      {showAddLessonModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => setShowAddLessonModal(false)}
                className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0F172A] hover:text-[#FF5500] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#0F172A]" />
                <span>Add New Lesson</span>
              </button>
              <button 
                type="button"
                onClick={() => setShowAddLessonModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddLessonSubmit} className="space-y-4 text-xs">
              {/* Lesson Title */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Lesson Title</label>
                <input
                  type="text"
                  placeholder="e.g. CLASS 1"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] font-semibold"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief overview of this lesson..."
                  value={lessonDesc}
                  onChange={(e) => setLessonDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                />
              </div>

              {/* Video URL */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Video URL (Google Drive / YouTube)</label>
                <input
                  type="text"
                  placeholder="Google Drive link or other video URL"
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500]"
                />

                {(() => {
                  const parsed = extractGoogleDriveId(lessonVideoUrl);
                  if (parsed.isDrive && parsed.fileId) {
                    return (
                      <div className="mt-1.5 flex items-center gap-1.5 text-emerald-700 text-[10px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Google Drive video stream recognized</span>
                      </div>
                    );
                  }
                  if (parsed.isYouTube) {
                    return (
                      <div className="mt-1.5 flex items-center gap-1.5 text-blue-700 text-[10px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>YouTube video recognized</span>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>

              {/* Duration */}
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 45 mins"
                  value={lessonDuration}
                  onChange={(e) => setLessonDuration(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Class Notes (PDF File Upload) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#0F172A]">Class Notes (PDF File)</label>
                  <span className="text-[10px] font-semibold text-slate-400">PDF up to 12 MB</span>
                </div>
                <input
                  type="file"
                  ref={addLessonPdfInputRef}
                  accept="application/pdf,.pdf"
                  onChange={(e) => handlePdfUpload(e, setLessonNotesPdfUrl, setLessonNotesPdfName, setIsUploadingLessonPdf)}
                  className="hidden"
                />
                {lessonNotesPdfUrl ? (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{lessonNotesPdfName || "Class Notes.pdf"}</p>
                        <a
                          href={lessonNotesPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold text-[#FF5500] hover:underline inline-flex items-center gap-1"
                        >
                          <span>View PDF</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => addLessonPdfInputRef.current?.click()}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-[#FF5500] text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => { setLessonNotesPdfUrl(""); setLessonNotesPdfName(""); }}
                        className="p-1.5 bg-white border border-red-100 hover:bg-red-50 text-red-500 rounded-lg cursor-pointer"
                        title="Remove PDF"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isUploadingLessonPdf}
                    onClick={() => addLessonPdfInputRef.current?.click()}
                    className="w-full py-3.5 px-4 bg-white hover:bg-[#FFFBF8] border border-dashed border-slate-300 hover:border-[#FF5500] rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-700 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isUploadingLessonPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#FF5500]" />
                        <span>Uploading PDF...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-[#FF5500]" />
                        <span>Upload Notes PDF (.pdf)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Resource URL & Order */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Resource URL</label>
                  <input
                    type="text"
                    placeholder="External link (optional)"
                    value={lessonResourceUrl}
                    onChange={(e) => setLessonResourceUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Order</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={lessonOrder}
                    onChange={(e) => setLessonOrder(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSavingLesson || isUploadingLessonPdf}
                className="w-full py-3 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-200 text-white font-extrabold text-xs rounded-xl shadow-xs transition-colors cursor-pointer text-center"
              >
                {isSavingLesson ? "Adding Lesson..." : "Add Lesson"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 3: EDIT LESSON MODAL (Notes as PDF File Upload)
      ========================================================================= */}
      {editingLesson && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-extrabold text-[#0F172A]">Edit Lesson: {editingLesson.title}</h4>
              <button 
                type="button"
                onClick={() => setEditingLesson(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditLesson} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">Lesson Title</label>
                <input
                  type="text"
                  value={editLessonTitle}
                  onChange={(e) => setEditLessonTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editLessonDesc}
                  onChange={(e) => setEditLessonDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">Video URL (Google Drive / YouTube)</label>
                <input
                  type="text"
                  value={editLessonVideoUrl}
                  onChange={(e) => setEditLessonVideoUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 45 mins"
                  value={editLessonDuration}
                  onChange={(e) => setEditLessonDuration(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Class Notes (PDF File Upload) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#0F172A]">Class Notes (PDF File)</label>
                  <span className="text-[10px] font-semibold text-slate-400">PDF up to 12 MB</span>
                </div>
                <input
                  type="file"
                  ref={editLessonPdfInputRef}
                  accept="application/pdf,.pdf"
                  onChange={(e) => handlePdfUpload(e, setEditLessonNotesPdfUrl, setEditLessonNotesPdfName, setIsUploadingEditLessonPdf)}
                  className="hidden"
                />
                {editLessonNotesPdfUrl ? (
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{editLessonNotesPdfName || "Class Notes.pdf"}</p>
                        <a
                          href={editLessonNotesPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold text-[#FF5500] hover:underline inline-flex items-center gap-1"
                        >
                          <span>View PDF</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => editLessonPdfInputRef.current?.click()}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-[#FF5500] text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditLessonNotesPdfUrl(""); setEditLessonNotesPdfName(""); }}
                        className="p-1.5 bg-white border border-red-100 hover:bg-red-50 text-red-500 rounded-lg cursor-pointer"
                        title="Remove PDF"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isUploadingEditLessonPdf}
                    onClick={() => editLessonPdfInputRef.current?.click()}
                    className="w-full py-3.5 px-4 bg-white hover:bg-[#FFFBF8] border border-dashed border-slate-300 hover:border-[#FF5500] rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-700 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isUploadingEditLessonPdf ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#FF5500]" />
                        <span>Uploading PDF...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-[#FF5500]" />
                        <span>Upload Notes PDF (.pdf)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Resource URL</label>
                  <input
                    type="text"
                    value={editLessonResourceUrl}
                    onChange={(e) => setEditLessonResourceUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">Order</label>
                  <input
                    type="number"
                    value={editLessonOrder}
                    onChange={(e) => setEditLessonOrder(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEditLesson || isUploadingEditLessonPdf}
                  className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-200 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  {isSavingEditLesson ? "Saving..." : "Save Lesson"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 4: VIDEO STREAM PREVIEW PLAYER MODAL
      ========================================================================= */}
      {previewClass && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          {(() => {
            const classList = activeSubCourse?.classes || [];
            const currentClassIndex = classList.findIndex((c: ClassItem) => c.id === previewClass.id);
            const hasPrev = currentClassIndex > 0;
            const hasNext = currentClassIndex >= 0 && currentClassIndex < classList.length - 1;
            const prevClass = hasPrev ? classList[currentClassIndex - 1] : null;
            const nextClass = hasNext ? classList[currentClassIndex + 1] : null;

            return (
              <div className="bg-white border border-slate-200/90 rounded-3xl max-w-[96vw] xl:max-w-[1560px] w-full p-4 sm:p-6 lg:p-7 shadow-2xl text-[#0F172A] space-y-4 max-h-[96vh] overflow-y-auto">
                {/* Header: Pure White Background, Only Keep Class Title (Image 1) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                      {previewClass.title}
                    </h3>
                  </div>

                  {/* Header Actions: Quick Prev/Next + Close with larger icons */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
                      <button
                        type="button"
                        disabled={!hasPrev}
                        onClick={() => prevClass && handleOpenPreview(prevClass)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1.5"
                        title={prevClass ? `Previous: ${prevClass.title}` : "No previous class"}
                      >
                        <ChevronLeft className="w-5 h-5" />
                        <span className="hidden sm:inline">Prev</span>
                      </button>
                      <button
                        type="button"
                        disabled={!hasNext}
                        onClick={() => nextClass && handleOpenPreview(nextClass)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-600 hover:text-slate-900 hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer flex items-center gap-1.5"
                        title={nextClass ? `Next: ${nextClass.title}` : "No next class"}
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>

                    <button 
                      type="button"
                      onClick={() => setPreviewClass(null)}
                      className="p-2 text-slate-400 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Close Player"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                {/* YouTube-Style 2-Column Theater Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* LEFT COLUMN: Main Stage (Video + Navigation + Overview & Notes) */}
                  <div className="lg:col-span-8 space-y-4">
                    {/* Professional Cinema Theater Custom Video Player */}
                    <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-black">
                      <CustomLmsVideoPlayer
                        key={previewClass.id || "admin-custom-player"}
                        src={getLmsVideoSrc(previewClass)}
                        title={previewClass.title}
                        autoPlay={true}
                        onDurationDetected={(durFormatted) => {
                          setLiveDetectedDuration(durFormatted);
                          if (previewClass.id) {
                            setDetectedDurations(prev => ({ ...prev, [previewClass.id]: durFormatted }));
                          }
                        }}
                        onOpenTranscript={() => setPlayerTab("notes")}
                        onOpenChapters={() => {
                          const el = document.getElementById("admin-playlist-sidebar");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                      />
                    </div>


                    {/* Lesson Navigation Sub-Bar with larger icons */}
                    <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-600 py-1.5 px-1 bg-[#F8FAFC] border border-slate-200/80 rounded-xl px-3">
                      <div className="flex items-center gap-2">
                        {hasPrev ? (
                          <button
                            type="button"
                            onClick={() => prevClass && handleOpenPreview(prevClass)}
                            className="text-xs font-bold text-slate-700 hover:text-[#FF5500] flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="w-5 h-5 text-slate-500" />
                            <span>Previous: {prevClass?.title}</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 italic">First lesson in this cohort</span>
                        )}
                      </div>

                      <span className="px-3.5 py-1 bg-white border border-slate-200 rounded-full font-bold text-[11px] text-slate-700 shadow-2xs">
                        Lesson {currentClassIndex >= 0 ? currentClassIndex + 1 : 1} of {classList.length}
                      </span>

                      <div className="flex items-center gap-2">
                        {hasNext ? (
                          <button
                            type="button"
                            onClick={() => nextClass && handleOpenPreview(nextClass)}
                            className="text-xs font-bold text-slate-700 hover:text-[#FF5500] flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <span>Next: {nextClass?.title}</span>
                            <ChevronRight className="w-5 h-5 text-slate-500" />
                          </button>
                        ) : (
                          <span className="text-slate-400 italic">Final lesson in cohort</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: Dedicated YouTube Playlist & Notes Sidebar (Image 2) */}
                  <div id="admin-playlist-sidebar" className="lg:col-span-4 space-y-4">
                    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 flex flex-col h-full min-h-[480px]">
                      {/* Segmented Switcher: Playlist vs Notes & Materials */}
                      <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl mb-4 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setPlayerTab("playlist")}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            playerTab === "playlist"
                              ? "bg-white text-[#FF5500] shadow-sm border border-slate-200"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <ListVideo className="w-5 h-5" />
                          <span>Playlist ({classList.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlayerTab("notes")}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            playerTab === "notes"
                              ? "bg-white text-[#FF5500] shadow-sm border border-slate-200"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <FileText className="w-5 h-5" />
                          <span>Notes & Materials</span>
                          {(previewClass.notesPdfUrl || previewClass.notes) && <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-pulse"></span>}
                        </button>
                      </div>

                      {/* Content Section: Notes & Materials on Right Side */}
                      {playerTab === "notes" ? (
                        <div className="space-y-4 text-xs animate-in fade-in duration-200 flex-1 flex flex-col">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 gap-2">
                            <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                              <FileText className="w-5 h-5 text-[#FF5500]" />
                              Lecture Notes & PDF
                            </span>
                            <div className="flex items-center gap-1.5">
                              {previewClass.notesPdfUrl && (
                                <a
                                  href={previewClass.notesPdfUrl}
                                  download={previewClass.notesPdfName || "class-notes.pdf"}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 bg-[#FFF4ED] hover:bg-[#FFE5D6] border border-[#FFD6BF] rounded-lg text-[11px] font-bold text-[#FF5500] flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download PDF</span>
                                </a>
                              )}
                              {previewClass.notes && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyNotes(previewClass.notes || "")}
                                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                                >
                                  {copiedNotes ? (
                                    <>
                                      <Check className="w-4 h-4 text-emerald-600" />
                                      <span className="text-emerald-600">Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-4 h-4 text-slate-500" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>

                          {previewClass.notesPdfUrl ? (
                            <div className="flex-1 flex flex-col gap-2.5">
                              <div className="flex items-center justify-between px-3 py-2 bg-white border border-slate-200 rounded-xl">
                                <span className="text-[11px] font-bold text-slate-700 truncate">
                                  {previewClass.notesPdfName || "Class Notes.pdf"}
                                </span>
                                <a
                                  href={previewClass.notesPdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-bold text-[#FF5500] hover:underline inline-flex items-center gap-1 shrink-0"
                                >
                                  <span>Open</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                              <iframe
                                src={previewClass.notesPdfUrl}
                                title={previewClass.notesPdfName || "Lesson Notes PDF"}
                                className="w-full h-[360px] rounded-xl border border-slate-200 bg-white"
                              />
                            </div>
                          ) : previewClass.notes ? (
                            <div className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-800 leading-relaxed font-mono text-xs whitespace-pre-wrap shadow-2xs flex-1 overflow-y-auto max-h-[380px] custom-scrollbar">
                              {previewClass.notes}
                            </div>
                          ) : (
                            <div className="p-8 bg-white border border-dashed border-slate-200 rounded-2xl text-center text-slate-400 italic flex-1 flex items-center justify-center">
                              No lecture PDF notes uploaded for this lesson yet.
                            </div>
                          )}

                          {previewClass.resourceUrl && (
                            <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                              <span className="text-[11px] font-bold text-slate-500 block">Class Resource Attachment:</span>
                              <a
                                href={previewClass.resourceUrl.startsWith("http") ? previewClass.resourceUrl : `https://${previewClass.resourceUrl}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-black text-[#FF5500] hover:underline break-all"
                              >
                                <span>{previewClass.resourceUrl}</span>
                                <ExternalLink className="w-5 h-5 shrink-0" />
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Content Section: Course Playlist on Right Side */
                        <div className="flex-1 flex flex-col">
                          {/* Playlist Top Header */}
                          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
                            <p className="text-[11px] text-slate-500 font-bold">
                              {activeSubCourse?.name || "Cohort Track"} • {classList.length} {classList.length === 1 ? "Lesson" : "Lessons"}
                            </p>
                            <span className="px-2.5 py-1 bg-white border border-slate-200/90 rounded-full text-[11px] font-black text-slate-700 shadow-2xs">
                              {currentClassIndex >= 0 ? currentClassIndex + 1 : 1} / {classList.length}
                            </span>
                          </div>

                          {/* Playlist Scrollable Items with larger icons */}
                          <div className="space-y-2.5 overflow-y-auto pr-1 flex-1 max-h-[460px] custom-scrollbar">
                            {classList.map((cls: ClassItem, idx: number) => {
                              const isCurrent = cls.id === previewClass.id;
                              const displayDuration = isCurrent
                                ? (liveDetectedDuration || (cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready"))
                                : (detectedDurations[cls.id] || (cls.duration && cls.duration !== "45 mins" ? cls.duration : "Stream Ready"));

                              return (
                                <div
                                  key={cls.id || idx}
                                  onClick={() => handleOpenPreview(cls)}
                                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer group ${
                                    isCurrent
                                      ? "bg-white border-[#FF5500] shadow-sm ring-2 ring-[#FF5500]/20"
                                      : "bg-white/80 hover:bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs"
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                                      isCurrent ? "bg-[#FF5500] text-white shadow-xs" : "bg-slate-100 text-slate-600 group-hover:bg-[#FFF4ED] group-hover:text-[#FF5500]"
                                    }`}>
                                      {isCurrent ? (
                                        <span className="flex items-center justify-center gap-0.5">
                                          <span className="w-1 h-3 bg-white rounded-full animate-bounce"></span>
                                          <span className="w-1 h-2 bg-white rounded-full animate-bounce delay-75"></span>
                                          <span className="w-1 h-3.5 bg-white rounded-full animate-bounce delay-150"></span>
                                        </span>
                                      ) : (
                                        cls.order || idx + 1
                                      )}
                                    </div>

                                    <div className="min-w-0">
                                      <h4 className={`text-xs font-bold truncate leading-snug ${isCurrent ? "text-[#FF5500]" : "text-slate-800 group-hover:text-slate-900"}`}>
                                        {cls.title}
                                      </h4>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[10px] font-semibold text-slate-400">
                                          {displayDuration}
                                        </span>
                                        {cls.notes && (
                                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded">
                                            Notes
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="shrink-0">
                                    {isCurrent ? (
                                      <span className="px-2 py-0.5 rounded-full bg-[#FFF4ED] text-[#FF5500] text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 border border-[#FFE5D6]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500] animate-pulse"></span>
                                        Playing
                                      </span>
                                    ) : (
                                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-[#FF5500] group-hover:bg-[#FFF4ED] transition-colors">
                                        <Play className="w-5 h-5 fill-current" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Right Sidebar Footer info with larger icon */}
                      <div className="pt-3.5 mt-3.5 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5 text-slate-600 font-semibold">
                          <Zap className="w-5 h-5 text-emerald-500" />
                          Ultra Stream Active
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          Direct Range Proxy
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
