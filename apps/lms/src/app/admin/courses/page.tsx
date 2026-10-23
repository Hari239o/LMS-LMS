"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  getAdminCoursesCatalog, 
  approveAdminCourse, 
  createAdminCourse,
  updateAdminCourse,
  deleteAdminCourse,
  addCourseMentorFolder,
  deleteCourseMentorFolder,
  addCourseClass,
  updateCourseClass,
  deleteCourseClass,
  getAdminMentorOnboarding
} from "@/lib/api";
import { 
  Users,
  Folder, 
  Plus, 
  Video, 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  BookOpen, 
  Play, 
  X, 
  ExternalLink, 
  Edit2,
  ArrowLeft,
  Search,
  Sparkles,
  CheckCircle2,
  Image as ImageIcon,
  Grid,
  List,
  Layers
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

export const getCourseCover = (course: CourseCatalogItem) => {
  if (course.thumbnail && course.thumbnail.startsWith("http")) return course.thumbnail;
  const t = (course.title || course.name || "").toLowerCase();
  if (t.includes("java")) return COVER_PRESETS[0].image;
  if (t.includes("python") || t.includes("ai") || t.includes("machine")) return COVER_PRESETS[1].image;
  if (t.includes("web") || t.includes("next") || t.includes("react") || t.includes("mern")) return COVER_PRESETS[2].image;
  if (t.includes("cloud") || t.includes("devops") || t.includes("aws")) return COVER_PRESETS[3].image;
  if (t.includes("data") || t.includes("sql")) return COVER_PRESETS[4].image;
  if (t.includes("security") || t.includes("cyber") || t.includes("hack")) return COVER_PRESETS[5].image;
  return COVER_PRESETS[2].image;
};

export function extractGoogleDriveId(input?: string): { fileId?: string; isDrive: boolean; embedUrl?: string; isYouTube?: boolean } {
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
  const matchD = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{20,60})/);
  if (matchD && matchD[1]) {
    return {
      fileId: matchD[1],
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${matchD[1]}/preview`
    };
  }

  // Google Drive: ?id={id} or &id={id}
  const matchId = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{20,60})/);
  if (matchId && matchId[1]) {
    return {
      fileId: matchId[1],
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${matchId[1]}/preview`
    };
  }

  // Raw Google Drive file ID
  if (/^[a-zA-Z0-9_-]{25,60}$/.test(trimmed)) {
    return {
      fileId: trimmed,
      isDrive: true,
      embedUrl: `https://drive.google.com/file/d/${trimmed}/preview`
    };
  }

  return { isDrive: false, embedUrl: trimmed };
}

interface ClassItem {
  id: string;
  classNumber?: number;
  title: string;
  duration?: string;
  description?: string;
  videoUrl?: string;
  driveUrl?: string;
  driveFileId?: string;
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
  driveFolderUrl?: string;
  driveFolderId?: string;
  classes?: ClassItem[];
  assignedStudentEmails?: string[];
  assignedStudentIds?: string[];
  createdAt?: number;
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
  createdAt?: number;
  updatedAt?: number;
}

export default function AdminCoursesPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("cards");
  const [courses, setCourses] = useState<CourseCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Active viewing/drill-down course ID (null = showing all courses cards)
  const [drillDownCourseId, setDrillDownCourseId] = useState<string | null>(null);

  // Search & category filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Create Course Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createCategory, setCreateCategory] = useState("Software Development");
  const [createLevel, setCreateLevel] = useState("Intermediate");
  const [createPrice, setCreatePrice] = useState("4999");
  const [createMentor, setCreateMentor] = useState("Dr. Sarah Chen");
  const [createDescription, setCreateDescription] = useState("");
  const [createThumbnail, setCreateThumbnail] = useState(COVER_PRESETS[0].image);
  const [createInitialFolder, setCreateInitialFolder] = useState(true);
  const [initialFolderName, setInitialFolderName] = useState("November 2026 Batch");
  const [initialFolderMonth, setInitialFolderMonth] = useState("November 2026");
  const [initialFolderDriveLink, setInitialFolderDriveLink] = useState("");
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // Edit Course Modal State
  const [editingCourse, setEditingCourse] = useState<CourseCatalogItem | null>(null);
  const [editCourseTitle, setEditCourseTitle] = useState("");
  const [editCourseCategory, setEditCourseCategory] = useState("Software Development");
  const [editCourseLevel, setEditCourseLevel] = useState("Intermediate");
  const [editCoursePrice, setEditCoursePrice] = useState("");
  const [editCourseMentor, setEditCourseMentor] = useState("");
  const [editCourseStatus, setEditCourseStatus] = useState("Published");
  const [editCourseDescription, setEditCourseDescription] = useState("");
  const [editCourseThumbnail, setEditCourseThumbnail] = useState("");
  const [isSavingEditCourse, setIsSavingEditCourse] = useState(false);

  // State for adding a mentor folder to the drill-down course
  const [showAddFolder, setShowAddFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderMentor, setNewFolderMentor] = useState("");
  const [newFolderMonth, setNewFolderMonth] = useState("November 2026");
  const [newFolderDriveLink, setNewFolderDriveLink] = useState("");

  // State for adding a class via modern modal
  const [addClassModalFolder, setAddClassModalFolder] = useState<FolderItem | null>(null);
  const [isSavingClass, setIsSavingClass] = useState(false);
  const [activeAddingClassFolderId, setActiveAddingClassFolderId] = useState<string | null>(null);
  const [newClassTitle, setNewClassTitle] = useState("");
  const [newClassDuration, setNewClassDuration] = useState("45 mins");
  const [newClassDescription, setNewClassDescription] = useState("");
  const [newClassDriveUrl, setNewClassDriveUrl] = useState("");

  // Mentors list fetched dynamically from Mentor Access
  const [mentorOptions, setMentorOptions] = useState<string[]>([
    "Dr. Sarah Chen",
    "Enterprise Faculty",
    "Marcus Vance",
    "Elena Rostova",
    "Vikram Malhotra",
    "Priya Sharma"
  ]);

  useEffect(() => {
    getAdminMentorOnboarding()
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) {
          const names = data
            .map((m) => (m.displayName || m.name || "").trim())
            .filter(Boolean);
          const unique = Array.from(new Set(names)) as string[];
          if (unique.length > 0) {
            setMentorOptions(unique);
          }
        }
      })
      .catch((err) => {
        console.warn("Could not load mentor profiles:", err);
      });
  }, []);

  // State for editing class Google Drive link
  const [editingClass, setEditingClass] = useState<{ folderId: string; cls: ClassItem } | null>(null);
  const [editDriveUrl, setEditDriveUrl] = useState("");

  // Video preview modal
  const [previewClass, setPreviewClass] = useState<ClassItem | null>(null);

  // Expanded folders map
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const loadCourses = useCallback(async () => {
    try {
      const data = await getAdminCoursesCatalog();
      setCourses(data);
      if (data.length > 0 && drillDownCourseId) {
        const found = data.find((c: CourseCatalogItem) => (c.id || c._id) === drillDownCourseId);
        if (found?.mentorFolders) {
          const initExp: Record<string, boolean> = {};
          found.mentorFolders.forEach((f: FolderItem) => {
            initExp[f.id] = true;
          });
          setExpandedFolders(prev => ({ ...initExp, ...prev }));
        }
      }
    } catch (err) {
      console.error("Failed to load catalog courses:", err);
    } finally {
      setLoading(false);
    }
  }, [drillDownCourseId]);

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

  // Filtered courses based on search & category
  const filteredCourses = useMemo(() => {
    return courses.filter((c: CourseCatalogItem) => {
      const titleMatch = (c.name || c.title || "").toLowerCase().includes(searchQuery.toLowerCase());
      const mentorMatch = (c.instructor || c.mentor || "").toLowerCase().includes(searchQuery.toLowerCase());
      const catMatch = selectedCategory === "All" || c.category === selectedCategory;
      const statusMatch = 
        activeTab === "published" ? (c.status === "Published" || !c.status) :
        activeTab === "archived" ? c.status === "Archived" : true;

      return (titleMatch || mentorMatch) && catMatch && statusMatch;
    });
  }, [courses, searchQuery, selectedCategory, activeTab]);

  const categoriesList = useMemo(() => {
    const set = new Set<string>();
    courses.forEach(c => {
      if (c.category) set.add(c.category);
    });
    return ["All", ...Array.from(set)];
  }, [courses]);

  // Open Edit Course Modal
  const handleOpenEditCourse = (course: CourseCatalogItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingCourse(course);
    setEditCourseTitle(course.name || course.title || "");
    setEditCourseCategory(course.category || "Software Development");
    setEditCourseLevel(course.level || "Intermediate");
    setEditCoursePrice(course.price !== undefined ? String(course.price) : "4999");
    setEditCourseMentor(course.instructor || course.mentor || "");
    setEditCourseStatus(course.status || "Published");
    setEditCourseDescription(course.description || "");
    setEditCourseThumbnail(course.thumbnail || getCourseCover(course));
  };

  // Save Edit Course
  const handleSaveCourseEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const id = editingCourse.id || editingCourse._id;
    if (!id) return;

    setIsSavingEditCourse(true);
    try {
      await updateAdminCourse(id, {
        title: editCourseTitle.trim(),
        name: editCourseTitle.trim(),
        category: editCourseCategory,
        level: editCourseLevel,
        price: parseFloat(editCoursePrice) || 0,
        instructor: editCourseMentor.trim(),
        assignedMentorName: editCourseMentor.trim(),
        status: editCourseStatus,
        thumbnail: editCourseThumbnail.trim(),
        description: editCourseDescription.trim()
      });

      alert(`Course "${editCourseTitle}" updated successfully!`);
      setEditingCourse(null);
      await loadCourses();
    } catch (err: any) {
      console.error("Failed to update course:", err);
      alert(err.message || "Failed to update course");
    } finally {
      setIsSavingEditCourse(false);
    }
  };

  // Delete Course
  const handleDeleteCourse = async (courseId: string, courseTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!courseId) return;
    if (!confirm(`Are you sure you want to permanently delete course "${courseTitle}"?\n\nThis will remove all associated mentor subfolders and classes.`)) return;
    try {
      await deleteAdminCourse(courseId);
      alert(`Course "${courseTitle}" deleted successfully!`);
      if (drillDownCourseId === courseId) {
        setDrillDownCourseId(null);
      }
      await loadCourses();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to delete course");
    }
  };

  // Quick Create Course with Subfolders
  const handleCreateCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createTitle.trim()) {
      alert("Please provide a course title.");
      return;
    }

    setIsCreatingCourse(true);
    try {
      const initialFolders = [];
      if (createInitialFolder && initialFolderName.trim()) {
        initialFolders.push({
          id: `f-${Date.now()}`,
          name: initialFolderName.trim(),
          mentorName: createMentor.trim() || "Assigned Mentor",
          month: initialFolderMonth.trim() || "November 2026",
          driveFolderUrl: initialFolderDriveLink.trim() || undefined,
          classes: [],
          createdAt: Date.now()
        });
      }

      const created = await createAdminCourse({
        name: createTitle.trim(),
        title: createTitle.trim(),
        category: createCategory,
        level: createLevel,
        price: parseFloat(createPrice) || 0,
        instructor: createMentor.trim() || "Enterprise Faculty",
        assignedMentorName: createMentor.trim() || "Enterprise Faculty",
        description: createDescription.trim() || "Comprehensive industry-ready course curriculum.",
        thumbnail: createThumbnail.trim(),
        status: "Published",
        mentorFolders: initialFolders
      });

      alert(`Course "${createTitle}" created successfully!`);
      setShowCreateModal(false);
      setCreateTitle("");
      setCreateDescription("");
      await loadCourses();

      const newId = created?.id || created?._id;
      if (newId) {
        setDrillDownCourseId(newId);
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to create course");
    } finally {
      setIsCreatingCourse(false);
    }
  };

  // Add Folder to DrillDown Course
  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDrillDownCourse || !newFolderName.trim()) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    try {
      await addCourseMentorFolder(courseId, {
        folderName: newFolderName.trim(),
        mentorName: newFolderMentor.trim() || activeDrillDownCourse.assignedMentorName || activeDrillDownCourse.instructor || "Assigned Mentor",
        month: newFolderMonth.trim() || "November 2026",
      });
      setNewFolderName("");
      setNewFolderMentor("");
      setNewFolderMonth("November 2026");
      setNewFolderDriveLink("");
      setShowAddFolder(false);
      await loadCourses();
      alert("Course created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create course");
    }
  };

  // Delete Folder
  const handleDeleteFolder = async (folderId: string, folderName: string) => {
    if (!activeDrillDownCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;
    if (!confirm(`Are you sure you want to delete subfolder "${folderName}"?`)) return;
    try {
      await deleteCourseMentorFolder(courseId, folderId);
      alert(`Subfolder "${folderName}" deleted!`);
      await loadCourses();
    } catch (err) {
      console.error(err);
      alert("Failed to delete subfolder");
    }
  };

  // Add Class to Folder
  const handleAddClass = async (folderId: string) => {
    if (!activeDrillDownCourse || !newClassTitle.trim()) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    try {
      setIsSavingClass(true);
      await addCourseClass(courseId, {
        folderId,
        title: newClassTitle.trim(),
        duration: newClassDuration.trim() || "45 mins",
        description: newClassDescription.trim() || "Course lecture video and practical resources.",
        driveUrl: newClassDriveUrl.trim() || undefined
      });
      setNewClassTitle("");
      setNewClassDuration("45 mins");
      setNewClassDescription("");
      setNewClassDriveUrl("");
      setActiveAddingClassFolderId(null);
      setAddClassModalFolder(null);
      await loadCourses();
      alert("Class added successfully with secure Google Drive stream!");
    } catch (err) {
      console.error(err);
      alert("Failed to add class");
    } finally {
      setIsSavingClass(false);
    }
  };

  // Save Edit Drive Link
  const handleSaveEditDrive = async () => {
    if (!activeDrillDownCourse || !editingClass) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;

    try {
      await updateCourseClass(courseId, {
        folderId: editingClass.folderId,
        classId: editingClass.cls.id,
        driveUrl: editDriveUrl.trim()
      });
      setEditingClass(null);
      setEditDriveUrl("");
      await loadCourses();
      alert("Google Drive video updated for class!");
    } catch (err) {
      console.error(err);
      alert("Failed to update Google Drive link");
    }
  };

  // Delete Class
  const handleDeleteClass = async (folderId: string, classId: string, classTitle: string) => {
    if (!activeDrillDownCourse) return;
    const courseId = activeDrillDownCourse.id || activeDrillDownCourse._id;
    if (!courseId) return;
    if (!confirm(`Are you sure you want to remove "${classTitle}"?`)) return;
    try {
      await deleteCourseClass(courseId, folderId, classId);
      await loadCourses();
    } catch (err) {
      console.error(err);
      alert("Failed to remove class");
    }
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  // Dynamic Metrics computed live
  const totalCoursesCount = courses.length;
  const categoriesCount = new Set(courses.map((c) => c.category).filter(Boolean)).size || (courses.length > 0 ? 1 : 0);
  const totalClassesCount = courses.reduce((acc, c) => {
    const folderClasses = (c.mentorFolders || []).reduce((fAcc: number, f: FolderItem) => fAcc + (f.classes?.length || 0), 0);
    return acc + folderClasses;
  }, 0);
  const totalStudentAssignments = courses.reduce((acc, c) => acc + (c.enrolledCount || 0), 0);

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden w-full max-w-full">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Course Governance"
          subtitle="Admin creates courses with images, descriptions and pricing. Click any course card to manage mentor-wise and month-wise subfolders with Google Drive classes."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Course</span>
              </button>
              <Link
                href="/admin/courses/create"
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-xs"
              >
                Full Page Form
              </Link>
            </div>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Top Dynamic Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Total Main Courses</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {loading ? "..." : totalCoursesCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Live learning tracks</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Active Categories</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {loading ? "..." : categoriesCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Specialized tech domains</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Total Classes Streamed</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] mt-2">
                {loading ? "..." : totalClassesCount}
              </p>
              <p className="text-[11px] text-[#C2410C] font-semibold mt-1">Google Drive video classes</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Enrolled Students</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">
                {loading ? "..." : totalStudentAssignments}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Access verified learners</p>
            </div>
          </div>

          {/* VIEW 1: DRILL-DOWN INTO A SPECIFIC COURSE (Subfolders & Classes) */}
          {activeDrillDownCourse ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Back to cards banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
                <button
                  onClick={() => setDrillDownCourseId(null)}
                  className="px-3.5 py-2 bg-[#F8FAFC] hover:bg-slate-100 border border-[#CBD5E1] text-[#0F172A] text-xs font-extrabold rounded-xl flex items-center gap-2 transition-all cursor-pointer w-fit shadow-xs"
                >
                  <ArrowLeft className="w-4 h-4 text-[#FF5500]" />
                  <span>&larr; Back to All Courses (Cards View)</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Active Course:</span>
                  <select
                    value={activeDrillDownCourse.id || activeDrillDownCourse._id}
                    onChange={(e) => setDrillDownCourseId(e.target.value)}
                    className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id || c._id} value={c.id || c._id}>
                        {c.name || c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Course Detail Hero Banner */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm overflow-hidden relative">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <img
                      src={getCourseCover(activeDrillDownCourse)}
                      alt={activeDrillDownCourse.title || "Course Cover"}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-[#E2E8F0] shadow-sm shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-800 text-[10px] font-extrabold rounded-md">
                          {activeDrillDownCourse.category || "Software Development"}
                        </span>
                        <span className="px-2 py-0.5 bg-[#FFF4ED] text-[#FF5500] text-[10px] font-bold rounded-md">
                          {activeDrillDownCourse.level || "Intermediate"}
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-md">
                          ● {activeDrillDownCourse.status || "Published"}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
                        {activeDrillDownCourse.title || activeDrillDownCourse.name}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-1 max-w-2xl line-clamp-2">
                        {activeDrillDownCourse.description || "Comprehensive syllabus and learning pathway with mentor batches."}
                      </p>
                      <div className="flex items-center gap-4 mt-2.5 text-xs text-[#475569]">
                        <span>Price: <strong className="text-[#0F172A]">₹{activeDrillDownCourse.price || 0}</strong></span>
                        <span>·</span>
                        <span>Mentor: <strong className="text-[#0F172A]">{activeDrillDownCourse.instructor || activeDrillDownCourse.mentor || "Assigned Mentor"}</strong></span>
                        <span>·</span>
                        <span className="text-emerald-600 font-bold">{activeDrillDownCourse.enrolledCount || 0} Students Enrolled</span>
                      </div>
                    </div>
                  </div>

                  {/* Top Action Buttons on Selected Course */}
                  <div className="flex items-center gap-2 flex-wrap self-stretch md:self-auto justify-end">
                    <button
                      onClick={() => setShowAddFolder(true)}
                      className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ADD COURSE</span>
                    </button>
                    <button
                      onClick={() => handleOpenEditCourse(activeDrillDownCourse)}
                      className="px-3.5 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
                      title="Edit Course Details"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-[#FF5500]" />
                      <span>Edit Course</span>
                    </button>
                    <Link
                      href={`/student/courses/${activeDrillDownCourse.id || activeDrillDownCourse._id}`}
                      target="_blank"
                      className="px-3.5 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shadow-xs"
                    >
                      <span>Student View</span>
                      <ExternalLink className="w-3 h-3 text-[#FF5500]" />
                    </Link>
                    <button
                      onClick={(e) => handleDeleteCourse(activeDrillDownCourse.id || activeDrillDownCourse._id || "", activeDrillDownCourse.title || activeDrillDownCourse.name || "Course", e)}
                      className="px-3.5 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shadow-xs"
                      title="Delete Course Permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 2: Month-Wise & Mentor-Wise Course Cards Grid */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      Month-Wise &amp; Mentor-Wise Course Cards
                    </h3>
                  </div>

                  <button
                    onClick={() => {
                      setShowAddFolder(!showAddFolder);
                      setNewFolderName("");
                      setNewFolderMentor(activeDrillDownCourse.assignedMentorName || activeDrillDownCourse.instructor || (mentorOptions[0] || ""));
                      setNewFolderMonth(new Date().toLocaleString("en-US", { month: "long", year: "numeric" }));
                    }}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>ADD COURSE</span>
                  </button>
                </div>

                {/* Form to Add New Subfolder / Batch Card */}
                {showAddFolder && (
                  <form onSubmit={handleAddFolder} className="p-5 bg-white border border-[#E2E8F0] rounded-2xl space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        Add Course
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setShowAddFolder(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                      >
                        ✕ Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Course Title *</label>
                        <input
                          type="text"
                          placeholder="e.g. November 2026 Batch"
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-semibold outline-none focus:border-[#FF5500]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Mentor Name *</label>
                        <select
                          value={newFolderMentor}
                          onChange={(e) => setNewFolderMentor(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-semibold outline-none focus:border-[#FF5500]"
                          required
                        >
                          <option value="">Select Mentor from Mentor Access</option>
                          {mentorOptions.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Month / Cohort</label>
                        <input
                          type="text"
                          placeholder="e.g. November 2026"
                          value={newFolderMonth}
                          onChange={(e) => setNewFolderMonth(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                      >
                        ADD COURSE
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddFolder(false)}
                        className="px-4 py-2 bg-white border border-[#E2E8F0] text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* SUBFOLDER COURSES: CARD GRID VIEW (No Accordion Table) */}
                {(!activeDrillDownCourse.mentorFolders || activeDrillDownCourse.mentorFolders.length === 0) ? (
                  <div className="p-12 text-center bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-2xl">
                    <Folder className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-base font-bold text-slate-700">No Month or Mentor Course Cards Created Yet</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      Create subfolder course cards for this main track (e.g. October Batch, November Batch). Each card holds Class 1, Class 2, Class 3, Class 4, Class 5...
                    </p>
                    <button
                      onClick={() => setShowAddFolder(true)}
                      className="mt-4 px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                    >
                      Create Course Card
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {activeDrillDownCourse.mentorFolders.map((folder: FolderItem) => {
                      const classesList = folder.classes || [];
                      const isAddingClass = activeAddingClassFolderId === folder.id;

                      return (
                        <div 
                          key={folder.id} 
                          className="bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                        >
                          {/* Card Top Banner */}
                          <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white relative">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#FF5500] text-white uppercase tracking-wider">
                                🗓️ {folder.month || "Active Batch"}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleDeleteFolder(folder.id, folder.name)}
                                  className="p-1 bg-white/10 hover:bg-red-500/80 text-white rounded-lg transition-colors cursor-pointer"
                                  title="Delete Course Card"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <div className="mt-2.5">
                              <span className="text-[10px] text-orange-400 font-extrabold uppercase tracking-wide">
                                Subfolder Course
                              </span>
                              <h3 className="text-sm sm:text-base font-extrabold text-white line-clamp-1">
                                {folder.name}
                              </h3>
                              <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5">
                                <span>Mentor:</span>
                                <strong className="text-white">{folder.mentorName || "Assigned Mentor"}</strong>
                              </p>
                            </div>
                          </div>

                          {/* Card Body: Classes Stack (Class 1, 2, 3, 4, 5...) */}
                          <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                <span className="text-xs font-bold text-slate-700">Course Classes</span>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-extrabold rounded-md">
                                  {classesList.length} Classes
                                </span>
                              </div>

                              <div className="mt-2.5 space-y-2 max-h-64 overflow-y-auto pr-1">
                                {classesList.length === 0 ? (
                                  <div className="py-6 text-center text-xs text-slate-400 italic">
                                    No classes added yet. Click &quot;+ Add Class&quot; below to add Class 1.
                                  </div>
                                ) : (
                                  classesList.map((cls: ClassItem, cIdx: number) => (
                                    <div 
                                      key={cls.id || cIdx}
                                      className="p-2.5 bg-[#F8FAFC] hover:bg-slate-100/90 border border-[#E2E8F0] rounded-xl flex items-center justify-between gap-2 transition-colors"
                                    >
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center shrink-0 font-bold text-xs">
                                          {cIdx + 1}
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-xs font-bold text-[#0F172A] truncate">
                                            {cls.title}
                                          </p>
                                          <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
                                            <span>⏱ {cls.duration || "45m"}</span>
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          onClick={() => setPreviewClass(cls)}
                                          className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-[10px] font-bold rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer"
                                          title="Preview Video"
                                        >
                                          <Play className="w-2.5 h-2.5 text-[#FF5500] fill-[#FF5500]" />
                                          <span>Preview</span>
                                        </button>
                                        <button
                                          onClick={() => {
                                            setEditingClass({ folderId: folder.id, cls });
                                            setEditDriveUrl(cls.videoUrl || cls.driveUrl || "");
                                          }}
                                          className="p-1 hover:bg-slate-200 rounded text-slate-500 cursor-pointer"
                                          title="Edit Drive Link"
                                        >
                                          <Edit2 className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteClass(folder.id, cls.id, cls.title)}
                                          className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-500 cursor-pointer"
                                          title="Remove Class"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>

                            {/* Card Action: + Add Class Button opens modern modal */}
                            <button
                              onClick={() => {
                                setAddClassModalFolder(folder);
                                setNewClassTitle(`Class ${classesList.length + 1}: `);
                                setNewClassDuration("45 mins");
                                setNewClassDescription("Curriculum video lecture and practical code walk-through.");
                                setNewClassDriveUrl("");
                              }}
                              className="w-full py-2 bg-[#F8FAFC] hover:bg-[#FFF4ED] hover:text-[#FF5500] border border-[#E2E8F0] hover:border-[#FFCCB3] text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer mt-2"
                            >
                              <Plus className="w-3.5 h-3.5 text-[#FF5500]" />
                              <span>Add Class {classesList.length + 1}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* VIEW 2: ALL COURSES CARDS GRID */
            <div className="space-y-6">
              {/* Filter & Search Bar */}
              <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative w-full">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search courses by title, mentor or keyword..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Category Pills Filter */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {categoriesList.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-[#FF5500] text-white shadow-xs"
                          : "bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-[#E2E8F0]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Course Cards Grid */}
              {loading ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-[#E2E8F0]">
                  <p className="text-xs font-bold text-slate-500">Loading courses from MongoDB Atlas...</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="p-16 text-center bg-white border border-dashed border-[#CBD5E1] rounded-2xl space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">No courses found</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    No courses match your filter. Click &quot;+ Create Course&quot; to add a new course with cover image and mentor batches.
                  </p>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-[#FF5500] text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Create Course
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCourses.map((c: CourseCatalogItem) => {
                    const title = c.name || c.title || "Untitled Course";
                    const mentor = c.instructor || c.mentor || "Assigned Mentor";
                    const status = c.status || "Published";
                    const foldersCount = c.mentorFolders?.length || 0;
                    const classesCount = (c.mentorFolders || []).reduce((acc: number, f: FolderItem) => acc + (f.classes?.length || 0), 0);
                    const cover = getCourseCover(c);

                    return (
                      <div
                        key={c.id || c._id || title}
                        onClick={() => setDrillDownCourseId(c.id || c._id || "")}
                        className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col group cursor-pointer"
                      >
                        {/* Cover Image Container */}
                        <div className="relative h-48 w-full bg-slate-900 overflow-hidden shrink-0">
                          <img
                            src={cover}
                            alt={title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 bg-white/95 backdrop-blur-xs text-[#0F172A] text-[10px] font-black rounded-lg shadow-xs">
                              {c.category || "Software Development"}
                            </span>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md shadow-xs ${
                              status === "Published" ? "bg-emerald-500 text-white" :
                              status === "In review" ? "bg-amber-500 text-white" :
                              "bg-slate-600 text-white"
                            }`}>
                              ● {status}
                            </span>
                          </div>

                          {/* Bottom Fee Tag */}
                          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                            <div>
                              <span className="text-[10px] font-semibold text-slate-300 block">Course Price</span>
                              <span className="text-xl font-black text-white">₹{c.price || 0}</span>
                            </div>
                            <span className="px-2 py-0.5 bg-black/50 backdrop-blur-xs text-slate-200 text-[10px] font-bold rounded">
                              {c.level || "Intermediate"}
                            </span>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2">
                            <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#FF5500] transition-colors line-clamp-1">
                              {title}
                            </h3>
                            <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                              {c.description || "Master industry standards and career-ready practical capabilities."}
                            </p>
                          </div>

                          <div className="space-y-3 pt-2 border-t border-slate-100">
                            {/* Mentor Row */}
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold text-[10px] flex items-center justify-center border border-[#FFCCB3]">
                                  {mentor.charAt(0)}
                                </div>
                                <span className="font-bold text-[#0F172A] truncate max-w-[150px]">{mentor}</span>
                              </div>
                              <span className="text-[11px] font-bold text-emerald-600">
                                {c.enrolledCount || 0} Students Enrolled
                              </span>
                            </div>

                            {/* Folders & Classes Indicator Pill */}
                            <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between text-[11px] text-[#475569]">
                              <span className="flex items-center gap-1 font-bold text-slate-700">
                                <Folder className="w-3.5 h-3.5 text-[#FF5500]" />
                                <span>{foldersCount} Mentor Subfolder{foldersCount === 1 ? "" : "s"}</span>
                              </span>
                              <span className="flex items-center gap-1 font-bold text-slate-700">
                                <Video className="w-3.5 h-3.5 text-blue-500" />
                                <span>{classesCount} Classes</span>
                              </span>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="flex items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={(e) => handleOpenEditCourse(c, e)}
                                className="px-3 py-2 bg-white border border-[#CBD5E1] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shadow-2xs"
                                title="Edit Course"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#FF5500]" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={(e) => handleDeleteCourse(c.id || c._id || "", title, e)}
                                className="px-2.5 py-2 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shadow-2xs"
                                title="Delete Course"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                              </button>
                              <button
                                onClick={() => setDrillDownCourseId(c.id || c._id || "")}
                                className="flex-1 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-extrabold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <span>Open Folders &amp; Classes</span>
                                <span>&rarr;</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Optional Catalog Table View at Bottom for Admin Fast Inspection */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">All Courses Spreadsheet View ({courses.length} courses)</h3>
                    <p className="text-xs text-[#64748B]">Alternative tabular view synced with MongoDB Atlas.</p>
                  </div>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Course</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                        <th className="pb-3">Course / Cover</th>
                        <th className="pb-3">Category &amp; Price</th>
                        <th className="pb-3">Assigned Mentor</th>
                        <th className="pb-3">Subfolders / Classes</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {filteredCourses.map((c: CourseCatalogItem) => {
                        const title = c.name || c.title || "Untitled Course";
                        const mentor = c.instructor || c.mentor || "Assigned Mentor";
                        const status = c.status || "Published";
                        const foldersCount = c.mentorFolders?.length || 0;
                        const classesCount = (c.mentorFolders || []).reduce((acc: number, f: FolderItem) => acc + (f.classes?.length || 0), 0);

                        return (
                          <tr key={c.id || c._id || title} className="hover:bg-[#F8FAFC] transition-colors">
                            <td className="py-3.5 font-bold text-[#0F172A]">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={getCourseCover(c)}
                                  alt={title}
                                  className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                                />
                                <span>{title}</span>
                              </div>
                            </td>
                            <td className="py-3.5 text-[#475569]">
                              <span>{c.category || "General"}</span> · <strong className="text-[#0F172A]">₹{c.price || 0}</strong>
                            </td>
                            <td className="py-3.5 text-[#475569]">{mentor}</td>
                            <td className="py-3.5 text-[#64748B]">
                              <span className="font-semibold text-slate-700">{foldersCount} folders</span> · {classesCount} classes
                            </td>
                            <td className="py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                status === "Published" ? "bg-emerald-100 text-emerald-700" :
                                status === "In review" ? "bg-amber-100 text-amber-700" :
                                "bg-slate-100 text-slate-700"
                              }`}>
                                {status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                <button
                                  onClick={() => setDrillDownCourseId(c.id || c._id || "")}
                                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-slate-50 transition-colors shadow-2xs"
                                >
                                  Open Folders &rarr;
                                </button>
                                <button
                                  onClick={(e) => handleOpenEditCourse(c, e)}
                                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-100 flex items-center gap-1 transition-colors shadow-2xs"
                                >
                                  <Edit2 className="w-3 h-3 text-[#FF5500]" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  onClick={(e) => handleDeleteCourse(c.id || c._id || "", title, e)}
                                  className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-1 transition-colors shadow-2xs"
                                >
                                  <Trash2 className="w-3 h-3 text-red-500" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* CREATE MAIN COURSE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-[#0F172A]">Create New Course</h4>
                <p className="text-xs text-[#64748B]">Provide title, cover image, fee and description.</p>
              </div>
              <button 
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Presets */}
            <div>
              <label className="block text-[11px] font-bold text-[#64748B] mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
                <span>Autofill from Presets:</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COVER_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setCreateTitle(p.title);
                      setCreateCategory(p.cat);
                      setCreateMentor(p.mentor);
                      setCreatePrice(p.price);
                      setCreateThumbnail(p.image);
                      setCreateDescription(p.desc);
                      setInitialFolderName(`${p.title.split(" ")[0]} - November 2026 Batch`);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-[#FFF4ED] hover:text-[#FF5500] hover:border-[#FFCCB3] border border-slate-200 text-slate-700 text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    + {p.name}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateCourseSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[#64748B] font-bold mb-1">Course Title *</label>
                <input
                  type="text"
                  placeholder="e.g. JAVA MASTERCLASS or PYTHON & AI/ML"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Category</label>
                  <select
                    value={createCategory}
                    onChange={(e) => setCreateCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="Software Development">Software Development</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Product & Business">Product & Business</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Level</label>
                  <select
                    value={createLevel}
                    onChange={(e) => setCreateLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    placeholder="4999"
                    value={createPrice}
                    onChange={(e) => setCreatePrice(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Assigned Mentor</label>
                  <select
                    value={createMentor}
                    onChange={(e) => setCreateMentor(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="">Select Mentor from Mentor Access</option>
                    {mentorOptions.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Course Description *</label>
                <textarea
                  rows={2}
                  placeholder="Overview of syllabus, modules, and skills learned..."
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                />
              </div>

              {/* Cover Image URL & Picker */}
              <div>
                <label className="block text-[#64748B] font-bold mb-1">Cover Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={createThumbnail}
                  onChange={(e) => setCreateThumbnail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none font-mono focus:border-[#FF5500]"
                />
              </div>

              {/* Initial Mentor Subfolder Option */}
              <div className="p-3.5 bg-[#FFF4ED]/60 border border-[#FFCCB3] rounded-xl space-y-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={createInitialFolder}
                    onChange={(e) => setCreateInitialFolder(e.target.checked)}
                    className="w-4 h-4 rounded text-[#FF5500]"
                  />
                  <span>Create Initial Mentor / Month Subfolder</span>
                </label>
                {createInitialFolder && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Batch Name (e.g. Nov 2026 Batch)"
                      value={initialFolderName}
                      onChange={(e) => setInitialFolderName(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Month (e.g. November 2026)"
                      value={initialFolderMonth}
                      onChange={(e) => setInitialFolderMonth(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingCourse}
                  className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {isCreatingCourse ? "Creating..." : "Create Course &amp; Subfolders"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-[#0F172A]">Edit Course</h4>
                <p className="text-xs text-[#64748B]">Update image, fee, title, mentor and description.</p>
              </div>
              <button 
                type="button"
                onClick={() => setEditingCourse(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourseEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Course Title *</label>
                <input
                  type="text"
                  value={editCourseTitle}
                  onChange={(e) => setEditCourseTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Category</label>
                  <select
                    value={editCourseCategory}
                    onChange={(e) => setEditCourseCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="Software Development">Software Development</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="UI/UX Design">UI/UX Design</option>
                    <option value="Product & Business">Product & Business</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Level</label>
                  <select
                    value={editCourseLevel}
                    onChange={(e) => setEditCourseLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={editCoursePrice}
                    onChange={(e) => setEditCoursePrice(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#64748B] mb-1">Status</label>
                  <select
                    value={editCourseStatus}
                    onChange={(e) => setEditCourseStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="Published">Published</option>
                    <option value="In review">In review</option>
                    <option value="Draft">Draft</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Assigned Mentor</label>
                <select
                  value={editCourseMentor}
                  onChange={(e) => setEditCourseMentor(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                >
                  <option value="">Select Mentor from Mentor Access</option>
                  {mentorOptions.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={editCourseThumbnail}
                  onChange={(e) => setEditCourseThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none font-mono focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Description</label>
                <textarea
                  value={editCourseDescription}
                  onChange={(e) => setEditCourseDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    const id = editingCourse.id || editingCourse._id || "";
                    const title = editingCourse.name || editingCourse.title || "Course";
                    setEditingCourse(null);
                    handleDeleteCourse(id, title);
                  }}
                  className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-1.5 transition-colors border border-transparent hover:border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Course</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCourse(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEditCourse}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    {isSavingEditCourse ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CLASS DRIVE MODAL */}
      {editingClass && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-bold text-[#0F172A]">Update Google Drive Video</h4>
                <p className="text-xs text-[#64748B]">{editingClass.cls.title}</p>
              </div>
              <button 
                onClick={() => setEditingClass(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#64748B] mb-1">
                Google Drive URL or File ID
              </label>
              <input
                type="text"
                placeholder="https://drive.google.com/file/d/1.../view"
                value={editDriveUrl}
                onChange={(e) => setEditDriveUrl(e.target.value)}
                className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs outline-none font-mono"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingClass(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEditDrive}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
              >
                Save Drive Video
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIDEO PREVIEW MODAL */}
      {previewClass && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-5 shadow-2xl space-y-3.5 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <h4 className="text-sm font-extrabold text-white">{previewClass.title}</h4>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{previewClass.description || "Course lecture video and resources."}</p>
              </div>
              <button 
                onClick={() => setPreviewClass(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close Player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black max-h-[460px] border border-slate-800">
              {/* Invisible blocker over Google Drive top-right pop-out/share button */}
              <div 
                className="absolute top-0 right-0 w-24 h-16 z-30 bg-transparent cursor-default select-none pointer-events-auto"
                title=""
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
              />

              {/* Clean top header banner hiding Google Drive native icons */}
              <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/90 via-black/40 to-transparent pointer-events-none z-20 flex items-center justify-between px-3">
                <span className="text-[10px] font-bold text-slate-300 drop-shadow-sm flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]"></span>
                  GEONIXA SECURE STREAM
                </span>
              </div>

              {previewClass.driveFileId || (previewClass.videoUrl && previewClass.videoUrl.includes("drive.google.com")) ? (
                <iframe
                  src={
                    previewClass.videoUrl?.includes("/preview") 
                      ? previewClass.videoUrl 
                      : `https://drive.google.com/file/d/${previewClass.driveFileId || extractGoogleDriveId(previewClass.videoUrl || '').fileId}/preview`
                  }
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              ) : previewClass.videoUrl?.includes("youtube") || previewClass.videoUrl?.includes("youtu.be") ? (
                <iframe
                  src={extractGoogleDriveId(previewClass.videoUrl).embedUrl}
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video
                  src={previewClass.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="p-3 bg-slate-800/80 border border-slate-700/70 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span>Duration:</span>
                  <strong className="text-orange-400 font-bold">{previewClass.duration || "45 mins"}</strong>
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-bold">
                  ✓ Streaming Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                💡 <strong className="text-slate-200">Google Drive Permission Check:</strong> Make sure the video in Google Drive has General Access set to <em>&quot;Anyone with the link can view&quot;</em>. If Google is processing a newly uploaded video, it may take 1-3 minutes to transcode.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODERN ADD NEW CLASS MODAL */}
      {addClassModalFolder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#0F172A]">Add New Class</h4>
                  <p className="text-xs text-[#64748B]">
                    Batch: <strong className="text-[#0F172A]">{addClassModalFolder.name}</strong> · Mentor: {addClassModalFolder.mentorName || "Assigned Mentor"}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setAddClassModalFolder(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleAddClass(addClassModalFolder.id);
              }} 
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-[#64748B] font-bold mb-1">
                  Class Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Class 2: Object-Oriented Programming & Principles"
                  value={newClassTitle}
                  onChange={(e) => setNewClassTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[#64748B] font-bold">Duration</label>
                  <div className="flex items-center gap-1">
                    {["30 mins", "45 mins", "60 mins", "90 mins"].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setNewClassDuration(d)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                          newClassDuration === d 
                            ? "bg-[#FF5500] text-white" 
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="e.g. 45 mins"
                  value={newClassDuration}
                  onChange={(e) => setNewClassDuration(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">
                  Google Drive Video Link or File ID *
                </label>
                <input
                  type="text"
                  placeholder="Paste https://drive.google.com/file/d/1.../view or file ID"
                  value={newClassDriveUrl}
                  onChange={(e) => setNewClassDriveUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-mono text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                  required
                />

                {/* Live validation feedback */}
                {(() => {
                  const parsed = extractGoogleDriveId(newClassDriveUrl);
                  if (parsed.isDrive && parsed.fileId) {
                    return (
                      <div className="mt-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Google Drive Video File Detected (ID: {parsed.fileId.slice(0, 8)}...)</span>
                        </div>
                        <p className="text-[10px] text-emerald-700">
                          ✓ Auto-converted to stream embed: <span className="font-mono">{parsed.embedUrl}</span>
                        </p>
                      </div>
                    );
                  }
                  if (parsed.isYouTube) {
                    return (
                      <div className="mt-2 p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-[11px] font-bold text-blue-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>YouTube stream link recognized and ready to embed</span>
                      </div>
                    );
                  }
                  return (
                    <p className="text-[10px] text-slate-400 mt-1">
                      Paste any Google Drive sharing link. Make sure the file setting is <em>&quot;Anyone with the link can view&quot;</em>.
                    </p>
                  );
                })()}
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Class Description / Topics</label>
                <textarea
                  rows={2}
                  placeholder="Summary of lecture, agenda, and concepts covered in this class..."
                  value={newClassDescription}
                  onChange={(e) => setNewClassDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] resize-none"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2">
                <span className="text-amber-600 text-sm">💡</span>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  <strong>Student Playback Tip:</strong> In Google Drive, open the video file &rarr; click <strong>Share</strong> &rarr; under General Access choose <strong>&quot;Anyone with the link can view&quot;</strong>. This ensures students can watch without authentication errors.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddClassModalFolder(null)}
                  className="px-4 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingClass}
                  className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-300 text-white text-xs font-bold rounded-xl shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isSavingClass ? "Saving..." : `Save Class ${(addClassModalFolder.classes?.length || 0) + 1}`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      

    </div>
  );
}
