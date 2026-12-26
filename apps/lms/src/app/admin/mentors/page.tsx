"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import MentorIdCardModal from "@/components/id-cards/MentorIdCardModal";
import { 
  getAdminMentorOnboarding, 
  approveAdminMentorKyc, 
  rejectAdminMentorKyc,
  revokeAdminMentorAccess,
  grantAdminMentorAccess,
  adminChangeMentorPassword,
  deleteAdminMentor,
  saveAdminMentorAttendance,
} from "@/lib/api";
import { 
  UserCheck, 
  Search, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Mail, 
  Plus, 
  X, 
  RefreshCw, 
  ShieldCheck, 
  ShieldAlert,
  Building, 
  CreditCard, 
  Lock, 
  Copy, 
  Check, 
  ExternalLink,
  Award,
  AlertCircle,
  Trash2,
  Calendar,
  Eye,
  EyeOff,
  Key
} from "lucide-react";


interface MentorRecord {
  id: string;
  userId?: string;
  _id?: string;
  displayName?: string;
  name?: string;
  contactEmail?: string;
  email?: string;
  professionalTitle?: string;
  title?: string;
  expertise?: string;
  bio?: string;
  phone?: string;
  idType?: string;
  idNumber?: string;
  idNumberMasked?: string;
  kycStatus?: string;
  kycReviewNotes?: string;
  bankName?: string;
  accountNumberMasked?: string;
  ifscRouting?: string;
  bankVerified?: boolean;
  meetingDurationMinutes?: number;
  timeZone?: string;
  createdAt?: number;
  profileCompletion?: number;
  idCardIssued?: boolean;
  mentorIdNumber?: string;
  missingSections?: string[];
  checklist?: {
    emailGranted: boolean;
    personalInfo: boolean;
    professionalExpertise: boolean;
    kycIdentity: boolean;
    bankingDetails: boolean;
  };
  rating?: number;
  ratingsCount?: number;
}

function AdminMentorsContent() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [mentors, setMentors] = useState<MentorRecord[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Selected Mentor Modal
  const [selectedMentor, setSelectedMentor] = useState<MentorRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // ID Card Modal
  const [idCardModalMentor, setIdCardModalMentor] = useState<MentorRecord | null>(null);

  // Give Access Modal State
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [mentorEmail, setMentorEmail] = useState("");
  const [mentorName, setMentorName] = useState("");
  const [mentorTitle, setMentorTitle] = useState("");
  const [mentorPassword, setMentorPassword] = useState("");
  const [showMentorPassword, setShowMentorPassword] = useState(false);
  const [grantedCredentials, setGrantedCredentials] = useState<{
    email: string;
    password: string;
    loginUrl: string;
  } | null>(null);
  const [copiedCredentials, setCopiedCredentials] = useState(false);
  const [accessLoading, setAccessLoading] = useState(false);
  const [generatedAccessUrl, setGeneratedAccessUrl] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Change Mentor Password Modal State
  const [changePasswordMentor, setChangePasswordMentor] = useState<MentorRecord | null>(null);
  const [newMentorPasswordInput, setNewMentorPasswordInput] = useState("");
  const [showNewMentorPassword, setShowNewMentorPassword] = useState(false);
  const [changingPasswordLoading, setChangingPasswordLoading] = useState(false);
  const [changedPasswordCredentials, setChangedPasswordCredentials] = useState<{ email: string; password: string } | null>(null);
  const [copiedChangedPassword, setCopiedChangedPassword] = useState(false);

  // In-app Delete Confirmation Modal State
  const [mentorToDelete, setMentorToDelete] = useState<MentorRecord | null>(null);
  const [deletingMentorLoading, setDeletingMentorLoading] = useState(false);

  // Revoke Access Modal State
  const [revokeModalOpen, setRevokeModalOpen] = useState(false);
  const [revokeReason, setRevokeReason] = useState("");

  // Mark Mentor Attendance Modal State
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [attendanceMentor, setAttendanceMentor] = useState<MentorRecord | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [attendanceSession, setAttendanceSession] = useState("Live Classroom Mentoring");
  const [attendanceStatus, setAttendanceStatus] = useState("PRESENT");
  const [attendanceNotes, setAttendanceNotes] = useState("");
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Helper to generate a strong random password on demand
  const generateRandomPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
    let pass = "GNX-";
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  };

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSaveMentorAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendanceMentor) return;
    try {
      setAttendanceLoading(true);
      await saveAdminMentorAttendance({
        mentorId: attendanceMentor.id || attendanceMentor.userId || "",
        mentorName: attendanceMentor.displayName || attendanceMentor.name || "Mentor",
        mentorEmail: attendanceMentor.contactEmail || attendanceMentor.email || "",
        date: attendanceDate,
        sessionTitle: attendanceSession,
        status: attendanceStatus,
        notes: attendanceNotes,
      });
      showToast(`Attendance marked for mentor "${attendanceMentor.displayName || attendanceMentor.name}"!`);
      setAttendanceModalOpen(false);
      setAttendanceNotes("");
    } catch (err) {
      console.error("Failed to mark mentor attendance:", err);
      alert("Failed to mark mentor attendance. Please try again.");
    } finally {
      setAttendanceLoading(false);
    }
  };


  const loadData = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);

      const data = await getAdminMentorOnboarding();
      if (Array.isArray(data)) {
        setMentors(data);
      } else {
        setMentors([]);
      }
    } catch (err) {
      console.error("Error loading mentors:", err);
      setMentors([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const name = (m.displayName || m.name || "").toLowerCase();
      const email = (m.contactEmail || m.email || "").toLowerCase();
      const expertise = (m.expertise || "").toLowerCase();
      const idNum = (m.mentorIdNumber || "").toLowerCase();
      const matchesSearch = !q || name.includes(q) || email.includes(q) || expertise.includes(q) || idNum.includes(q);

      const status = (m.kycStatus || "PENDING").toUpperCase();
      const isRevokedMatch = statusFilter === "REVOKED" && (status === "REVOKED" || status === "REJECTED");
      const matchesStatus = statusFilter === "ALL" || status === statusFilter.toUpperCase() || isRevokedMatch;

      return matchesSearch && matchesStatus;
    });
  }, [mentors, searchQuery, statusFilter]);

  const handleApprove = async (mentor: MentorRecord) => {
    const mentorId = mentor.userId || mentor.id || mentor._id || mentor.contactEmail || mentor.email || "";
    if (!mentorId) return;

    try {
      setActionLoading(true);
      await approveAdminMentorKyc(mentorId);
      showToast(`Mentor "${mentor.displayName || mentor.name}" approved & access activated!`);
      setSelectedMentor(null);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to approve mentor. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    const mentorId = selectedMentor.userId || selectedMentor.id || selectedMentor._id || selectedMentor.contactEmail || selectedMentor.email || "";
    if (!mentorId) return;

    try {
      setActionLoading(true);
      await revokeAdminMentorAccess(mentorId, revokeReason || "Mentor access revoked by administrator");
      showToast(`Mentor "${selectedMentor.displayName || selectedMentor.name}" access revoked. Login is now blocked.`);
      setRevokeModalOpen(false);
      setSelectedMentor(null);
      setRevokeReason("");
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to revoke mentor access. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteMentor = (mentor: MentorRecord) => {
    setMentorToDelete(mentor);
  };

  const confirmDeleteMentor = async () => {
    if (!mentorToDelete) return;
    const mentor = mentorToDelete;
    const mentorId = mentor.userId || mentor.id || mentor._id || mentor.contactEmail || mentor.email || "";
    const mentorEmail = mentor.contactEmail || mentor.email || "";
    if (!mentorId) return;

    try {
      setDeletingMentorLoading(true);
      setActionLoading(true);

      // Optimistic instant UI update
      setMentors((prev) =>
        prev.filter((m) => {
          const mId = m.userId || m.id || m._id;
          const mEmail = (m.contactEmail || m.email || "").toLowerCase();
          const targetEmail = mentorEmail.toLowerCase();
          return mId !== mentorId && (!targetEmail || mEmail !== targetEmail);
        })
      );

      if (selectedMentor && (selectedMentor.id === mentorId || selectedMentor.userId === mentorId || selectedMentor.contactEmail === mentorEmail)) {
        setSelectedMentor(null);
      }

      await deleteAdminMentor(mentorId, mentorEmail);
      showToast(`Mentor "${mentor.displayName || mentor.name}" removed successfully from database.`);
      setMentorToDelete(null);
      await loadData();
    } catch (err: unknown) {
      console.error("Failed to delete mentor profile:", err);
      alert(err instanceof Error ? err.message : "Failed to delete mentor profile.");
      await loadData();
    } finally {
      setDeletingMentorLoading(false);
      setActionLoading(false);
    }
  };

  const handleGrantAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorEmail.trim()) return;

    if (!mentorPassword.trim() || mentorPassword.trim().length < 4) {
      alert("Please enter a valid password (minimum 4 characters) for this mentor.");
      return;
    }

    try {
      setAccessLoading(true);
      const res = await grantAdminMentorAccess(
        mentorEmail.trim(),
        mentorName.trim() || undefined,
        mentorTitle.trim() || undefined,
        mentorPassword.trim()
      );

      const creds = res?.credentials || {
        email: mentorEmail.trim(),
        password: mentorPassword.trim(),
        loginUrl: `${window.location.origin}/login`,
      };
      setGrantedCredentials(creds);

      const accessUrl = res?.accessUrl || `${window.location.origin}/mentor/profile?email=${encodeURIComponent(mentorEmail.trim())}`;
      setGeneratedAccessUrl(accessUrl);
      showToast(`Access granted & credentials created for ${mentorEmail.trim()}`);
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to grant access. Please try again.");
    } finally {
      setAccessLoading(false);
    }
  };

  const handleAdminChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changePasswordMentor) return;
    const email = changePasswordMentor.contactEmail || changePasswordMentor.email;
    if (!email) return;

    if (!newMentorPasswordInput.trim() || newMentorPasswordInput.trim().length < 4) {
      alert("Please enter a new password (minimum 4 characters).");
      return;
    }

    try {
      setChangingPasswordLoading(true);
      await adminChangeMentorPassword(email, newMentorPasswordInput.trim());
      setChangedPasswordCredentials({
        email,
        password: newMentorPasswordInput.trim(),
      });
      showToast(`Password successfully updated for ${email}`);
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to update mentor password. Please try again.");
    } finally {
      setChangingPasswordLoading(false);
    }
  };

  // Metrics
  const totalMentorsCount = mentors.length;
  const pendingCount = mentors.filter((m) => (m.kycStatus || "PENDING").toUpperCase() === "PENDING" || (m.kycStatus || "").toUpperCase().includes("REVIEW")).length;
  const approvedCount = mentors.filter((m) => (m.kycStatus || "").toUpperCase() === "APPROVED" || (m.kycStatus || "").toUpperCase() === "VERIFIED").length;
  const fullProfileCount = mentors.filter((m) => (m.profileCompletion || 0) >= 100).length;
  const incompleteMentors = mentors.filter((m) => (m.profileCompletion || 0) < 100);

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
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Mentor Access & KYC Verification"
          subtitle="Provide mentor email access, track 100% profile completion, and review verified credentials."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setAttendanceMentor(mentors[0] || null);
                  setAttendanceModalOpen(true);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm hover:shadow active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Mark Mentor Attendance</span>
              </button>
              <button
                onClick={() => {
                  setMentorEmail("");
                  setMentorName("");
                  setMentorTitle("");
                  setMentorPassword("");
                  setShowMentorPassword(false);
                  setGrantedCredentials(null);
                  setGeneratedAccessUrl("");
                  setCopiedLink(false);
                  setCopiedCredentials(false);
                  setAccessModalOpen(true);
                }}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm hover:shadow active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Give Mentor Access</span>
              </button>
            </div>
          }

        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto overflow-x-hidden min-w-0">
          {/* Top 4 Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Total Mentors</p>
                <span className="p-2 bg-orange-50 text-[#FF5500] rounded-xl"><UserCheck className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">{totalMentorsCount}</p>
              <p className="text-[11px] text-slate-500 font-semibold mt-1">Access-granted mentors</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">100% Profiles Completed</p>
                <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><Award className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">{fullProfileCount}</p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">Eligible for official ID card</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Approved Mentors</p>
                <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><ShieldCheck className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 mt-2">{approvedCount}</p>
              <p className="text-[11px] text-blue-600 font-semibold mt-1">Teaching & hosting courses</p>
            </div>

            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#64748B]">Pending Review</p>
                <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Clock className="w-4 h-4" /></span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2">{pendingCount}</p>
              <p className="text-[11px] text-amber-600 font-semibold mt-1">Awaiting KYC completion</p>
            </div>
          </div>

          {/* Search & Status Filter Bar */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search mentor by name, email, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#475569] outline-none"
              >
                <option value="ALL">All KYC Statuses</option>
                <option value="PENDING">Pending Review</option>
                <option value="APPROVED">Approved / Verified</option>
                <option value="REVOKED">Revoked</option>
              </select>

              <button
                onClick={() => loadData(true)}
                disabled={refreshing || loading}
                className="px-3 py-2 bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#FF5500] ${refreshing || loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Mentors Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[#F1F5F9] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">Educator Access Directory</h3>
                <p className="text-xs text-[#64748B]">
                  Mentors receive email access, manually complete their profile to 100%, and unlock their official ID Card.
                </p>
              </div>
              <span className="text-xs text-slate-500 font-semibold">
                Showing {filteredMentors.length} of {mentors.length}
              </span>
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <RefreshCw className="w-6 h-6 text-[#FF5500] animate-spin mx-auto mb-2" />
                <p className="text-xs text-[#64748B] font-semibold">Loading mentor directory from MongoDB Atlas...</p>
              </div>
            ) : filteredMentors.length === 0 ? (
              <div className="p-16 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[#0F172A]">No Mentor Records Found</h4>
                <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                  {searchQuery || statusFilter !== "ALL"
                    ? "No mentors match your active search or filter criteria."
                    : "No mentors found. Click '+ Give Mentor Access' to add a mentor by email."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto w-full text-xs">
                <table className="w-full text-left min-w-[760px]">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider bg-[#F8FAFC]">
                      <th className="py-3 px-5 w-[30%]">Mentor Details</th>
                      <th className="py-3 px-4 w-[24%]">Profile Completion</th>
                      <th className="py-3 px-4 w-[16%]">Official ID Card</th>
                      <th className="py-3 px-4 w-[12%]">Status</th>
                      <th className="py-3 px-5 w-[18%] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F8FAFC]">
                    {filteredMentors.map((m) => {
                      const name = m.displayName || m.name || "Mentor";
                      const email = m.contactEmail || m.email || "No email";
                      const title = m.professionalTitle || m.title || "Curriculum Mentor";
                      const status = (m.kycStatus || "PENDING").toUpperCase();
                      const completion = typeof m.profileCompletion === "number" ? m.profileCompletion : 10;
                      const isComplete = completion >= 100;
                      const idNum = m.mentorIdNumber || "GNX-MN-001";

                      return (
                        <tr key={m.id || m._id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-orange-100 text-[#FF5500] font-bold flex items-center justify-center text-xs shrink-0 border border-orange-200">
                                {name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-bold text-[#0F172A]">{name}</p>
                                  <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-mono font-semibold">
                                    {idNum}
                                  </span>
                                  {typeof m.rating === "number" && m.rating > 0 ? (
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded text-[10px] font-bold border border-amber-200">
                                      ★ {m.rating.toFixed(1)} {m.ratingsCount ? `(${m.ratingsCount})` : ""}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 font-medium">★ 0.0</span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#64748B]">{email}</p>
                                <p className="text-[10px] text-slate-400 mt-0.5">{title}</p>
                              </div>
                            </div>
                          </td>

                          {/* Profile Completion Bar */}
                          <td className="py-3.5 px-4 min-w-[170px]">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className={`font-bold ${isComplete ? "text-emerald-700" : "text-amber-700"}`}>
                                  {completion}% Complete
                                </span>
                                {isComplete ? (
                                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[9px] font-black uppercase tracking-wider">
                                    100% DONE
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400 font-semibold">
                                    In Progress
                                  </span>
                                )}
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    isComplete
                                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600"
                                      : "bg-gradient-to-r from-amber-400 to-[#FF5500]"
                                  }`}
                                  style={{ width: `${completion}%` }}
                                />
                              </div>
                              <p className="text-[10px] text-slate-500 truncate">
                                {isComplete ? "Ready for Teaching" : `${100 - completion}% pending manual entry`}
                              </p>
                            </div>
                          </td>

                          {/* Official ID Card Column */}
                          <td className="py-3.5 px-4">
                            {isComplete ? (
                              <button
                                onClick={() => setIdCardModalMentor(m)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
                              >
                                <span>🪪</span>
                                <span>View ID Card</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  alert(`ID Card is locked! Mentor has only completed ${completion}% of their profile. Official ID Card is issued exclusively when profile reaches 100% completion.`);
                                }}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 font-semibold text-[11px] rounded-xl border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                                title="Requires 100% profile completion"
                              >
                                <Lock className="w-3 h-3 text-amber-600" />
                                <span>Locked ({completion}%)</span>
                              </button>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1 ${
                              status === "APPROVED" || status === "VERIFIED"
                                ? "bg-emerald-100 text-emerald-800"
                                : status === "REVOKED" || status === "REJECTED"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}>
                              {status === "APPROVED" || status === "VERIFIED" ? (
                                <CheckCircle className="w-3 h-3" />
                              ) : status === "REVOKED" || status === "REJECTED" ? (
                                <XCircle className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              {status === "REJECTED" ? "REVOKED" : status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  setAttendanceMentor(m);
                                  setAttendanceModalOpen(true);
                                }}
                                title="Mark attendance for this mentor"
                                className="px-2.5 py-1 bg-orange-50 hover:bg-[#FF5500] text-[#FF5500] hover:text-white font-bold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Attendance</span>
                              </button>
                              {status !== "APPROVED" && status !== "VERIFIED" && (
                                <button
                                  onClick={() => handleApprove(m)}
                                  disabled={actionLoading}
                                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {status !== "REVOKED" && status !== "REJECTED" ? (
                                <button
                                  onClick={() => {
                                    setSelectedMentor(m);
                                    setRevokeModalOpen(true);
                                  }}
                                  disabled={actionLoading}
                                  title="Revoke mentor access and block login"
                                  className="px-3 py-1 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                                >
                                  Revoke
                                </button>
                              ) : (
                                <span className="px-2 py-0.5 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                                  Revoked
                                </span>
                              )}
                              <button
                                onClick={() => {
                                  setChangePasswordMentor(m);
                                  setNewMentorPasswordInput("");
                                  setChangedPasswordCredentials(null);
                                  setCopiedChangedPassword(false);
                                }}
                                title="Change mentor login password"
                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1 border border-amber-200"
                              >
                                <Key className="w-3 h-3 text-amber-600" />
                                <span>Password</span>
                              </button>
                              <button
                                onClick={() => setSelectedMentor(m)}
                                className="px-2.5 py-1 text-slate-600 hover:text-[#0F172A] font-bold text-xs rounded-lg transition-colors cursor-pointer"
                              >
                                Details &rarr;
                              </button>
                              <button
                                onClick={() => handleDeleteMentor(m)}
                                disabled={actionLoading}
                                title="Remove mentor from directory"
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
        </main>
        </div>
      </div>

      {/* Give Mentor Access Modal */}
      {accessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-slate-100 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF5500] flex items-center justify-center font-bold">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Grant Mentor Access</h3>
                  <p className="text-[11px] text-[#64748B]">Provide access via email ID. Mentor manually completes profile to 100%.</p>
                </div>
              </div>
              <button 
                onClick={() => setAccessModalOpen(false)} 
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGrantAccessSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mentor Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. mentor@example.com"
                  value={mentorEmail}
                  onChange={(e) => setMentorEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#FF5500] focus:bg-white rounded-xl text-xs outline-none transition-colors"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  The mentor uses this email to log in and access their profile completion workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mentor Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Ramesh Kumar"
                    value={mentorName}
                    onChange={(e) => setMentorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#FF5500] focus:bg-white rounded-xl text-xs outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Faculty Title (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior AI Mentor"
                    value={mentorTitle}
                    onChange={(e) => setMentorTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#FF5500] focus:bg-white rounded-xl text-xs outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Mentor Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Mentor Sign-In Password <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setMentorPassword(generateRandomPassword())}
                    className="text-[10px] text-[#FF5500] hover:text-[#E64D00] font-bold underline cursor-pointer"
                  >
                    Generate Random
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showMentorPassword ? "text" : "password"}
                    required
                    placeholder="Enter custom mentor sign-in password (min 4 chars)"
                    value={mentorPassword}
                    onChange={(e) => setMentorPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#FF5500] focus:bg-white rounded-xl text-xs outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMentorPassword(!showMentorPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                    title={showMentorPassword ? "Hide password" : "Show password"}
                  >
                    {showMentorPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Enter any custom password you want for this mentor.
                </p>
              </div>

              {/* Generated Credentials Card */}
              {grantedCredentials && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>Mentor Credentials Generated</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const text = `Geonixa Mentor Login Credentials:\nEmail: ${grantedCredentials.email}\nPassword: ${grantedCredentials.password}\nSign-in URL: ${grantedCredentials.loginUrl}`;
                        navigator.clipboard.writeText(text);
                        setCopiedCredentials(true);
                        setTimeout(() => setCopiedCredentials(false), 2500);
                        showToast("Mentor credentials copied to clipboard!");
                      }}
                      className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      {copiedCredentials ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCredentials ? "Copied" : "Copy Credentials"}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email (Login ID)</p>
                      <p className="font-mono text-emerald-900 font-bold select-all mt-0.5 break-all">{grantedCredentials.email}</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-emerald-200">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</p>
                      <p className="font-mono text-emerald-900 font-bold select-all mt-0.5 break-all">{grantedCredentials.password}</p>
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-emerald-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sign-In Destination</p>
                      <p className="font-mono text-xs text-slate-700 truncate">{grantedCredentials.loginUrl}</p>
                    </div>
                    <a
                      href="/login"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 px-2.5 py-1 text-[11px] font-bold text-[#FF5500] hover:underline flex items-center gap-1"
                    >
                      <span>Open Login</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {generatedAccessUrl && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Access Link Ready for Mentor
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedAccessUrl);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2500);
                        showToast("Access link copied to clipboard!");
                      }}
                      className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                    >
                      {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink ? "Copied" : "Copy Link"}</span>
                    </button>
                  </div>
                  <p className="text-[10px] font-mono text-emerald-800 break-all select-all p-2.5 bg-white rounded-xl border border-emerald-200">
                    {generatedAccessUrl}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAccessModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={accessLoading}
                  className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                >
                  {accessLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Granting Access...</span>
                    </>
                  ) : (
                    <span>Grant Mentor Access</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Mentor Details Drawer/Modal */}
      {selectedMentor && !revokeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Credential & Profile Dossier</h3>
                <p className="text-xs text-[#64748B]">Complete onboarding record stored in MongoDB.</p>
              </div>
              <button onClick={() => setSelectedMentor(null)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Overview */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[#FF5500] font-black text-sm flex items-center justify-center border border-orange-200">
                {(selectedMentor.displayName || selectedMentor.name || "M")
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-extrabold text-[#0F172A] text-sm truncate">
                  {selectedMentor.displayName || selectedMentor.name}
                </h4>
                <p className="text-xs text-[#64748B]">{selectedMentor.contactEmail || selectedMentor.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-mono font-bold">
                    {selectedMentor.mentorIdNumber || "GNX-MN-001"}
                  </span>
                  <span className="text-[10px] font-bold text-[#FF5500]">
                    {selectedMentor.professionalTitle || "Curriculum Mentor"}
                  </span>
                  {typeof selectedMentor.rating === "number" && selectedMentor.rating > 0 ? (
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded text-[10px] font-bold">
                      ★ {selectedMentor.rating.toFixed(1)} ({selectedMentor.ratingsCount || 0} reviews)
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Completion Progress breakdown */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">Profile Completion Tracker</span>
                <span className={`text-xs font-extrabold ${(selectedMentor.profileCompletion || 10) >= 100 ? "text-emerald-600" : "text-amber-600"}`}>
                  {selectedMentor.profileCompletion || 10}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${(selectedMentor.profileCompletion || 10) >= 100 ? "bg-emerald-500" : "bg-[#FF5500]"}`}
                  style={{ width: `${selectedMentor.profileCompletion || 10}%` }}
                />
              </div>

              {/* Status explanation */}
              {(selectedMentor.profileCompletion || 10) >= 100 && (
                <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center justify-between">
                  <span>✓ 100% Complete · Official ID Card Unlocked</span>
                  <button
                    onClick={() => {
                      setIdCardModalMentor(selectedMentor);
                      setSelectedMentor(null);
                    }}
                    className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-bold"
                  >
                    View ID Card
                  </button>
                </div>
              )}
            </div>

            {/* Banking Details */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
              <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#FF5500]" />
                Banking & Payout Credentials
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Bank Name</span>
                  <span className="font-semibold text-slate-800">{selectedMentor.bankName || "Not provided yet"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Account Number</span>
                  <span className="font-semibold text-slate-800 font-mono">{selectedMentor.accountNumberMasked || "•••• •••• ••••"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">IFSC / Routing</span>
                  <span className="font-semibold text-slate-800 font-mono">{selectedMentor.ifscRouting || "Pending"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Government ID</span>
                  <span className="font-semibold text-slate-800">{selectedMentor.idType || "Pending Entry"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleDeleteMentor(selectedMentor)}
                disabled={actionLoading}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Mentor</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setChangePasswordMentor(selectedMentor);
                    setNewMentorPasswordInput("");
                    setChangedPasswordCredentials(null);
                    setCopiedChangedPassword(false);
                  }}
                  className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-amber-600" />
                  <span>Change Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMentor(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close
                </button>
                {(selectedMentor.kycStatus || "").toUpperCase() !== "REVOKED" &&
                  (selectedMentor.kycStatus || "").toUpperCase() !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => setRevokeModalOpen(true)}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Revoke Access
                    </button>
                  )}
                {(selectedMentor.kycStatus || "").toUpperCase() !== "APPROVED" && (
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedMentor)}
                    disabled={actionLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Approve Application
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Modal */}
      {revokeModalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-100 font-['Outfit',sans-serif]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Revoke Mentor Access</h3>
                <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                  Revoking access will immediately disable this educator&apos;s credentials and block them from logging into the platform.
                </p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-0.5">
              <p className="font-bold text-[#0F172A]">{selectedMentor.displayName || selectedMentor.name}</p>
              <p className="text-[11px] text-slate-500 font-mono">{selectedMentor.contactEmail || selectedMentor.email}</p>
              <p className="text-[10px] text-amber-700 font-semibold mt-1">Status: Will be set to REVOKED (Login Blocked)</p>
            </div>

            <form onSubmit={handleRevokeSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Reason for Revocation <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g. Account deactivated by admin, conduct violation, or mentor contract ended."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRevokeModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  {actionLoading ? "Revoking..." : "Confirm Revocation & Block Login"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Mentor Attendance Modal */}
      {attendanceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-100 font-['Outfit',sans-serif]">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#FF5500] flex items-center justify-center font-bold">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Record Mentor Attendance</h3>
                  <p className="text-xs text-[#64748B]">Admin attendance registry for faculty & mentors</p>
                </div>
              </div>
              <button
                onClick={() => setAttendanceModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveMentorAttendance} className="mt-4 space-y-4 text-xs">
              {/* Select Mentor */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Select Mentor
                </label>
                <select
                  value={attendanceMentor?.id || attendanceMentor?.userId || ""}
                  onChange={(e) => {
                    const found = mentors.find(
                      (m) => (m.id || m.userId || m._id) === e.target.value
                    );
                    if (found) setAttendanceMentor(found);
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-[#0F172A] outline-none focus:border-[#FF5500]"
                >
                  {mentors.map((m) => (
                    <option key={m.id || m.userId} value={m.id || m.userId}>
                      {m.displayName || m.name} ({m.contactEmail || m.email || "No email"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Attendance Date
                  </label>
                  <input
                    type="date"
                    required
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-[#0F172A] outline-none focus:border-[#FF5500]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Attendance Status
                  </label>
                  <select
                    value={attendanceStatus}
                    onChange={(e) => setAttendanceStatus(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-[#0F172A] outline-none focus:border-[#FF5500]"
                  >
                    <option value="PRESENT">PRESENT (Attended)</option>
                    <option value="ABSENT">ABSENT (Missed)</option>
                    <option value="LATE">LATE (Delayed)</option>
                    <option value="EXCUSED">EXCUSED (Prior notice)</option>
                  </select>
                </div>
              </div>

              {/* Session / Class Title */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Session / Class Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Live Lab · Advanced Architecture or Daily Standup"
                  value={attendanceSession}
                  onChange={(e) => setAttendanceSession(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Admin Notes / Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional observation, live class duration, or verification details..."
                  value={attendanceNotes}
                  onChange={(e) => setAttendanceNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-[#0F172A] outline-none focus:border-[#FF5500]"
                />
              </div>

              {/* Footer Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAttendanceModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={attendanceLoading}
                  className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {attendanceLoading ? "Recording..." : "Save Mentor Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-App Delete Mentor Confirmation Modal */}
      {mentorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150 font-['Outfit',sans-serif]">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-extrabold text-[#0F172A]">Delete Mentor Account</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Are you sure you want to permanently delete this mentor?
                </p>
                <div className="mt-2.5 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-xs font-bold text-[#0F172A]">{mentorToDelete.displayName || mentorToDelete.name || "Mentor"}</p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">{mentorToDelete.contactEmail || mentorToDelete.email}</p>
                  {mentorToDelete.mentorIdNumber && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-orange-50 text-[#FF5500] border border-orange-200 rounded font-mono text-[10px] font-bold">
                      {mentorToDelete.mentorIdNumber}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-rose-600 font-medium mt-2.5">
                  ⚠️ This will permanently remove their mentor profile, KYC documents, and delete their user account from the database.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingMentorLoading}
                onClick={() => setMentorToDelete(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingMentorLoading}
                onClick={confirmDeleteMentor}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {deletingMentorLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting Mentor...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Yes, Delete Mentor</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Mentor Password Modal */}
      {changePasswordMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs font-['Outfit',sans-serif] animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Change Mentor Password</h3>
                  <p className="text-xs text-[#64748B]">
                    Update login password for {changePasswordMentor.displayName || changePasswordMentor.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChangePasswordMentor(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 text-[11px]">Mentor Email:</span>
                <span className="font-bold text-[#0F172A] font-mono text-[11px]">{changePasswordMentor.contactEmail || changePasswordMentor.email}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                <span className="text-slate-500 text-[11px]">Mentor ID:</span>
                <span className="font-semibold text-[#FF5500] font-mono text-[11px]">{changePasswordMentor.mentorIdNumber || "GNX-MN"}</span>
              </div>
            </div>

            <form onSubmit={handleAdminChangePasswordSubmit} className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    New Sign-In Password <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewMentorPasswordInput(generateRandomPassword())}
                    className="text-[10px] text-[#FF5500] hover:text-[#E64D00] font-bold underline cursor-pointer"
                  >
                    Generate Random
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showNewMentorPassword ? "text" : "password"}
                    required
                    placeholder="Enter new custom password (min 4 chars)"
                    value={newMentorPasswordInput}
                    onChange={(e) => setNewMentorPasswordInput(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:border-[#FF5500] focus:bg-white rounded-xl text-xs outline-none transition-colors font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewMentorPassword(!showNewMentorPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  >
                    {showNewMentorPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  You can enter any password you want or click &quot;Generate Random&quot;.
                </p>
              </div>

              {/* Password Changed Alert Card */}
              {changedPasswordCredentials && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      Password Updated Successfully!
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const text = `Mentor Credentials:\nEmail: ${changedPasswordCredentials.email}\nNew Password: ${changedPasswordCredentials.password}\nLogin URL: ${window.location.origin}/login`;
                        navigator.clipboard.writeText(text);
                        setCopiedChangedPassword(true);
                        setTimeout(() => setCopiedChangedPassword(false), 2500);
                        showToast("Updated credentials copied to clipboard!");
                      }}
                      className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedChangedPassword ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedChangedPassword ? "Copied" : "Copy Credentials"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-900 font-mono bg-white p-2 rounded-xl border border-emerald-200 break-all select-all">
                    Password: <strong>{changedPasswordCredentials.password}</strong>
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setChangePasswordMentor(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  {changedPasswordCredentials ? "Done" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={changingPasswordLoading}
                  className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  {changingPasswordLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Save New Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official ID Card Modal */}
      <MentorIdCardModal
        isOpen={Boolean(idCardModalMentor)}
        onClose={() => setIdCardModalMentor(null)}
        mentor={idCardModalMentor}
      />
    </div>
  );
}

export default function AdminMentorsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-500">Loading mentor console...</div>}>
      <AdminMentorsContent />
    </Suspense>
  );
}
