"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { createAdminCourse, getAdminMentorOnboarding } from "@/lib/api";
import { 
  ArrowLeft, 
  Image as ImageIcon, 
  BookOpen, 
  Folder, 
  CheckCircle2, 
  Video, 
  User, 
  DollarSign, 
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

export default function AdminCourseCreatePage() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Simple Course Form Fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Software Development");
  const [level, setLevel] = useState("Intermediate");
  const [price, setPrice] = useState("4999");
  const [mentor, setMentor] = useState("Dr. Sarah Chen");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState(COVER_PRESETS[0].image);

  // Mentors list fetched from Mentor Access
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
            setMentor(unique[0]);
          }
        }
      })
      .catch((err) => {
        console.warn("Could not load mentor profiles:", err);
      });
  }, []);

  // Optional Initial Subfolder / Month Batch
  const [createInitialBatch, setCreateInitialBatch] = useState(true);
  const [batchName, setBatchName] = useState("November 2026 Batch");
  const [batchMonth, setBatchMonth] = useState("November 2026");
  const [batchDriveLink, setBatchDriveLink] = useState("");

  const applyPreset = (preset: typeof COVER_PRESETS[0]) => {
    setTitle(preset.title);
    setCategory(preset.cat);
    setMentor(preset.mentor);
    setPrice(preset.price);
    setThumbnail(preset.image);
    setDescription(preset.desc);
    setBatchName(`${preset.title.split(" ")[0]} - November 2026 Batch`);
  };

  const handleCreateCourse = async (publishStatus = "Published") => {
    if (!title.trim()) {
      alert("Please enter a course title.");
      return;
    }

    setLoading(true);
    try {
      const initialFolders = [];
      if (createInitialBatch && batchName.trim()) {
        initialFolders.push({
          id: `f-${Date.now()}`,
          name: batchName.trim(),
          mentorName: mentor.trim() || "Assigned Mentor",
          month: batchMonth.trim() || "November 2026",
          driveFolderUrl: batchDriveLink.trim() || undefined,
          classes: [],
          createdAt: Date.now()
        });
      }

      await createAdminCourse({
        name: title.trim(),
        title: title.trim(),
        category,
        level,
        price: parseFloat(price) || 0,
        instructor: mentor.trim() || "Enterprise Faculty",
        assignedMentorName: mentor.trim() || "Enterprise Faculty",
        description: description.trim() || "Comprehensive industry-ready course curriculum.",
        thumbnail: thumbnail.trim(),
        status: publishStatus,
        mentorFolders: initialFolders
      });

      alert(`Course "${title}" created successfully!`);
      router.push("/admin/courses");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Create New Course"
          subtitle="Add a main course track with cover image, pricing, and description. Subfolders for monthly mentor batches and Google Drive classes can be added inside."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <Link
              href="/admin/courses"
              className="px-4 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Courses</span>
            </Link>
          }
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] w-full mx-auto min-w-0">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Link href="/admin/courses" className="hover:text-[#FF5500] transition-colors">Courses</Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Create Course</span>
          </div>

          {/* Quick Presets Bar */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
              <BookOpen className="w-4 h-4 text-[#FF5500]" />
              <span>Course Presets (Autofill details &amp; image):</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {COVER_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                    title === p.title
                      ? "bg-[#FF5500] text-white border-[#FF5500] shadow-sm"
                      : "bg-[#F8FAFC] text-slate-700 hover:bg-[#FFF4ED] hover:text-[#FF5500] hover:border-[#FFCCB3] border-[#E2E8F0]"
                  }`}
                >
                  <span>+</span>
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left 2 Cols: Simple Creation Form */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Card 1: Course Identity */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BookOpen className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Course Information</h3>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1.5">Course Title *</label>
                    <input
                      type="text"
                      placeholder="e.g. JAVA MASTERCLASS or PYTHON & AI/ML"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1.5">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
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
                      <label className="block text-[#64748B] font-bold mb-1.5">Level</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="All Levels">All Levels</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1.5">Course Price (₹) *</label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                        <input
                          type="number"
                          placeholder="4999"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className="w-full pl-8 pr-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1.5">Assigned Mentor / Instructor *</label>
                      <select
                        value={mentor}
                        onChange={(e) => setMentor(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                        required
                      >
                        <option value="">Select Mentor from Mentor Access</option>
                        {mentorOptions.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1.5">Course Description *</label>
                    <textarea
                      rows={3}
                      placeholder="Brief overview of curriculum highlights, topics covered, and practical learning outcomes..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white transition-all resize-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Course Cover Image */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <ImageIcon className="w-4 h-4 text-[#FF5500]" />
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Course Image &amp; Card Cover</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1.5">Cover Image URL</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={thumbnail}
                      onChange={(e) => setThumbnail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-mono outline-none focus:border-[#FF5500] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-2">Or Choose from Curated Tech Cover Art:</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {COVER_PRESETS.map((item) => (
                        <div
                          key={item.name}
                          onClick={() => setThumbnail(item.image)}
                          className={`relative rounded-xl overflow-hidden border-2 cursor-pointer group transition-all ${
                            thumbnail === item.image ? "border-[#FF5500] shadow-md scale-[1.02]" : "border-transparent opacity-80 hover:opacity-100"
                          }`}
                        >
                          <img src={item.image} alt={item.name} className="w-full h-16 object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-1">
                            <span className="text-[11px] font-extrabold text-white text-center drop-shadow-sm">
                              {item.name}
                            </span>
                          </div>
                          {thumbnail === item.image && (
                            <div className="absolute top-1 right-1 bg-[#FF5500] text-white rounded-full p-0.5 shadow-sm">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Initial Mentor Subfolder (Month Batch) */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Folder className="w-4 h-4 text-[#FF5500]" />
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Initial Month Batch / Mentor Subfolder</h3>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={createInitialBatch}
                      onChange={(e) => setCreateInitialBatch(e.target.checked)}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                    <span>Create initial subfolder</span>
                  </label>
                </div>

                {createInitialBatch ? (
                  <div className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1.5">Subfolder / Batch Name</label>
                        <input
                          type="text"
                          placeholder="e.g. November 2026 Batch - Dr. Sarah Chen"
                          value={batchName}
                          onChange={(e) => setBatchName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1.5">Batch Month / Cohort</label>
                        <input
                          type="text"
                          placeholder="e.g. November 2026"
                          value={batchMonth}
                          onChange={(e) => setBatchMonth(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF5500] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[#64748B] font-bold mb-1.5">
                        Google Drive Link (Folder or Lecture Video Link)
                      </label>
                      <input
                        type="text"
                        placeholder="https://drive.google.com/drive/folders/... or file ID"
                        value={batchDriveLink}
                        onChange={(e) => setBatchDriveLink(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] font-mono outline-none focus:border-[#FF5500] focus:bg-white"
                      />
                      <p className="text-[11px] text-slate-400 mt-1">
                        Videos from this Google Drive link will be automatically fetched and displayed inside this subfolder.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    You can create mentor subfolders anytime later from the main Courses page.
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleCreateCourse("Published")}
                  className="px-6 py-3 bg-[#FF5500] hover:bg-[#E64D00] disabled:bg-slate-300 text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{loading ? "Creating Course..." : "Create &amp; Publish Course"}</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleCreateCourse("Draft")}
                  className="px-5 py-3 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Save as Draft
                </button>
                <Link
                  href="/admin/courses"
                  className="px-4 py-3 text-slate-500 hover:text-slate-800 text-xs font-bold transition-colors ml-auto"
                >
                  Cancel
                </Link>
              </div>
            </div>

            {/* Right Column: Live Course Card Preview */}
            <div className="space-y-4 lg:sticky lg:top-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">
                  Live Course Card Preview
                </span>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded">
                  Student Catalog Preview
                </span>
              </div>

              {/* The Live Rendered Card */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-md transition-all hover:shadow-lg">
                <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                  <img
                    src={thumbnail || COVER_PRESETS[0].image}
                    alt={title || "Course Cover"}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Badges on Cover */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-1 bg-white/90 backdrop-blur-xs text-slate-800 text-[10px] font-extrabold rounded-lg shadow-xs">
                      {category}
                    </span>
                    <span className="px-2 py-1 bg-[#FF5500] text-white text-[10px] font-bold rounded-lg shadow-xs">
                      {level}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-slate-300 font-semibold">Course Fee</p>
                      <p className="text-xl font-extrabold text-white">₹{price || 0}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/90 text-white text-[10px] font-extrabold rounded-lg shadow-xs">
                      Published
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h4 className="text-sm font-extrabold text-[#0F172A] line-clamp-1">
                    {title || "Course Title"}
                  </h4>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {description || "Course description will display here to prospective students and mentors."}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold text-[10px] flex items-center justify-center">
                        {(mentor || "M").charAt(0)}
                      </div>
                      <span className="font-semibold text-slate-700">{mentor || "Assigned Mentor"}</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">0 Enrolled</span>
                  </div>

                  {/* Folder Structure Preview */}
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-1.5 text-[11px]">
                    <p className="font-extrabold text-[#0F172A] flex items-center gap-1">
                      <Folder className="w-3.5 h-3.5 text-[#FF5500]" />
                      <span>{createInitialBatch ? "1 Mentor Subfolder" : "0 Subfolders"}</span>
                    </p>
                    {createInitialBatch && (
                      <p className="text-slate-500 pl-4 border-l-2 border-[#FFCCB3] truncate">
                        📁 {batchName} ({batchMonth})
                      </p>
                    )}
                  </div>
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
