"use client";

import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Menu,
  Bell,
  CheckCircle2,
  Camera,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";
import { uploadMentorFile, fetchWithAuth } from "@/lib/api";

interface StudentProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  learningGoal: string;
  about: string;
  avatarUrl: string;
}

interface StudentStats {
  studentIdNumber: string;
  cohort: string;
  enrolledCount: string;
  primaryTrack: string;
  hours: number;
  certificates: number;
  streak: number;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  createdAt?: number;
  read?: boolean;
}

export default function StudentSettings() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Form Profile State
  const [profile, setProfile] = useState<StudentProfile>({
    name: "",
    email: "",
    phone: "",
    location: "",
    learningGoal: "",
    about: "",
    avatarUrl: "",
  });

  // Dynamic Student Stats
  const [stats, setStats] = useState<StudentStats>({
    studentIdNumber: "GNX-ST-0001",
    cohort: "Cohort 2026",
    enrolledCount: "1 Active",
    primaryTrack: "Core Curriculum",
    hours: 0,
    certificates: 0,
    streak: 1,
  });

  const [isCompleted, setIsCompleted] = useState<boolean>(true);
  const [completionPercent, setCompletionPercent] = useState<number>(100);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  // Notifications Popover State
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const firstMissingInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Load student profile & settings from API
  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await fetchWithAuth("/student/settings");
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          setProfile({
            name: data.profile.name || "",
            email: data.profile.email || "",
            phone: data.profile.phone || "",
            location: data.profile.location || "",
            learningGoal: data.profile.learningGoal || "",
            about: data.profile.about || "",
            avatarUrl: data.profile.avatarUrl || "",
          });
        }
        if (data.stats) {
          setStats(data.stats);
        }
        setIsCompleted(Boolean(data.isCompleted));
        setCompletionPercent(typeof data.completionPercent === "number" ? data.completionPercent : 100);
        setMissingFields(Array.isArray(data.missingFields) ? data.missingFields : []);
      }
    } catch (err) {
      console.error("Failed to load student settings:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load student notifications
  const loadNotifications = async () => {
    try {
      const res = await fetchWithAuth("/student/notifications");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount || 0);
        }
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    loadProfile();
    loadNotifications();
  }, []);

  // Handle Photo Change
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSaveError("Please select an image file (JPG or PNG)");
      return;
    }

    try {
      setUploadingPhoto(true);
      setSaveError(null);
      const res = await uploadMentorFile(file);
      if (res?.url) {
        setProfile((prev) => ({ ...prev, avatarUrl: res.url }));
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Handle Save Changes
  const handleSaveChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const res = await fetchWithAuth("/student/settings", {
        method: "PUT",
        body: JSON.stringify(profile),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save settings.");
      }

      if (typeof window !== "undefined") {
        try {
          const rawUser = localStorage.getItem("user");
          const parsed = rawUser ? JSON.parse(rawUser) : {};
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...parsed,
              name: profile.name || parsed.name,
            })
          );
          window.dispatchEvent(new Event("geonixa_profile_updated"));
        } catch {}
      }

      setIsCompleted(Boolean(data.isCompleted));
      setCompletionPercent(typeof data.completionPercent === "number" ? data.completionPercent : 100);
      setMissingFields(Array.isArray(data.missingFields) ? data.missingFields : []);
      setSaveSuccess(true);
      loadNotifications();

      setTimeout(() => {
        setSaveSuccess(false);
      }, 4000);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-8">
        {/* Top Header */}
        <header className="px-3 sm:px-6 lg:px-8 py-3.5 lg:py-6 flex justify-between items-center gap-2 bg-[#F9FAFB] sticky top-0 z-20 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              className="lg:hidden p-2 -ml-1.5 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation"
            >
              <Menu size={22} />
            </button>
            <div className="flex flex-col min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                Settings
              </h1>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-4 items-center relative shrink-0">
            <button
              onClick={() => handleSaveChanges()}
              disabled={saving}
              className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs sm:text-sm font-bold py-2 sm:py-2.5 px-3 sm:px-5 rounded-xl transition-all shadow-xs disabled:opacity-50 flex items-center gap-1.5 sm:gap-2 cursor-pointer whitespace-nowrap"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : null}
              <span>{saving ? "Saving..." : "Save changes"}</span>
            </button>

            {/* Notification Bell with Badge */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-xs text-gray-600 hover:text-gray-900 transition-colors relative cursor-pointer"
                title="Notifications"
                aria-label="View notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 size-2.5 bg-[#FF5A26] rounded-full ring-2 ring-white animate-pulse" />
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-[min(calc(100vw-24px),24rem)] bg-white border border-gray-200 rounded-2xl shadow-xl p-4 z-30 flex flex-col gap-3">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                      Notifications
                    </span>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-xs text-gray-500 py-4 text-center">No new notifications</p>
                  ) : (
                    <div className="max-h-60 overflow-y-auto flex flex-col gap-2">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs flex flex-col gap-0.5 transition-colors"
                        >
                          <span className="font-bold text-gray-900">{n.title}</span>
                          <span className="text-gray-600 text-[11px]">{n.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto">
          {/* Active Profile Tab Header */}
          <div className="flex gap-8 border-b border-gray-200">
            <button className="py-3 px-1 border-b-2 border-[#FF5A26] text-sm font-bold text-gray-900 flex items-center gap-2">
              <span>Profile</span>
            </button>
          </div>

          {/* Success Banner */}
          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-xs font-bold animate-in fade-in duration-200">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              <span>
                {isCompleted
                  ? "✓ Profile 100% completed & verified! All details have been updated."
                  : "Profile updated successfully! Note: Some optional details are still missing."}
              </span>
            </div>
          )}

          {/* Error Banner */}
          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-600 text-xs font-semibold">
              {saveError}
            </div>
          )}

          <div className="flex flex-col xl:flex-row gap-8 mt-1">
            {/* Left Content: ONLY PERSONAL PROFILE SECTION */}
            <div className="flex-1 flex flex-col gap-8">
              <form
                onSubmit={handleSaveChanges}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 lg:p-8 flex flex-col"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Personal profile</h2>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${
                      isCompleted
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {isCompleted ? "✓ Verified & Complete" : "⚠️ Needs Completion"}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-8">
                  Your name and contact details appear on your verified certificates and mentor conversations.
                </p>

                {/* Avatar Row */}
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border-2 border-[#FF5A26] relative group bg-slate-100 flex items-center justify-center">
                    {profile.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name || "Student Avatar"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-extrabold text-slate-700">
                        {(profile.name || "ST").slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    {uploadingPhoto && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                        <Loader2 size={18} className="animate-spin" />
                      </div>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />

                  <div className="flex flex-col items-center sm:items-start gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      {profile.name || "Student Scholar"}
                    </span>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <Camera size={14} />
                        <span>{uploadingPhoto ? "Uploading..." : "Change photo"}</span>
                      </button>
                      <span className="text-xs text-gray-500">JPG or PNG · Max 5 MB</span>
                    </div>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Full Name */}
                  <div
                    className={`bg-gray-50 border rounded-xl p-3 transition-colors ${
                      !profile.name?.trim()
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-gray-200 focus-within:border-[#FF5A26]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-900">
                        Full name *
                      </label>
                      {!profile.name?.trim() && (
                        <span className="text-[10px] text-amber-700 font-bold uppercase">
                          Required
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="e.g. Your full name"
                      className="w-full bg-transparent text-base sm:text-[13px] text-gray-900 font-medium focus:outline-none"
                    />
                  </div>

                  {/* Email Address (Read-Only) */}
                  <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-3 opacity-90">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">
                      Email address (Verified)
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      disabled
                      className="w-full bg-transparent text-[13px] text-gray-500 cursor-not-allowed focus:outline-none"
                    />
                  </div>

                  {/* Phone Number */}
                  <div
                    className={`bg-gray-50 border rounded-xl p-3 transition-colors ${
                      !profile.phone?.trim()
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-gray-200 focus-within:border-[#FF5A26]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-900">
                        Phone number *
                      </label>
                      {!profile.phone?.trim() && (
                        <span className="text-[10px] text-amber-700 font-bold uppercase">
                          Required
                        </span>
                      )}
                    </div>
                    <input
                      ref={!profile.phone?.trim() ? (firstMissingInputRef as any) : undefined}
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="e.g. +1 (555) 019-2834"
                      className="w-full bg-transparent text-[13px] text-gray-900 font-medium focus:outline-none"
                    />
                  </div>

                  {/* Location */}
                  <div
                    className={`bg-gray-50 border rounded-xl p-3 transition-colors ${
                      !profile.location?.trim()
                        ? "border-amber-400 bg-amber-50/40"
                        : "border-gray-200 focus-within:border-[#FF5A26]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-900">
                        Location (City, Country) *
                      </label>
                      {!profile.location?.trim() && (
                        <span className="text-[10px] text-amber-700 font-bold uppercase">
                          Required
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="e.g. New York, United States"
                      className="w-full bg-transparent text-[13px] text-gray-900 font-medium focus:outline-none"
                    />
                  </div>
                </div>

                {/* Learning Goal */}
                <div
                  className={`bg-gray-50 border rounded-xl p-3 mb-6 transition-colors ${
                    !profile.learningGoal?.trim()
                      ? "border-amber-400 bg-amber-50/40"
                      : "border-gray-200 focus-within:border-[#FF5A26]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-gray-900">
                      Learning goal / Target specialization *
                    </label>
                    {!profile.learningGoal?.trim() && (
                      <span className="text-[10px] text-amber-700 font-bold uppercase">
                        Required
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={profile.learningGoal}
                    onChange={(e) => setProfile({ ...profile, learningGoal: e.target.value })}
                    placeholder="e.g. Build production-ready software and master Full Stack Engineering"
                    className="w-full bg-transparent text-[13px] text-gray-900 font-medium focus:outline-none"
                  />
                </div>

                {/* About You */}
                <div
                  className={`bg-gray-50 border rounded-xl p-3 mb-6 transition-colors ${
                    !profile.about?.trim()
                      ? "border-amber-400 bg-amber-50/40"
                      : "border-gray-200 focus-within:border-[#FF5A26]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-bold text-gray-900">
                      About you (Bio) *
                    </label>
                    {!profile.about?.trim() && (
                      <span className="text-[10px] text-amber-700 font-bold uppercase">
                        Required
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={profile.about}
                    onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                    placeholder="Tell your mentors and peers about your background, interests, and current focus..."
                    className="w-full bg-transparent text-[13px] text-gray-900 font-medium focus:outline-none resize-none"
                  />
                </div>

                {/* Save Button Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <p className="text-[11px] text-gray-500">
                    * Required fields must be completed to verify your student profile.
                  </p>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto justify-center bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 px-6 rounded-xl transition-all shadow-xs disabled:opacity-50 flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                    <span>{saving ? "Saving..." : "Save changes"}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Sidebar: ONLY STUDENT IDENTITY CARD */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="bg-[#FF5A26] h-14 flex items-center justify-center">
                  <p className="text-[10px] font-bold text-white tracking-[0.2em] uppercase opacity-90">
                    Student Identity Card
                  </p>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-3.5 sm:gap-4 mb-6 min-w-0">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FF5A26] p-[2px] shrink-0">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#FFF4ED] flex items-center justify-center">
                        {profile.avatarUrl ? (
                          <img
                            src={profile.avatarUrl}
                            alt={profile.name || "Student"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg font-extrabold text-[#FF5A26]">
                            {(profile.name || "ST").slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-1 break-words">
                        {profile.name || "Student Scholar"}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-1">
                        <span className="bg-[#FF5A26]/10 text-[#FF5A26] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                          Student
                        </span>
                        {isCompleted ? (
                          <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                            Verified
                          </span>
                        ) : (
                          <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                            Pending
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 truncate">GEONIXA Verified Scholar</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 mb-6">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider shrink-0">
                        Student ID
                      </span>
                      <span className="text-[13px] font-bold text-gray-900 font-mono truncate min-w-0 text-right">
                        {stats.studentIdNumber}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider shrink-0">
                        Cohort
                      </span>
                      <span className="text-[13px] font-bold text-gray-900 truncate min-w-0 text-right">
                        {stats.cohort}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider shrink-0">
                        Enrolled Courses
                      </span>
                      <span className="text-[13px] font-bold text-gray-900 truncate min-w-0 text-right">
                        {stats.enrolledCount}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider shrink-0">
                        Primary Track
                      </span>
                      <span className="text-[13px] font-bold text-gray-900 truncate min-w-0 text-right max-w-[160px] sm:max-w-[180px]">
                        {stats.primaryTrack}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 sm:gap-2 border-t border-gray-100 pt-5 sm:pt-6">
                    <div className="text-center min-w-0 px-0.5">
                      <p className="text-lg sm:text-xl font-extrabold text-gray-900 mb-1 truncate">{stats.hours}</p>
                      <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-normal sm:tracking-wider truncate">
                        Hours
                      </p>
                    </div>
                    <div className="text-center border-l border-r border-gray-100 min-w-0 px-0.5">
                      <p className="text-lg sm:text-xl font-extrabold text-gray-900 mb-1 truncate">{stats.certificates}</p>
                      <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-normal sm:tracking-wider truncate">
                        Certificates
                      </p>
                    </div>
                    <div className="text-center min-w-0 px-0.5">
                      <p className="text-lg sm:text-xl font-extrabold text-gray-900 mb-1 truncate">{stats.streak}</p>
                      <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-normal sm:tracking-wider truncate">
                        Day Streak
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
