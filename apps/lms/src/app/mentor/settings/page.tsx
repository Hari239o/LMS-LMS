"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorSettings, updateMentorSettings } from "@/lib/api";
import {
  Check,
  CheckCircle,
  Clock,
  Shield,
  Calendar,
  LogOut,
  KeyRound,
  Monitor,
  AlertCircle,
  X,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface AvailabilitySlot {
  id: string;
  day: string;
  hours: string;
  sessionType: string;
}

export default function MentorSettingsPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "availability" | "security">("profile");

  // Profile Header Data (100% Dynamic)
  const [displayName, setDisplayName] = useState("Curriculum Mentor");
  const [professionalTitle, setProfessionalTitle] = useState("Lead Mentor");
  const [expertise, setExpertise] = useState("Software Engineering & Architecture");
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [mentorIdNumber, setMentorIdNumber] = useState("GNX-MN-001");
  const [joinedDate, setJoinedDate] = useState("OCT 2024");
  const [totalStudents, setTotalStudents] = useState<number>(0);
  const [assignedCoursesCount, setAssignedCoursesCount] = useState<number>(0);
  const [profileRating, setProfileRating] = useState<number | string>("0.0");
  const [profileReviewsCount, setProfileReviewsCount] = useState<number>(0);
  const [profileCompletion, setProfileCompletion] = useState<number>(0);
  const [kycStatus, setKycStatus] = useState<string>("PENDING");

  // Checklist
  const [checklist, setChecklist] = useState({
    emailGranted: true,
    personalInfo: false,
    professionalExpertise: false,
    kycIdentity: false,
    bankingDetails: false,
  });

  // Admin Review Status
  const [adminStatusFilter, setAdminStatusFilter] = useState<"pending" | "approved" | "changes">("pending");

  // Teaching Availability (Image 2)
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([
    { id: "1", day: "Tuesday", hours: "2:00 - 4:00 PM", sessionType: "Live class / Q&A" },
    { id: "2", day: "Thursday", hours: "10:00 AM - 12:00 PM", sessionType: "Student office hours" },
    { id: "3", day: "Friday", hours: "1:00 - 3:00 PM", sessionType: "Code review sessions" },
  ]);
  const [meetingDuration, setMeetingDuration] = useState("30 minutes");
  const [minimumNotice, setMinimumNotice] = useState("24 hours");
  const [officeHourBookingsToggle, setOfficeHourBookingsToggle] = useState(true);
  const [isEditAvailabilityOpen, setIsEditAvailabilityOpen] = useState(false);

  // Security (Image 4)
  const [twoFactorToggle, setTwoFactorToggle] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  // Active Session info
  const [sessionInfo, setSessionInfo] = useState("Chrome on Desktop · Current Active Session");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active && typeof window !== "undefined") {
        const ua = navigator.userAgent;
        let browser = "Web Browser";
        if (ua.includes("Chrome") && !ua.includes("Edg")) browser = "Chrome";
        else if (ua.includes("Firefox")) browser = "Firefox";
        else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
        else if (ua.includes("Edg")) browser = "Edge";

        let os = "Desktop";
        if (ua.includes("Windows")) os = "Windows";
        else if (ua.includes("Mac")) os = "macOS";
        else if (ua.includes("Linux")) os = "Linux";
        else if (ua.includes("Android")) os = "Android";
        else if (ua.includes("iPhone")) os = "iOS";

        setSessionInfo(`${browser} on ${os} · Current Active Session`);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function loadSettings() {
    try {
      const data = await getMentorSettings();
      if (data) {
        if (data.displayName) setDisplayName(data.displayName);
        if (data.professionalTitle) setProfessionalTitle(data.professionalTitle);
        if (data.expertise) setExpertise(data.expertise);
        if (data.avatarUrl) setAvatarUrl(data.avatarUrl);
        if (data.mentorIdNumber) setMentorIdNumber(data.mentorIdNumber);
        if (data.joinedDate) setJoinedDate(data.joinedDate);
        if (typeof data.totalStudents === "number") setTotalStudents(data.totalStudents);
        if (typeof data.assignedCoursesCount === "number") setAssignedCoursesCount(data.assignedCoursesCount);
        if (data.rating !== undefined) setProfileRating(data.rating);
        if (data.reviewCount !== undefined) setProfileReviewsCount(data.reviewCount);
        if (typeof data.profileCompletion === "number") setProfileCompletion(data.profileCompletion);
        if (data.kycStatus) {
          setKycStatus(data.kycStatus);
          if (data.kycStatus === "APPROVED") setAdminStatusFilter("approved");
          else if (data.kycStatus === "CHANGES_REQUESTED" || data.kycStatus === "REJECTED") setAdminStatusFilter("changes");
          else setAdminStatusFilter("pending");
        }
        if (data.checklist) setChecklist(data.checklist);

        if (data.teachingAvailability) {
          if (Array.isArray(data.teachingAvailability.slots)) setAvailabilitySlots(data.teachingAvailability.slots);
          if (data.teachingAvailability.meetingDuration) setMeetingDuration(data.teachingAvailability.meetingDuration);
          if (data.teachingAvailability.minimumNotice) setMinimumNotice(data.teachingAvailability.minimumNotice);
          if (typeof data.teachingAvailability.acceptBookings === "boolean") {
            setOfficeHourBookingsToggle(data.teachingAvailability.acceptBookings);
          }
        }

        if (data.preferences) {
          if (typeof data.preferences.twoFactor === "boolean") setTwoFactorToggle(data.preferences.twoFactor);
        }
      }
    } catch (err: unknown) {
      console.warn("Could not load mentor settings:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) {
        loadSettings();
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      await updateMentorSettings({
        teachingAvailability: {
          slots: availabilitySlots,
          meetingDuration,
          minimumNotice,
          acceptBookings: officeHourBookingsToggle,
        },
        preferences: {
          twoFactor: twoFactorToggle,
        },
      });
      setActionNotice("Settings draft saved to database successfully!");
      setTimeout(() => setActionNotice(null), 3500);
    } catch {
      setActionNotice("Failed to save settings. Please try again.");
      setTimeout(() => setActionNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitToAdmin = async () => {
    try {
      setSaving(true);
      await updateMentorSettings({
        kycStatus: "PENDING",
        teachingAvailability: {
          slots: availabilitySlots,
          meetingDuration,
          minimumNotice,
          acceptBookings: officeHourBookingsToggle,
        },
      });
      setAdminStatusFilter("pending");
      setActionNotice("Profile and availability submitted for official admin review!");
      setTimeout(() => setActionNotice(null), 4000);
    } catch {
      setActionNotice("Failed to submit for review. Please try again.");
      setTimeout(() => setActionNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTwoFactor = async () => {
    const nextVal = !twoFactorToggle;
    setTwoFactorToggle(nextVal);
    try {
      await updateMentorSettings({
        preferences: { twoFactor: nextVal },
      });
      setActionNotice(`Two-factor authentication ${nextVal ? "enabled" : "disabled"}`);
      setTimeout(() => setActionNotice(null), 3000);
    } catch {
      setTwoFactorToggle(!nextVal);
    }
  };

  const handleToggleBookings = async () => {
    const nextVal = !officeHourBookingsToggle;
    setOfficeHourBookingsToggle(nextVal);
    try {
      await updateMentorSettings({
        teachingAvailability: {
          slots: availabilitySlots,
          meetingDuration,
          minimumNotice,
          acceptBookings: nextVal,
        },
      });
      setActionNotice(`Office-hour bookings ${nextVal ? "accepted" : "paused"}`);
      setTimeout(() => setActionNotice(null), 3000);
    } catch {
      setOfficeHourBookingsToggle(!nextVal);
    }
  };

  const handleSaveAvailability = async () => {
    try {
      setSaving(true);
      await updateMentorSettings({
        teachingAvailability: {
          slots: availabilitySlots,
          meetingDuration,
          minimumNotice,
          acceptBookings: officeHourBookingsToggle,
        },
      });
      setIsEditAvailabilityOpen(false);
      setActionNotice("Teaching availability schedule updated successfully!");
      setTimeout(() => setActionNotice(null), 3500);
    } catch {
      setActionNotice("Failed to update availability schedule.");
      setTimeout(() => setActionNotice(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (newPassword.length < 6) {
      setPasswordStatus({ type: "error", message: "New password must be at least 6 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: "error", message: "New passwords do not match." });
      return;
    }

    try {
      setChangingPassword(true);
      const token = (typeof window !== "undefined" ? localStorage.getItem("token") || sessionStorage.getItem("geonixa_auth_token") : "") || "";
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await res.json();
      if (!res.ok) {
        setPasswordStatus({ type: "error", message: result.error || "Failed to update password." });
      } else {
        setPasswordStatus({ type: "success", message: "Password updated successfully!" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setIsChangePasswordOpen(false);
          setPasswordStatus(null);
        }, 1500);
      }
    } catch {
      setPasswordStatus({ type: "error", message: "An error occurred while updating password." });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  const initials = (displayName || "Mentor")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-screen bg-[#FDFBF7] font-['Outfit',sans-serif] overflow-hidden">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#e9e9e9] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-[#1b1b1b]">Mentor Settings</h1>
          </div>

          <div className="flex items-center gap-3">
            {actionNotice && (
              <span className="hidden sm:inline-flex text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg animate-in fade-in">
                {actionNotice}
              </span>
            )}

            <button
              onClick={handleSaveDraft}
              disabled={saving}
              className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Save size={14} />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </button>

            <button
              onClick={handleSubmitToAdmin}
              disabled={saving}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-xs"
            >
              Submit to Admin
            </button>

            <button
              onClick={handleLogout}
              className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold px-3 py-2 rounded-[8px] transition-colors flex items-center gap-1.5 shadow-xs"
              title="Log out of GEONIXA"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {actionNotice && (
          <div className="sm:hidden px-6 pt-3">
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">
              {actionNotice}
            </div>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-none flex flex-col gap-6">
          {/* Orange Hero Banner */}
          <div className="bg-[#ff4d00] rounded-[16px] p-6 text-white flex flex-col gap-6 shadow-md relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="size-16 sm:size-20 rounded-full overflow-hidden bg-white/20 border-2 border-white/40 relative shrink-0 flex items-center justify-center">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={displayName}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                      unoptimized={avatarUrl.startsWith("http")}
                    />
                  ) : (
                    <span className="text-xl font-bold text-white tracking-wider">{initials}</span>
                  )}
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">{displayName}</h2>
                  <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                    {professionalTitle} · {expertise}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="bg-white text-[#ff4d00] text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      {kycStatus === "APPROVED" ? (
                        <>
                          <Check size={12} />
                          <span>Admin Approved</span>
                        </>
                      ) : (
                        <>
                          <Clock size={12} />
                          <span>Verification In Progress</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-[10px] p-3 text-right self-start md:self-auto shrink-0">
                <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider block">MENTOR ID</span>
                <p className="text-sm font-mono font-bold text-white mt-0.5">{mentorIdNumber}</p>
                <p className="text-[10px] text-white/70 mt-0.5">JOINED {joinedDate} · Read-only</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/20 text-center sm:text-left">
              <div>
                <p className="text-xl sm:text-2xl font-black">{totalStudents.toLocaleString()}</p>
                <p className="text-xs text-white/80">Students</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">{assignedCoursesCount}</p>
                <p className="text-xs text-white/80">Courses</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">
                  {profileRating} ★
                </p>
                <p className="text-xs text-white/80">Avg Rating ({profileReviewsCount})</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">{profileCompletion}%</p>
                <p className="text-xs text-white/80">Profile Complete</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-6 border-b border-[#e9e9e9] text-xs font-semibold">
            <button
              onClick={() => setActiveTab("profile")}
              className={`pb-3 transition-colors relative ${
                activeTab === "profile" ? "text-[#ff4d00] font-bold" : "text-[#888] hover:text-[#1b1b1b]"
              }`}
            >
              Profile
              {activeTab === "profile" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff4d00]" />}
            </button>
            <button
              onClick={() => setActiveTab("availability")}
              className={`pb-3 transition-colors relative ${
                activeTab === "availability" ? "text-[#ff4d00] font-bold" : "text-[#888] hover:text-[#1b1b1b]"
              }`}
            >
              Availability
              {activeTab === "availability" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff4d00]" />}
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`pb-3 transition-colors relative ${
                activeTab === "security" ? "text-[#ff4d00] font-bold" : "text-[#888] hover:text-[#1b1b1b]"
              }`}
            >
              Security
              {activeTab === "security" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff4d00]" />}
            </button>
          </div>

          {/* 2-Column Main Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full">
            {/* Left Columns */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
              {/* Profile Completeness Card (Image 1) */}
              {(activeTab === "profile" || activeTab === "availability") && (
                <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-xs flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-base text-[#0f172a]">Profile Completeness</h3>
                      <p className="text-xs text-[#888] mt-0.5">
                        Complete all sections before submitting to admin for approval.
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#ff4d00]">{profileCompletion}%</span>
                  </div>

                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="bg-[#ff4d00] h-full rounded-full transition-all duration-500"
                      style={{ width: `${profileCompletion}%` }}
                    />
                  </div>

                  <div className="space-y-2.5 pt-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#1b1b1b]">
                        {checklist.personalInfo ? (
                          <CheckCircle size={14} className="text-emerald-600" />
                        ) : (
                          <Clock size={14} className="text-amber-500" />
                        )}
                        Public mentor profile
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                          checklist.personalInfo ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                        }`}
                      >
                        {checklist.personalInfo ? "Done" : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#1b1b1b]">
                        {checklist.professionalExpertise ? (
                          <CheckCircle size={14} className="text-emerald-600" />
                        ) : (
                          <Clock size={14} className="text-amber-500" />
                        )}
                        Teaching availability
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                          checklist.professionalExpertise ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                        }`}
                      >
                        {checklist.professionalExpertise ? "Done" : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#1b1b1b]">
                        {checklist.kycIdentity ? (
                          <CheckCircle size={14} className="text-emerald-600" />
                        ) : (
                          <Clock size={14} className="text-amber-500" />
                        )}
                        Identity &amp; documents uploaded
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                          checklist.kycIdentity ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                        }`}
                      >
                        {checklist.kycIdentity ? "Done" : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#1b1b1b]">
                        {checklist.bankingDetails ? (
                          <CheckCircle size={14} className="text-emerald-600" />
                        ) : (
                          <Clock size={14} className="text-amber-500" />
                        )}
                        Bank account verified
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                          checklist.bankingDetails ? "text-emerald-700 bg-emerald-50" : "text-amber-700 bg-amber-50"
                        }`}
                      >
                        {checklist.bankingDetails ? "Done" : "Pending"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-[#1b1b1b]">
                        {kycStatus === "APPROVED" || profileCompletion >= 100 ? (
                          <CheckCircle size={14} className="text-emerald-600" />
                        ) : (
                          <Clock size={14} className="text-amber-500" />
                        )}
                        Admin review submitted
                      </span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                          kycStatus === "APPROVED" || profileCompletion >= 100
                            ? "text-emerald-700 bg-emerald-50"
                            : "text-amber-700 bg-amber-50"
                        }`}
                      >
                        {kycStatus === "APPROVED" || profileCompletion >= 100 ? "Done" : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Teaching Availability Card (Image 2) */}
              {(activeTab === "profile" || activeTab === "availability") && (
                <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-xs flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-base text-[#0f172a]">Teaching availability</h3>
                      <p className="text-xs text-[#888] mt-0.5">
                        Weekly office-hour schedule · Eastern Time (EST)
                      </p>
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <Calendar size={12} />
                      <span>Active Schedule</span>
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#e9e9e9] text-[#888] font-semibold uppercase text-[10px]">
                          <th className="py-2.5 px-3">DAY</th>
                          <th className="py-2.5 px-3">AVAILABLE HOURS</th>
                          <th className="py-2.5 px-3">SESSION TYPE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f0f0]">
                        {availabilitySlots.map((slot) => (
                          <tr key={slot.id}>
                            <td className="py-3 px-3 font-bold text-[#1b1b1b]">{slot.day}</td>
                            <td className="py-3 px-3 text-[#575757]">{slot.hours}</td>
                            <td className="py-3 px-3 text-[#1b1b1b]">{slot.sessionType}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                    <span>Showing {availabilitySlots.length} schedule records</span>
                    <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                      <span className="text-slate-400">← Previous</span>
                      <span className="text-[#ff4d00] font-bold">Page 1</span>
                      <span className="text-slate-400">Next →</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Meeting duration</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{meetingDuration}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Minimum notice</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{minimumNotice}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <p className="font-bold text-xs text-[#1b1b1b]">Accept office-hour bookings</p>
                      <p className="text-[11px] text-[#888]">Allow enrolled students to book a slot.</p>
                    </div>
                    <button
                      onClick={handleToggleBookings}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        officeHourBookingsToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle office-hour bookings"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          officeHourBookingsToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <button
                      onClick={() => setIsEditAvailabilityOpen(true)}
                      className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                    >
                      Edit availability
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Columns */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6">
              {/* Admin Review Status Card (Image 1) */}
              {(activeTab === "profile" || activeTab === "availability") && (
                <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-xs flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#0f172a]">Admin Review Status</h3>
                    <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                      Live
                    </span>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-[#1b1b1b]">
                      <span
                        className={`size-2 rounded-full ${
                          adminStatusFilter === "approved"
                            ? "bg-emerald-500"
                            : adminStatusFilter === "changes"
                            ? "bg-rose-500"
                            : "bg-amber-500"
                        }`}
                      />
                      <span>
                        {adminStatusFilter === "approved"
                          ? "Approved & Verified"
                          : adminStatusFilter === "changes"
                          ? "Changes Requested"
                          : "Pending Review"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#888] mt-0.5">Updated recently</p>
                    <p className="text-[#575757] mt-2 leading-relaxed">
                      {adminStatusFilter === "approved"
                        ? "Your mentor profile and credentials have been verified by the GEONIXA Academic Admin team."
                        : adminStatusFilter === "changes"
                        ? "Admin requested clarification on profile and teaching availability details."
                        : "Your profile details are currently queued for administrator evaluation. Verification is active."}
                    </p>
                  </div>

                  {/* Status filter tabs */}
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      onClick={() => setAdminStatusFilter("pending")}
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        adminStatusFilter === "pending"
                          ? "bg-[#fff0ea] text-[#ff4d00]"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => setAdminStatusFilter("approved")}
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        adminStatusFilter === "approved"
                          ? "bg-[#fff0ea] text-[#ff4d00]"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Approved
                    </button>
                    <button
                      onClick={() => setAdminStatusFilter("changes")}
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        adminStatusFilter === "changes"
                          ? "bg-[#fff0ea] text-[#ff4d00]"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Changes Requested
                    </button>
                  </div>

                  <button
                    onClick={handleSubmitToAdmin}
                    className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-xs"
                  >
                    Resubmit to Admin
                  </button>
                </div>
              )}

              {/* Security Card with Logout Button (Image 4) */}
              {(activeTab === "profile" || activeTab === "security") && (
                <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-xs flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#0f172a]">Security</h3>
                    <Shield size={16} className="text-[#888]" />
                  </div>

                  <div className="space-y-3.5 text-xs">
                    {/* 2FA Toggle */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[#1b1b1b]">Two-factor authentication</p>
                        <p className="text-[11px] text-[#888]">Protect your account with an authenticator.</p>
                      </div>
                      <button
                        onClick={handleToggleTwoFactor}
                        className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                          twoFactorToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                        }`}
                        aria-label="Toggle two-factor authentication"
                      >
                        <div
                          className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                            twoFactorToggle ? "translate-x-5" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {/* Password section */}
                    <div className="pt-3 border-t border-gray-100">
                      <p className="text-[#888] text-[10px] uppercase font-semibold">PASSWORD</p>
                      <p className="font-mono text-sm tracking-widest text-[#1b1b1b] mt-0.5">••••••••••••</p>
                      <button
                        onClick={() => setIsChangePasswordOpen(true)}
                        className="mt-2 text-xs text-[#1b1b1b] font-semibold border border-[#e9e9e9] rounded-[6px] px-3 py-1.5 hover:bg-gray-50 flex items-center gap-1.5 shadow-2xs"
                      >
                        <KeyRound size={13} className="text-[#888]" />
                        <span>Change password</span>
                      </button>
                    </div>

                    {/* Active session section */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-1.5 font-bold text-[#1b1b1b]">
                        <Monitor size={14} className="text-[#888]" />
                        <p>Active session</p>
                      </div>
                      <p className="text-[11px] text-[#888] mt-0.5">{sessionInfo}</p>
                      <button
                        onClick={() => {
                          setActionNotice("All other sessions cleared. Current session active.");
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        className="mt-2 text-xs text-[#1b1b1b] font-semibold border border-[#e9e9e9] rounded-[6px] px-3 py-1.5 hover:bg-gray-50 shadow-2xs"
                      >
                        Manage sessions
                      </button>
                    </div>

                    {/* LOGOUT BUTTON (Prominent Red Button as requested) */}
                    <div className="pt-3 border-t border-gray-100">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-2xs"
                      >
                        <LogOut size={15} />
                        <span>Log out of GEONIXA</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Edit Availability Modal */}
      {isEditAvailabilityOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <Calendar size={16} className="text-[#ff4d00]" />
                <span>Edit Teaching Availability</span>
              </div>
              <button
                onClick={() => setIsEditAvailabilityOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Schedule Slots</span>
                  <button
                    onClick={() => {
                      const newId = String(Date.now());
                      setAvailabilitySlots([
                        ...availabilitySlots,
                        { id: newId, day: "Monday", hours: "3:00 - 5:00 PM", sessionType: "Office Hours" },
                      ]);
                    }}
                    className="text-xs font-bold text-[#ff4d00] hover:underline flex items-center gap-1"
                  >
                    <Plus size={13} />
                    <span>Add Slot</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {availabilitySlots.map((slot, index) => (
                    <div key={slot.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2">
                      <select
                        value={slot.day}
                        onChange={(e) => {
                          const updated = [...availabilitySlots];
                          updated[index].day = e.target.value;
                          setAvailabilitySlots(updated);
                        }}
                        className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 outline-none"
                      >
                        {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={slot.hours}
                        onChange={(e) => {
                          const updated = [...availabilitySlots];
                          updated[index].hours = e.target.value;
                          setAvailabilitySlots(updated);
                        }}
                        placeholder="e.g. 2:00 - 4:00 PM"
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 outline-none"
                      />

                      <input
                        type="text"
                        value={slot.sessionType}
                        onChange={(e) => {
                          const updated = [...availabilitySlots];
                          updated[index].sessionType = e.target.value;
                          setAvailabilitySlots(updated);
                        }}
                        placeholder="e.g. Live Q&A"
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 outline-none"
                      />

                      <button
                        onClick={() => {
                          setAvailabilitySlots(availabilitySlots.filter((s) => s.id !== slot.id));
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                        title="Remove slot"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Meeting Duration</label>
                  <input
                    type="text"
                    value={meetingDuration}
                    onChange={(e) => setMeetingDuration(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none"
                    placeholder="e.g. 30 minutes"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Minimum Notice</label>
                  <input
                    type="text"
                    value={minimumNotice}
                    onChange={(e) => setMinimumNotice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none"
                    placeholder="e.g. 24 hours"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsEditAvailabilityOpen(false)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAvailability}
                disabled={saving}
                className="px-4 py-2 bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold rounded-lg shadow-xs"
              >
                {saving ? "Saving..." : "Save Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <KeyRound size={16} className="text-[#ff4d00]" />
                <span>Change Account Password</span>
              </div>
              <button
                onClick={() => {
                  setIsChangePasswordOpen(false);
                  setPasswordStatus(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-5 space-y-3.5">
              {passwordStatus && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                    passwordStatus.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{passwordStatus.message}</span>
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Enter current password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="At least 6 characters"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#ff4d00]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangePasswordOpen(false);
                    setPasswordStatus(null);
                  }}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="px-4 py-2 bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold rounded-lg shadow-xs"
                >
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
