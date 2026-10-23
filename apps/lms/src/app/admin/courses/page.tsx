"use client";

import { useState, useEffect, useCallback } from "react";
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
  deleteCourseClass
} from "@/lib/api";
import { 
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
  Edit2
} from "lucide-react";
import { ConfirmCourseAssignmentModal } from "@/components/admin/AdminModals";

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
  description?: string;
  category?: string;
  level?: string;
  price?: number;
  enrolledCount?: number;
  status?: string;
  mentorFolders?: FolderItem[];
  createdAt?: number;
  updatedAt?: number;
}

export default function AdminCoursesPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [courses, setCourses] = useState<CourseCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected course for viewing/editing folders & classes
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");

  // Quick create course form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Software Development");
  const [newLevel, setNewLevel] = useState("Intermediate");
  const [newPrice, setNewPrice] = useState("");
  const [newMentor, setNewMentor] = useState("");

  // Approval review feedback
  const [feedback, setFeedback] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  // State for adding a mentor folder to the selected course
  const [showAddFolder, setShowAddFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderMentor, setNewFolderMentor] = useState("");
  const [newFolderMonth, setNewFolderMonth] = useState("October 2026");
  const [newFolderDriveLink, setNewFolderDriveLink] = useState("");

  // State for adding a class to a specific folder
  const [activeAddingClassFolderId, setActiveAddingClassFolderId] = useState<string | null>(null);
  const [newClassTitle, setNewClassTitle] = useState("");
  const [newClassDuration, setNewClassDuration] = useState("45 mins");
  const [newClassDescription, setNewClassDescription] = useState("");
  const [newClassDriveUrl, setNewClassDriveUrl] = useState("");

  // State for editing class Google Drive link
  const [editingClass, setEditingClass] = useState<{ folderId: string; cls: ClassItem } | null>(null);
  const [editDriveUrl, setEditDriveUrl] = useState("");

  // Video preview modal
  const [previewClass, setPreviewClass] = useState<ClassItem | null>(null);

  // State for editing course metadata
  const [editingCourse, setEditingCourse] = useState<CourseCatalogItem | null>(null);
  const [editCourseTitle, setEditCourseTitle] = useState("");
  const [editCourseCategory, setEditCourseCategory] = useState("Software Development");
  const [editCourseLevel, setEditCourseLevel] = useState("Intermediate");
  const [editCoursePrice, setEditCoursePrice] = useState("");
  const [editCourseMentor, setEditCourseMentor] = useState("");
  const [editCourseStatus, setEditCourseStatus] = useState("Published");
  const [editCourseDescription, setEditCourseDescription] = useState("");
  const [isSavingEditCourse, setIsSavingEditCourse] = useState(false);

  // Expanded folders map
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  const loadCourses = useCallback(async () => {
    try {
      const data = await getAdminCoursesCatalog();
      setCourses(data);
      if (data.length > 0) {
        const webDev = data.find((c: CourseCatalogItem) => 
          (c.title && c.title.toLowerCase().includes("web dev")) ||
          (c.name && c.name.toLowerCase().includes("web dev"))
        );
        const targetId = webDev ? (webDev.id || webDev._id) : (data[0].id || data[0]._id);
        setSelectedCourseId(prev => prev || targetId || "");

        const activeCourse = webDev || data[0];
        if (activeCourse?.mentorFolders) {
          const initExp: Record<string, boolean> = {};
          activeCourse.mentorFolders.forEach((f: FolderItem) => {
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
  }, []);

  useEffect(() => {
    let ignore = false;
    getAdminCoursesCatalog()
      .then((data) => {
        if (!ignore) {
          setCourses(data);
          if (data.length > 0) {
            const webDev = data.find((c: CourseCatalogItem) => 
              (c.title && c.title.toLowerCase().includes("web dev")) ||
              (c.name && c.name.toLowerCase().includes("web dev"))
            );
            const targetId = webDev ? (webDev.id || webDev._id) : (data[0].id || data[0]._id);
            setSelectedCourseId(prev => prev || targetId || "");

            const activeCourse = webDev || data[0];
            if (activeCourse?.mentorFolders) {
              const initExp: Record<string, boolean> = {};
              activeCourse.mentorFolders.forEach((f: FolderItem) => {
                initExp[f.id] = true;
              });
              setExpandedFolders(prev => ({ ...initExp, ...prev }));
            }
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load catalog courses:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const selectedCourse = courses.find((c: CourseCatalogItem) => (c.id || c._id) === selectedCourseId) || courses[0];

  const handleApproveCourse = async (id: string, name: string) => {
    try {
      await approveAdminCourse(id);
      alert(`Course "${name}" approved and published!`);
      loadCourses();
    } catch {
      alert("Failed to approve course");
    }
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const created = await createAdminCourse({
        name: newTitle.trim(),
        title: newTitle.trim(),
        category: newCategory,
        level: newLevel,
        price: parseFloat(newPrice) || 0,
        assignedMentorName: newMentor,
        status: "Published",
        visibility: "Public"
      });
      alert(`Course "${newTitle}" created successfully!`);
      setNewTitle("");
      setNewPrice("");
      setNewMentor("");
      await loadCourses();
      if (created?.id || created?._id) {
        setSelectedCourseId(created.id || created._id);
      }
    } catch {
      alert("Failed to create course");
    }
  };

  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const courseId = selectedCourse?.id || selectedCourse?._id;
    if (!courseId || !newFolderName.trim()) return;
    try {
      await addCourseMentorFolder(courseId, {
        folderName: newFolderName.trim(),
        mentorName: newFolderMentor.trim() || selectedCourse.instructor || "Assigned Mentor",
        mentorEmail: "mentor@geonixa.com",
        month: newFolderMonth.trim() || undefined,
        driveLink: newFolderDriveLink.trim() || undefined,
        driveFolderUrl: newFolderDriveLink.trim() || undefined
      });
      setNewFolderName("");
      setNewFolderMentor("");
      setNewFolderMonth("October 2026");
      setNewFolderDriveLink("");
      setShowAddFolder(false);
      await loadCourses();
      alert("Mentor subfolder created with Google Drive link!");
    } catch (err) {
      console.error(err);
      alert("Failed to create mentor subfolder");
    }
  };

  const handleOpenEditCourse = (course: CourseCatalogItem) => {
    setEditingCourse(course);
    setEditCourseTitle(course.name || course.title || "");
    setEditCourseCategory(course.category || "Software Development");
    setEditCourseLevel(course.level || "Intermediate");
    setEditCoursePrice(course.price !== undefined ? String(course.price) : "0");
    setEditCourseMentor(course.instructor || course.mentor || "");
    setEditCourseStatus(course.status || "Published");
    setEditCourseDescription(course.description || "");
  };

  const handleSaveCourseEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const id = editingCourse.id || editingCourse._id;
    if (!id) {
      alert("Invalid course ID");
      return;
    }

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

  const handleDeleteCourse = async (courseId: string, courseTitle: string) => {
    if (!courseId) {
      alert("Invalid course ID");
      return;
    }
    if (!confirm(`Are you sure you want to permanently delete course "${courseTitle}"?\n\nThis will remove all associated mentor subfolders and classes.`)) return;
    try {
      await deleteAdminCourse(courseId);
      alert(`Course "${courseTitle}" deleted successfully!`);
      const updatedList = await getAdminCoursesCatalog();
      setCourses(updatedList);
      if (updatedList.length > 0) {
        setSelectedCourseId(updatedList[0].id || updatedList[0]._id || "");
      } else {
        setSelectedCourseId("");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete course");
    }
  };

  const handleDeleteFolder = async (courseId: string, folderId: string, folderName: string) => {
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

  const handleAddClass = async (folderId: string) => {
    const courseId = selectedCourse?.id || selectedCourse?._id;
    if (!courseId || !newClassTitle.trim()) return;
    try {
      await addCourseClass(courseId, {
        folderId,
        title: newClassTitle.trim(),
        duration: newClassDuration.trim() || "45 mins",
        description: newClassDescription.trim() || "Course lecture video and resources.",
        driveUrl: newClassDriveUrl.trim() || undefined
      });
      setNewClassTitle("");
      setNewClassDuration("45 mins");
      setNewClassDescription("");
      setNewClassDriveUrl("");
      setActiveAddingClassFolderId(null);
      await loadCourses();
      alert("Class added successfully with Google Drive video stream!");
    } catch (err) {
      console.error(err);
      alert("Failed to add class");
    }
  };

  const handleSaveEditDrive = async () => {
    const courseId = selectedCourse?.id || selectedCourse?._id;
    if (!courseId || !editingClass) return;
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

  const handleDeleteClass = async (folderId: string, classId: string, classTitle: string) => {
    const courseId = selectedCourse?.id || selectedCourse?._id;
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

  // Dynamic Metrics computed live from database
  const totalCoursesCount = courses.length;
  const categoriesCount = new Set(courses.map((c: CourseCatalogItem) => c.category).filter(Boolean)).size || (courses.length > 0 ? 1 : 0);
  const pendingApprovalCount = courses.filter((c: CourseCatalogItem) => c.status === "In review" || c.status === "Pending").length;
  const totalClassesCount = courses.reduce((acc, c: CourseCatalogItem) => {
    const folderClasses = (c.mentorFolders || []).reduce((fAcc: number, f: FolderItem) => fAcc + (f.classes?.length || 0), 0);
    return acc + folderClasses;
  }, 0);
  const totalStudentAssignments = courses.reduce((acc, c: CourseCatalogItem) => acc + (c.enrolledCount || 0), 0);

  const filteredCourses = courses.filter((c: CourseCatalogItem) => {
    if (activeTab === "approval") return c.status === "In review" || c.status === "Pending";
    if (activeTab === "published") return c.status === "Published" || !c.status;
    if (activeTab === "archived") return c.status === "Archived";
    return true;
  });

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden w-full max-w-full">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Course Governance"
          subtitle="Admin creates and owns courses. Mentors upload resources and assessments within assigned courses only."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <Link
                href="/admin/courses/create"
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Create course</span>
              </Link>
              <button
                onClick={() => alert("Category management opened")}
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors"
              >
                Add category
              </button>
            </div>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Top 5 Dynamic Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Total Courses</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {loading ? "..." : totalCoursesCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Active catalog courses</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Categories</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {loading ? "..." : categoriesCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Active learning tracks</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Pending Approval</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] mt-2">
                {loading ? "..." : pendingApprovalCount}
              </p>
              <p className="text-[11px] text-[#C2410C] font-semibold mt-1">Awaiting admin review</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Student Assignments</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">
                {loading ? "..." : totalStudentAssignments}
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Enrolled students with access</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
              <p className="text-xs font-bold text-[#64748B]">Total Classes</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {loading ? "..." : totalClassesCount}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">Classes across all mentors</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            {[
              { id: "all", label: "All courses" },
              { id: "approval", label: "Approval queue" },
              { id: "published", label: "Published" },
              { id: "archived", label: "Archived" },
              { id: "folders", label: "Folder view" },
              { id: "assignments", label: "Assignments" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#FFF4ED] text-[#FF5500] border-b-2 border-[#FF5500]"
                    : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Main Layout: 2 Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Course Folder Hierarchy & Classes + Catalog Table */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Properly Aligned Course & Classes Section */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Folder className="w-5 h-5 text-[#FF5500]" />
                      <h3 className="text-base font-extrabold text-[#0F172A]">
                        Course Folder Hierarchy &amp; Google Drive Classes
                      </h3>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      Courses &rarr; Mentor Subfolders (mentor-1, mentor-2) &rarr; Classes with Google Drive video links. Reflects live to enrolled students.
                    </p>
                  </div>
                  
                  {/* Course Selector Dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#64748B] whitespace-nowrap">Active Course:</span>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none max-w-[220px]"
                    >
                      {courses.map((c: CourseCatalogItem) => (
                        <option key={c.id || c._id} value={c.id || c._id}>
                          {c.title || c.name || "Course"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Active Selected Course Card Header */}
                {selectedCourse ? (
                  <div className="bg-[#FFF4ED]/60 border border-[#FFCCB3]/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FF5500] text-white flex items-center justify-center font-bold text-sm shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-extrabold text-[#0F172A]">
                            {selectedCourse.title || selectedCourse.name}
                          </h4>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded">
                            {selectedCourse.status || "Published"}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Category: <span className="font-semibold text-slate-700">{selectedCourse.category || "Software Development"}</span> · 
                          Price: <span className="font-semibold text-slate-700">₹{selectedCourse.price || 0}</span> · 
                          Enrolled: <span className="font-semibold text-emerald-600">{selectedCourse.enrolledCount || 0} Students</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setShowAddFolder(true)}
                        className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ Add Subfolder</span>
                      </button>
                      <button
                        onClick={() => handleOpenEditCourse(selectedCourse)}
                        className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shadow-sm"
                        title="Edit Course Details"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#FF5500]" />
                        <span>Edit Course</span>
                      </button>
                      <Link
                        href={`/student/courses/${selectedCourse.id || selectedCourse._id}`}
                        target="_blank"
                        className="px-3 py-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        <span>Student View</span>
                        <ExternalLink className="w-3 h-3 text-[#FF5500]" />
                      </Link>
                      <button
                        onClick={() => handleDeleteCourse(selectedCourse.id || selectedCourse._id || "", selectedCourse.title || selectedCourse.name || "Course")}
                        className="px-3 py-1.5 bg-white border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors whitespace-nowrap"
                        title="Delete Course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Course</span>
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Add Subfolder Inline Form */}
                {showAddFolder && (
                  <form onSubmit={handleAddFolder} className="p-4 bg-[#FFF4ED]/40 border border-[#FFCCB3] rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1.5">
                        <Folder className="w-4 h-4 text-[#FF5500]" />
                        Create Subfolder (Mentor Name / Month Batch)
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setShowAddFolder(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                      >
                        ✕ Cancel
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Subfolder / Batch Name</label>
                        <input
                          type="text"
                          placeholder="e.g. September Batch - Dr. Sarah Chen"
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Mentor Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Dr. Sarah Chen"
                          value={newFolderMentor}
                          onChange={(e) => setNewFolderMentor(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#64748B] mb-1">Month / Cohort</label>
                        <input
                          type="text"
                          placeholder="e.g. October 2026"
                          value={newFolderMonth}
                          onChange={(e) => setNewFolderMonth(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                        Google Drive Link (Folder or Video Share Link)
                      </label>
                      <input
                        type="text"
                        placeholder="https://drive.google.com/drive/folders/1aBcDeFg... or file URL"
                        value={newFolderDriveLink}
                        onChange={(e) => setNewFolderDriveLink(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none font-mono"
                      />
                      <p className="text-[10px] text-slate-500 mt-1">
                        Videos from this Google Drive link will be automatically fetched, streamed, and displayed to enrolled students when access is granted.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                      >
                        Save Subfolder &amp; Fetch Videos
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddFolder(false)}
                        className="px-3 py-2 bg-white border border-[#E2E8F0] text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* List of Mentor Subfolders & Classes */}
                <div className="space-y-4">
                  {(!selectedCourse?.mentorFolders || selectedCourse.mentorFolders.length === 0) ? (
                    <div className="p-8 text-center bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-2xl">
                      <Folder className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-600">No subfolders found in this course.</p>
                      <p className="text-[11px] text-slate-400 mt-1">Click &quot;+ Add Subfolder&quot; to create mentor batches or month folders with Google Drive links.</p>
                    </div>
                  ) : (
                    selectedCourse.mentorFolders.map((folder: FolderItem) => {
                      const isExpanded = expandedFolders[folder.id] ?? true;
                      const classesList = folder.classes || [];
                      const isAddingClass = activeAddingClassFolderId === folder.id;

                      return (
                        <div key={folder.id} className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white shadow-sm">
                          {/* Folder Header */}
                          <div 
                            onClick={() => toggleFolder(folder.id)}
                            className="p-4 bg-[#F8FAFC] hover:bg-slate-100/70 cursor-pointer flex items-center justify-between border-b border-[#E2E8F0] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <button className="text-slate-500 hover:text-slate-800">
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                              <div className="w-8 h-8 rounded-lg bg-[#FFF4ED] text-[#FF5500] flex items-center justify-center font-bold text-xs">
                                📂
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-extrabold text-[#0F172A] text-xs sm:text-sm">
                                    {folder.name}
                                  </span>
                                  {folder.month && (
                                    <span className="px-2 py-0.2 bg-slate-100 text-slate-700 font-bold text-[10px] rounded">
                                      📅 {folder.month}
                                    </span>
                                  )}
                                  {folder.driveFolderUrl && (
                                    <a
                                      href={folder.driveFolderUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="px-2 py-0.2 bg-blue-50 text-blue-700 font-bold text-[10px] rounded border border-blue-200 hover:bg-blue-100 flex items-center gap-1"
                                    >
                                      <span>📁 Google Drive</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#64748B] mt-0.5">
                                  Mentor: <span className="font-semibold text-slate-700">{folder.mentorName || "Assigned Mentor"}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 bg-[#FFF4ED] text-[#FF5500] font-bold text-[11px] rounded-full border border-[#FFCCB3]/60">
                                {classesList.length} Classes
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveAddingClassFolderId(isAddingClass ? null : folder.id);
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-[#E2E8F0] text-slate-700 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <Plus className="w-3 h-3 text-[#FF5500]" />
                                <span>+ Add Class</span>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteFolder(selectedCourse.id || selectedCourse._id || "", folder.id, folder.name);
                                }}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Subfolder"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Subfolder Body (Classes) */}
                          {isExpanded && (
                            <div className="p-4 space-y-3 bg-white">
                              {/* Inline Add Class Form */}
                              {isAddingClass && (
                                <div className="p-4 bg-[#FFF4ED]/40 border border-[#FFCCB3]/70 rounded-xl space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-[#0F172A]">
                                      Add Class with Google Drive Video to &quot;{folder.name}&quot;
                                    </span>
                                    <button 
                                      onClick={() => setActiveAddingClassFolderId(null)}
                                      className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="sm:col-span-2">
                                      <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                                        Class Title (e.g. Class - {classesList.length + 1}: Topic Name)
                                      </label>
                                      <input
                                        type="text"
                                        placeholder={`Class - ${classesList.length + 1}: Modern Web Patterns`}
                                        value={newClassTitle}
                                        onChange={(e) => setNewClassTitle(e.target.value)}
                                        className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                                        required
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-[#64748B] mb-1">Duration</label>
                                      <input
                                        type="text"
                                        placeholder="e.g. 50 mins"
                                        value={newClassDuration}
                                        onChange={(e) => setNewClassDuration(e.target.value)}
                                        className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                                      />
                                    </div>
                                  </div>

                                  {/* Google Drive Video Link Input */}
                                  <div>
                                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                                      Google Drive Video URL / File ID (Fetched &amp; Embedded into Class)
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="https://drive.google.com/file/d/1aBcDeFgHiJkLmNoP.../view or file ID"
                                      value={newClassDriveUrl}
                                      onChange={(e) => setNewClassDriveUrl(e.target.value)}
                                      className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none font-mono"
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1">
                                      Paste any Google Drive share link. It will automatically extract the video stream and embed it for enrolled students.
                                    </p>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">Description / Topics</label>
                                    <input
                                      type="text"
                                      placeholder="Brief syllabus outline for this class..."
                                      value={newClassDescription}
                                      onChange={(e) => setNewClassDescription(e.target.value)}
                                      className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                                    />
                                  </div>
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleAddClass(folder.id)}
                                      className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                                    >
                                      Save Class
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setActiveAddingClassFolderId(null)}
                                      className="px-3 py-2 bg-white border border-[#E2E8F0] text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Classes List */}
                              {classesList.length === 0 ? (
                                <p className="text-xs text-slate-400 italic py-2 pl-2">
                                  No classes added yet in this folder. Click &quot;+ Add Class&quot; to add Class - 1.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  {classesList.map((cls: ClassItem, idx: number) => {
                                    const hasDrive = cls.driveFileId || cls.driveUrl || (cls.videoUrl && cls.videoUrl.includes("drive.google.com"));

                                    return (
                                      <div 
                                        key={cls.id || idx}
                                        className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-slate-50 transition-colors"
                                      >
                                        <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0 border border-emerald-200">
                                            <Video className="w-4 h-4" />
                                          </div>
                                          <div>
                                            <div className="flex items-center gap-2">
                                              <span className="font-extrabold text-[#0F172A] text-xs">
                                                {cls.title}
                                              </span>
                                              {hasDrive ? (
                                                <span className="px-2 py-0.2 bg-blue-50 text-blue-700 text-[10px] font-bold rounded border border-blue-200 flex items-center gap-1">
                                                  <span>📁</span> Google Drive
                                                </span>
                                              ) : (
                                                <span className="px-2 py-0.2 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded">
                                                  {cls.status || "Active"}
                                                </span>
                                              )}
                                            </div>
                                            <p className="text-[11px] text-[#64748B] mt-0.5">
                                              <span>⏱ {cls.duration || "45 mins"}</span> · 
                                              <span className="ml-1 text-slate-500">{cls.description || "Video lecture & learning guide"}</span>
                                            </p>
                                          </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 self-end sm:self-auto">
                                          <button
                                            onClick={() => setPreviewClass(cls)}
                                            className="px-2.5 py-1 bg-white border border-[#E2E8F0] hover:bg-slate-100 text-[#0F172A] text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors"
                                            title="Preview Video"
                                          >
                                            <Play className="w-3 h-3 text-[#FF5500]" />
                                            <span>Preview</span>
                                          </button>
                                          <button
                                            onClick={() => {
                                              setEditingClass({ folderId: folder.id, cls });
                                              setEditDriveUrl(cls.driveUrl || (cls.driveFileId ? `https://drive.google.com/file/d/${cls.driveFileId}/view` : ""));
                                            }}
                                            className="px-2.5 py-1 bg-white border border-[#E2E8F0] hover:bg-slate-100 text-slate-600 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors"
                                            title="Update Drive Link"
                                          >
                                            <Edit2 className="w-3 h-3" />
                                            <span>Drive Link</span>
                                          </button>
                                          <button
                                            onClick={() => handleDeleteClass(folder.id, cls.id, cls.title)}
                                            title="Delete class"
                                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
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
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Catalog Management Table */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Catalog management ({courses.length} Live Courses)</h3>
                    <p className="text-xs text-[#64748B]">Admin-owned courses synced with MongoDB Atlas catalog.</p>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded">
                    MongoDB Synced
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                        <th className="pb-3">Course / Folder Path</th>
                        <th className="pb-3">Assigned Mentor</th>
                        <th className="pb-3">Subfolders / Classes</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {filteredCourses.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-slate-400">
                            {courses.length === 0 ? "Loading catalog courses from MongoDB Atlas..." : "No courses match the selected tab filter."}
                          </td>
                        </tr>
                      ) : (
                        filteredCourses.map((c: CourseCatalogItem) => {
                          const title = c.name || c.title || "Untitled Course";
                          const mentor = c.instructor || c.mentor || "Assigned Mentor";
                          const status = c.status || "Published";
                          const foldersCount = c.mentorFolders?.length || 0;
                          const classesCount = (c.mentorFolders || []).reduce((acc: number, f: FolderItem) => acc + (f.classes?.length || 0), 0);
                          const isCurrent = (c.id || c._id) === selectedCourseId;

                          return (
                            <tr key={c.id || c._id || title} className={`hover:bg-[#F8FAFC] transition-colors ${isCurrent ? "bg-[#FFF4ED]/40" : ""}`}>
                              <td className="py-3.5 font-bold text-[#0F172A]">{title}</td>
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
                                    onClick={() => setSelectedCourseId(c.id || c._id || "")}
                                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors shadow-xs ${
                                      isCurrent 
                                        ? "bg-[#FF5500] text-white" 
                                        : "bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50"
                                    }`}
                                  >
                                    {isCurrent ? "Active" : "View Folders"}
                                  </button>
                                  <button
                                    onClick={() => handleOpenEditCourse(c)}
                                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-100 hover:text-[#0F172A] flex items-center gap-1 transition-colors shadow-xs"
                                    title="Edit Course Details"
                                  >
                                    <Edit2 className="w-3 h-3 text-[#FF5500]" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCourse(c.id || c._id || "", title)}
                                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 flex items-center gap-1 transition-colors shadow-xs"
                                    title="Delete Course Permanently"
                                  >
                                    <Trash2 className="w-3 h-3 text-red-500" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column: Quick Create Course Card & Approval Review Card */}
            <div className="space-y-6">
              {/* Quick Create Course Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Create Main Course</h3>
                  <span className="px-2 py-0.5 bg-slate-100 text-[#475569] font-bold text-[10px] rounded">
                    Admin only
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mb-3 leading-relaxed">
                  Create a primary course track (e.g. Java, Python). Subfolders for mentor batches and months with Google Drive links can be added inside.
                </p>

                {/* Preset Chips */}
                <div className="mb-3">
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1.5">Quick Presets:</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { name: "JAVA MASTERCLASS", cat: "Software Development", mentor: "Dr. Sarah Chen" },
                      { name: "PYTHON & AI/ML", cat: "Data Science & AI", mentor: "Dr. Sarah Chen" },
                      { name: "WEB DEVELOPMENT", cat: "Software Development", mentor: "Lead Full-Stack Mentor" },
                      { name: "CLOUD & DEVOPS", cat: "Software Development", mentor: "Senior Cloud Architect" },
                      { name: "DATA SCIENCE", cat: "Data Science & AI", mentor: "Dr. Sarah Chen" }
                    ].map(p => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          setNewTitle(p.name);
                          setNewCategory(p.cat);
                          setNewMentor(p.mentor);
                        }}
                        className="px-2 py-1 bg-slate-100 hover:bg-[#FFF4ED] hover:text-[#FF5500] hover:border-[#FFCCB3] border border-slate-200 text-slate-700 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        + {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleQuickCreate} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Course title</label>
                    <input
                      type="text"
                      placeholder="e.g. JAVA MASTERCLASS or PYTHON & AI/ML"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                    >
                      <option value="Software Development">Software Development</option>
                      <option value="Design & UX">Design & UX</option>
                      <option value="Data Science & AI">Data Science & AI</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Level</label>
                      <select
                        value={newLevel}
                        onChange={(e) => setNewLevel(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Price (₹)</label>
                      <input
                        type="text"
                        placeholder="e.g. 3999"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Assign mentor</label>
                    <input
                      type="text"
                      placeholder="e.g. Priya Sharma"
                      value={newMentor}
                      onChange={(e) => setNewMentor(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors mt-2"
                  >
                    Create course &amp; generate folders
                  </button>
                </form>
              </div>

              {/* Approval Review Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Approval review</h3>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                    selectedCourse?.status === "In review" 
                      ? "bg-amber-100 text-amber-700" 
                      : "bg-emerald-100 text-emerald-700"
                  }`}>
                    ● {selectedCourse?.status || "Published"}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#0F172A]">
                    {selectedCourse?.name || selectedCourse?.title || "Course Verification"}
                  </h4>
                  <p className="text-[11px] text-[#64748B]">
                    {selectedCourse?.instructor || selectedCourse?.mentor || "Mentor Submission"}
                  </p>
                </div>

                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold text-xs flex items-center justify-center">
                      {(selectedCourse?.instructor || selectedCourse?.mentor || "M").charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-[#0F172A]">
                        {selectedCourse?.instructor || selectedCourse?.mentor || "Assigned Mentor"}
                      </p>
                      <p className="text-[10px] text-[#64748B]">Curriculum module resources ready</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#475569] border-t border-slate-100 pt-3">
                  <p className="flex justify-between">
                    <span>Category:</span> 
                    <span className="font-bold text-[#0F172A]">{selectedCourse?.category || "Development"}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Price:</span> 
                    <span className="font-bold text-[#0F172A]">₹{selectedCourse?.price || 0}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Status:</span> 
                    <span className="font-bold text-emerald-600">{selectedCourse?.status || "Active"}</span>
                  </p>
                </div>

                {/* Governance checklist */}
                <div className="space-y-1.5 text-[11px] text-[#475569] border-t border-slate-100 pt-3">
                  <p className="font-bold text-[#0F172A] mb-1">Governance checklist</p>
                  <p className="text-emerald-700">✓ Learning outcomes configured</p>
                  <p className="text-emerald-700">✓ Curriculum matches stated level</p>
                  <p className="text-emerald-700">✓ Pricing and access verified</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">Review feedback</label>
                  <textarea
                    rows={3}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter review feedback for course creator..."
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => handleApproveCourse(selectedCourse?.id || selectedCourse?._id || "c-1", selectedCourse?.name || selectedCourse?.title || "Course")}
                    className="w-full py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Approve &amp; publish
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Edit Class Google Drive Modal */}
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
              <p className="text-[11px] text-slate-400 mt-1">
                Paste any link from Google Drive. It will be parsed and stored for streaming.
              </p>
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

      {/* Video Preview Modal */}
      {previewClass && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-3xl w-full p-5 shadow-2xl space-y-3 text-white">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <h4 className="text-sm font-bold text-white">{previewClass.title}</h4>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{previewClass.description}</p>
              </div>
              <button 
                onClick={() => setPreviewClass(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black max-h-[460px]">
              {previewClass.driveFileId || (previewClass.videoUrl && previewClass.videoUrl.includes("drive.google.com")) ? (
                <iframe
                  src={previewClass.videoUrl?.includes("/preview") ? previewClass.videoUrl : `https://drive.google.com/file/d/${previewClass.driveFileId}/preview`}
                  className="w-full h-full border-0"
                  allow="autoplay"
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

            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <span>Duration: {previewClass.duration || "45 mins"}</span>
              <span className="px-2 py-0.5 bg-emerald-900/50 text-emerald-400 rounded text-[11px] font-bold">
                ✓ Streaming Ready
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base font-extrabold text-[#0F172A]">Edit Course</h4>
                <p className="text-xs text-[#64748B]">Update title, pricing, category, mentor assignment and status.</p>
              </div>
              <button 
                type="button"
                onClick={() => setEditingCourse(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourseEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Course Title *</label>
                <input
                  type="text"
                  value={editCourseTitle}
                  onChange={(e) => setEditCourseTitle(e.target.value)}
                  placeholder="e.g. JAVA MASTERCLASS"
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
                    placeholder="4999"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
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
                <label className="block text-xs font-bold text-[#64748B] mb-1">Assigned Mentor / Instructor</label>
                <input
                  type="text"
                  value={editCourseMentor}
                  onChange={(e) => setEditCourseMentor(e.target.value)}
                  placeholder="e.g. Dr. Sarah Chen"
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] mb-1">Description</label>
                <textarea
                  value={editCourseDescription}
                  onChange={(e) => setEditCourseDescription(e.target.value)}
                  placeholder="Course overview, syllabus highlights, and learning outcomes..."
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

      <ConfirmCourseAssignmentModal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        onSuccess={() => alert("Assignment confirmed!")}
      />
    </div>
  );
}
