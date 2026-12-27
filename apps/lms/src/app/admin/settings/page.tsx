"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  getAdminPlatformSettings, 
  updateAdminPlatformSettings, 
  getCurrentUserProfile, 
  updateCurrentUserProfile, 
  changeCurrentUserPassword 
} from "@/lib/api";
import { 
  Save, 
  Shield, 
  Users, 
  Sliders, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Lock, 
  Globe, 
  Clock, 
  DollarSign, 
  Check, 
  RefreshCw, 
  RotateCcw,
  Server,
  Trash2,
  UserPlus,
  ShieldCheck,
  Search
} from "lucide-react";
import { GrantMentorInviteModal } from "@/components/admin/AdminModals";

export interface RbacPermissionRule {
  id: string;
  perm: string;
  description?: string;
  category?: string;
  admin: boolean;
  mentor: boolean;
  student: boolean;
}

export interface AdminAuthorizedUser {
  email: string;
  name?: string;
  role: "SUPER_ADMIN" | "ADMIN";
  addedAt: number;
  addedBy?: string;
  isPrimary?: boolean;
}

export const DEFAULT_RBAC_PERMISSIONS: RbacPermissionRule[] = [
  { id: "p1", perm: "Manage platform settings & security", description: "Configure system parameters, RBAC matrix, credentials, and integrations", category: "System Administration", admin: true, mentor: false, student: false },
  { id: "p2", perm: "Approve user KYC & grant mentor access", description: "Review instructor credentials, approve KYC, and grant portal privileges", category: "User Governance", admin: true, mentor: false, student: false },
  { id: "p3", perm: "Upload video media to Google Drive", description: "Publish lessons and manage Google Drive cloud storage", category: "Media & Storage", admin: true, mentor: true, student: false },
  { id: "p4", perm: "Publish new courses & curriculum updates", description: "Create course syllabi, assign modules, and push live curriculum", category: "Course Operations", admin: true, mentor: false, student: false },
  { id: "p5", perm: "Create & grade batch exams / assignments", description: "Design question papers, assess submissions, and publish marks", category: "Examinations", admin: true, mentor: true, student: false },
  { id: "p6", perm: "Publish monthly learner progress reports", description: "Generate PDF performance scorecards and progress metrics", category: "Analytics & Reporting", admin: true, mentor: true, student: false },
  { id: "p7", perm: "Resolve support & grievance tickets", description: "Respond to student inquiries and escalate technical issues", category: "Support Helpdesk", admin: true, mentor: true, student: false },
  { id: "p8", perm: "Enroll in courses & watch video lectures", description: "Access course materials, playback HD video streams, and download notes", category: "Learner Portal", admin: true, mentor: true, student: true },
  { id: "p9", perm: "Submit project deliverables & quizzes", description: "Upload assignment zip files, take online quizzes, and view results", category: "Learner Portal", admin: true, mentor: false, student: true },
];

export const DEFAULT_ADMIN_ACCESS_LIST: AdminAuthorizedUser[] = [
  {
    email: "harikishorereddy9908@gmail.com",
    name: "Hari Kishore Reddy",
    role: "SUPER_ADMIN",
    addedAt: 1767225600000,
    isPrimary: true,
    addedBy: "System (Root Master)",
  },
  {
    email: "admin@geonixa.com",
    name: "Geonixa Admin",
    role: "ADMIN",
    addedAt: 1767225600000,
    isPrimary: true,
    addedBy: "System (Root Master)",
  },
];

interface PlatformSettings {
  platformName?: string;
  supportEmail?: string;
  supportPhone?: string;
  defaultLanguage?: string;
  defaultTimeZone?: string;
  defaultCurrency?: string;
  certificateIssuer?: string;
  studentSelfRegistration?: boolean;
  allowCourseReviews?: boolean;
  autoIssueCertificates?: boolean;
  maintenanceMode?: boolean;
  maintenanceNotice?: string;

  // Roles & Permissions & Access Whitelist
  rbacMatrix?: RbacPermissionRule[];
  adminPortalAccessList?: AdminAuthorizedUser[];
  mentorSignupAdminOnly?: boolean;
  mentorApprovalRequired?: boolean;
  coursePublicationReviewRequired?: boolean;
  allowMentorDirectChat?: boolean;
  allowStudentDiscussion?: boolean;

  // Security Policies
  require2FA?: boolean;
  ssoEnabled?: boolean;
  sessionTimeout?: number;
  passwordMinLength?: number;
  auditLogRetentionDays?: number;
  failedSignInLimit?: number;
  ipAllowlist?: string;

  // Integrations
  driveRootFolderId?: string;
  driveAutoSync?: boolean;
  maxVideoSizeMb?: number;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpFromEmail?: string;
  stripeLiveMode?: boolean;

  // Notification Routing
  notifyMentorApplications?: boolean;
  notifyHighPriorityTickets?: boolean;
  notifyFinanceExceptions?: boolean;
  notifyWeeklyDigest?: boolean;
  notifyViaEmail?: boolean;
  notifyViaInApp?: boolean;

  updatedAt?: number;
  [key: string]: unknown;
}

interface AdminProfile {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
  avatarUrl?: string;
  phone?: string;
  createdAt?: string | number;
}

export type SettingsTabType = "general" | "roles";

export default function AdminSettingsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTabType>("general");
  
  const [settings, setSettings] = useState<PlatformSettings>({
    platformName: "Geonixa LMS Enterprise Edition",
    supportEmail: "operations@geonixa.com",
    supportPhone: "+1 (800) 555-0199",
    defaultLanguage: "English (United States)",
    defaultTimeZone: "Eastern Time (EST)",
    defaultCurrency: "USD — US Dollar",
    certificateIssuer: "GEONIXA Learning Academy",
    studentSelfRegistration: true,
    allowCourseReviews: true,
    autoIssueCertificates: true,
    maintenanceMode: false,
    maintenanceNotice: "The platform is undergoing scheduled maintenance. Please check back shortly.",
    
    rbacMatrix: DEFAULT_RBAC_PERMISSIONS,
    adminPortalAccessList: DEFAULT_ADMIN_ACCESS_LIST,

    mentorSignupAdminOnly: true,
    mentorApprovalRequired: true,
    coursePublicationReviewRequired: true,
    allowMentorDirectChat: true,
    allowStudentDiscussion: true,

    require2FA: true,
    ssoEnabled: true,
    sessionTimeout: 30,
    passwordMinLength: 12,
    auditLogRetentionDays: 365,
    failedSignInLimit: 5,
    ipAllowlist: "",

    driveRootFolderId: "1XuI65NmTH9w_8FYM1LJZYLPCYvWg27N7",
    driveAutoSync: true,
    maxVideoSizeMb: 500,
    smtpHost: "smtp.sendgrid.net",
    smtpPort: 587,
    smtpUser: "apikey",
    smtpFromEmail: "noreply@geonixa.com",
    stripeLiveMode: false,

    notifyMentorApplications: true,
    notifyHighPriorityTickets: true,
    notifyFinanceExceptions: true,
    notifyWeeklyDigest: true,
    notifyViaEmail: true,
    notifyViaInApp: true,
  });

  const [adminUser, setAdminUser] = useState<AdminProfile>({
    name: "Alexander Mercer",
    email: "operations@geonixa.com",
    role: "SUPER_ADMIN",
    phone: "+1 (800) 555-0199"
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Admin Portal Access Management State
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<"SUPER_ADMIN" | "ADMIN">("ADMIN");
  const [grantingAdmin, setGrantingAdmin] = useState(false);
  const [adminSearchQuery, setAdminSearchQuery] = useState("");

  // Modals
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Profile Edit State
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [settingsRes, userRes] = await Promise.allSettled([
        getAdminPlatformSettings(),
        getCurrentUserProfile()
      ]);
      if (settingsRes.status === "fulfilled" && settingsRes.value) {
        setSettings((prev) => ({
          ...prev,
          ...settingsRes.value,
          rbacMatrix: (settingsRes.value.rbacMatrix && settingsRes.value.rbacMatrix.length > 0)
            ? settingsRes.value.rbacMatrix
            : (prev.rbacMatrix && prev.rbacMatrix.length > 0 ? prev.rbacMatrix : DEFAULT_RBAC_PERMISSIONS),
          adminPortalAccessList: (settingsRes.value.adminPortalAccessList && settingsRes.value.adminPortalAccessList.length > 0)
            ? settingsRes.value.adminPortalAccessList
            : (prev.adminPortalAccessList && prev.adminPortalAccessList.length > 0 ? prev.adminPortalAccessList : DEFAULT_ADMIN_ACCESS_LIST),
        }));
      }
      if (userRes.status === "fulfilled" && userRes.value) {
        setAdminUser(userRes.value);
        setEditName(userRes.value.name || "");
        setEditPhone(userRes.value.phone || "");
      }
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const persistImmediately = useCallback(async (nextSettings: PlatformSettings, toastMsg?: string) => {
    try {
      await updateAdminPlatformSettings(nextSettings);
      if (toastMsg) showToast(toastMsg, "success");
    } catch (err) {
      console.error("Failed to auto-save settings:", err);
      showToast("Failed to save change to database.", "error");
    }
  }, [showToast]);

  // RBAC Dynamic Permission Toggle (instant DB persistence)
  const handleTogglePermission = (permId: string, roleKey: "admin" | "mentor" | "student") => {
    const currentMatrix = settings.rbacMatrix && settings.rbacMatrix.length > 0 ? settings.rbacMatrix : DEFAULT_RBAC_PERMISSIONS;
    const updated = currentMatrix.map((r) => (r.id === permId ? { ...r, [roleKey]: !r[roleKey] } : r));
    const nextSettings = { ...settings, rbacMatrix: updated };
    setSettings(nextSettings);
    void persistImmediately(nextSettings);
  };

  // RBAC Toggle All Permissions for a Role Column
  const handleToggleAllForRole = (roleKey: "admin" | "mentor" | "student", turnOn: boolean) => {
    const currentMatrix = settings.rbacMatrix && settings.rbacMatrix.length > 0 ? settings.rbacMatrix : DEFAULT_RBAC_PERMISSIONS;
    const updated = currentMatrix.map((r) => ({ ...r, [roleKey]: turnOn }));
    const nextSettings = { ...settings, rbacMatrix: updated };
    setSettings(nextSettings);
    void persistImmediately(nextSettings, `All permissions for ${roleKey.toUpperCase()} set to ${turnOn ? "ENABLED" : "DISABLED"}.`);
  };

  // Reset RBAC Matrix to System Defaults
  const handleResetRbac = () => {
    const nextSettings = { ...settings, rbacMatrix: DEFAULT_RBAC_PERMISSIONS };
    setSettings(nextSettings);
    void persistImmediately(nextSettings, "RBAC matrix reset and saved.");
  };

  // Update Admin Role inline in Whitelist
  const handleChangeAdminRole = async (targetEmail: string, nextRole: "SUPER_ADMIN" | "ADMIN") => {
    const currentList = settings.adminPortalAccessList && settings.adminPortalAccessList.length > 0
      ? settings.adminPortalAccessList
      : DEFAULT_ADMIN_ACCESS_LIST;
    const updatedList = currentList.map((u) =>
      u.email.toLowerCase() === targetEmail.toLowerCase() ? { ...u, role: nextRole } : u
    );
    const nextSettings = { ...settings, adminPortalAccessList: updatedList };
    setSettings(nextSettings);
    await persistImmediately(nextSettings, `Updated role for ${targetEmail} to ${nextRole === "SUPER_ADMIN" ? "Super Admin" : "Admin"}.`);
  };

  // Grant Admin Portal Access to User
  const handleGrantAdminAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailClean = newAdminEmail.trim().toLowerCase();
    if (!emailClean || !emailClean.includes("@")) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    const currentList = settings.adminPortalAccessList && settings.adminPortalAccessList.length > 0
      ? settings.adminPortalAccessList
      : DEFAULT_ADMIN_ACCESS_LIST;

    const existing = currentList.find((u) => u.email.toLowerCase() === emailClean);
    if (existing) {
      showToast(`User ${emailClean} is already in the authorized admin list.`, "error");
      return;
    }

    setGrantingAdmin(true);
    try {
      const newUser: AdminAuthorizedUser = {
        email: emailClean,
        name: newAdminName.trim() || emailClean.split("@")[0],
        role: newAdminRole,
        addedAt: Date.now(),
        addedBy: adminUser.email || "Master Super Admin",
        isPrimary: false,
      };

      const updatedList = [...currentList, newUser];
      const updatedSettings = {
        ...settings,
        adminPortalAccessList: updatedList,
      };

      setSettings(updatedSettings);
      await updateAdminPlatformSettings(updatedSettings);

      setNewAdminEmail("");
      setNewAdminName("");
      setNewAdminRole("ADMIN");
      showToast(`Admin portal access successfully granted to ${emailClean}!`, "success");
    } catch (err) {
      console.error("Failed to grant admin access:", err);
      showToast("Failed to grant admin access. Please try again.", "error");
    } finally {
      setGrantingAdmin(false);
    }
  };

  // Revoke Admin Portal Access from User
  const handleRevokeAdminAccess = async (targetEmail: string) => {
    const cleanTarget = targetEmail.trim().toLowerCase();
    if (cleanTarget === "harikishorereddy9908@gmail.com" || cleanTarget === "admin@geonixa.com") {
      showToast("Root Master Super Admin accounts are permanently protected and cannot be revoked.", "error");
      return;
    }

    const currentList = settings.adminPortalAccessList && settings.adminPortalAccessList.length > 0
      ? settings.adminPortalAccessList
      : DEFAULT_ADMIN_ACCESS_LIST;

    const updatedList = currentList.filter((u) => u.email.toLowerCase() !== cleanTarget);
    const updatedSettings = {
      ...settings,
      adminPortalAccessList: updatedList,
    };

    setSettings(updatedSettings);
    try {
      await updateAdminPlatformSettings(updatedSettings);
      showToast(`Admin portal access revoked for ${cleanTarget}.`, "success");
    } catch (err) {
      console.error("Failed to revoke admin access:", err);
      showToast("Failed to update access list in database.", "error");
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await updateAdminPlatformSettings(settings);
      if (res) {
        setSettings((prev) => ({ ...prev, ...res }));
      }
      showToast("Platform settings successfully saved to MongoDB Atlas!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to save settings. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      showToast("Name cannot be empty", "error");
      return;
    }
    setProfileSaving(true);
    try {
      const updated = await updateCurrentUserProfile({ name: editName.trim(), phone: editPhone.trim() });
      setAdminUser((prev) => ({ ...prev, ...updated }));
      setEditProfileOpen(false);
      showToast("Admin profile updated successfully!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to update profile", "error");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword) {
      setPasswordError("Please enter your current password");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    setPasswordSaving(true);
    try {
      await changeCurrentUserPassword({ currentPassword, newPassword });
      setPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password updated successfully!", "success");
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : "Failed to change password");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#FAFBFD] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#FAFBFD]">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        {/* Floating Toast Notification */}
        {toast && (
          <div
            className={`fixed top-24 right-8 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold transition-all animate-in fade-in slide-in-from-top-4 ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Maintenance Mode Banner */}
        {settings.maintenanceMode && (
          <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 p-3.5 bg-amber-500/10 border border-amber-300 rounded-2xl flex items-center justify-between text-xs text-amber-900 font-bold">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
              <span>Maintenance Mode is ACTIVE. Students see: &ldquo;{settings.maintenanceNotice}&rdquo;</span>
            </div>
            <button
              onClick={() => {
                const next = { ...settings, maintenanceMode: false };
                setSettings(next);
                void persistImmediately(next, "Maintenance mode disabled.");
              }}
              className="px-2.5 py-1 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 text-[11px] cursor-pointer"
            >
              Disable
            </button>
          </div>
        )}

        <main className="p-4 sm:p-5 lg:p-6 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Navigation Tabs + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-2">
            <div className="flex items-center gap-2 overflow-x-auto">
              {[
                { id: "general", label: "General", icon: Sliders },
                { id: "roles", label: "Roles & permissions", icon: Users }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-white/85 text-[#FF5500] shadow-xs ring-1 ring-[#FFD0B8]"
                        : "text-[#64748B] hover:text-[#0F172A] hover:bg-white/60"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                onClick={() => {
                  setLoading(true);
                  loadData();
                }}
                disabled={loading}
                title="Refresh settings"
                className="p-2 bg-white/80 border border-[#E2E8F0] hover:bg-white text-[#64748B] rounded-xl shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={handleSaveSettings}
                disabled={saving || loading}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Saving..." : "Save changes"}</span>
              </button>
            </div>
          </div>

          {/* Settings Content Driven by activeTab */}
          <div className="w-full space-y-6">
              
              {/* TAB 1: GENERAL */}
              {activeTab === "general" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Platform Identity */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#FF5500]" />
                        <span>Platform Identity & Branding</span>
                      </h3>
                      <span className="text-[11px] font-bold text-slate-400">Core Configuration</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Platform Name</label>
                        <input
                          type="text"
                          value={settings.platformName || ""}
                          onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. Geonixa LMS Enterprise Edition"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Support Email</label>
                        <input
                          type="email"
                          value={settings.supportEmail || ""}
                          onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. operations@geonixa.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Support Hotline / Phone</label>
                        <input
                          type="text"
                          value={settings.supportPhone || ""}
                          onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. +1 (800) 555-0199"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Certificate Authority / Issuer Name</label>
                        <input
                          type="text"
                          value={settings.certificateIssuer || ""}
                          onChange={(e) => setSettings({ ...settings, certificateIssuer: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. GEONIXA Learning Academy"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Localization & Formats */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#FF5500]" />
                      <span>Localization & Regional Defaults</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Primary Language</label>
                        <select
                          value={settings.defaultLanguage || "English (United States)"}
                          onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        >
                          <option value="English (United States)">English (United States)</option>
                          <option value="English (United Kingdom)">English (United Kingdom)</option>
                          <option value="Hindi (India)">Hindi (India)</option>
                          <option value="Spanish (Spain)">Spanish (Spain)</option>
                          <option value="French (France)">French (France)</option>
                          <option value="German (Germany)">German (Germany)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Default Time Zone</label>
                        <select
                          value={settings.defaultTimeZone || "Eastern Time (EST)"}
                          onChange={(e) => setSettings({ ...settings, defaultTimeZone: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        >
                          <option value="Eastern Time (EST)">Eastern Time (EST, UTC-5)</option>
                          <option value="Pacific Time (PST)">Pacific Time (PST, UTC-8)</option>
                          <option value="Indian Standard Time (IST)">Indian Standard Time (IST, UTC+5:30)</option>
                          <option value="Greenwich Mean Time (GMT)">Greenwich Mean Time (GMT, UTC+0)</option>
                          <option value="Central European Time (CET)">Central European Time (CET, UTC+1)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Default Currency</label>
                        <select
                          value={settings.defaultCurrency || "USD — US Dollar"}
                          onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        >
                          <option value="USD — US Dollar">USD — US Dollar ($)</option>
                          <option value="INR — Indian Rupee (₹)">INR — Indian Rupee (₹)</option>
                          <option value="EUR — Euro (€)">EUR — Euro (€)</option>
                          <option value="GBP — British Pound (£)">GBP — British Pound (£)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Student & Academic Policies */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-[#FF5500]" />
                      <span>Academic & Enrollment Policies</span>
                    </h3>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Student Open Self-Registration</p>
                          <p className="text-[11px] text-[#64748B]">Allow learners to sign up for public accounts without requiring administrative invites.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.studentSelfRegistration ?? true}
                          onChange={(e) => {
                            const next = { ...settings, studentSelfRegistration: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, `Student self-registration ${e.target.checked ? "enabled" : "paused"}.`);
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Public Course Reviews & Ratings</p>
                          <p className="text-[11px] text-[#64748B]">Permit enrolled students to submit testimonials and star ratings on course pages.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.allowCourseReviews ?? true}
                          onChange={(e) => {
                            const next = { ...settings, allowCourseReviews: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, `Course reviews ${e.target.checked ? "enabled" : "disabled"}.`);
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Auto-Generate Completion Certificates</p>
                          <p className="text-[11px] text-[#64748B]">Automatically issue verifiable digital certificates once a learner finishes 100% of curriculum modules.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.autoIssueCertificates ?? true}
                          onChange={(e) => {
                            const next = { ...settings, autoIssueCertificates: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, `Auto-certificates ${e.target.checked ? "enabled" : "paused"}.`);
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Platform Maintenance Mode */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                          <Server className="w-4 h-4 text-amber-500" />
                          <span>Platform Maintenance Mode</span>
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">Temporarily pause student access during updates or database migrations.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.maintenanceMode || false}
                          onChange={(e) => {
                            const next = { ...settings, maintenanceMode: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, `Maintenance mode ${e.target.checked ? "activated" : "disabled"}.`);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FF5500]"></div>
                      </label>
                    </div>

                    <div className="pt-2 text-xs">
                      <label className="block text-[#64748B] font-bold mb-1">Maintenance Banner Message</label>
                      <input
                        type="text"
                        value={settings.maintenanceNotice || ""}
                        onChange={(e) => setSettings({ ...settings, maintenanceNotice: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A] focus:outline-[#FF5500]"
                        placeholder="e.g. Platform undergoing maintenance until 04:00 AM UTC"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ROLES & PERMISSIONS */}
              {activeTab === "roles" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* 1. Admin Portal User Access Management (Role-Based Whitelist) */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#FF5500]" />
                          <span>Admin Portal User Access Management</span>
                          <span className="px-2 py-0.5 rounded-full bg-orange-100 text-[#FF5500] font-black text-[10px] uppercase">
                            Whitelist Active
                          </span>
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Strict Role-Based Access Control. Only whitelisted administrators below can log in and manage the LMS Admin Portal.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-[11px]">
                        <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 font-bold flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-[#FF5500]" />
                          Master: harikishorereddy9908@gmail.com
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-800 font-bold flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-red-600" />
                          Primary: Admin@geonixa.com
                        </span>
                      </div>
                    </div>

                    {/* Grant Admin Access Form */}
                    <form onSubmit={handleGrantAdminAccess} className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                        <UserPlus className="w-4 h-4 text-[#FF5500]" />
                        <span>Grant Admin Portal Access to User</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-5">
                          <label className="block text-[11px] font-bold text-[#64748B] mb-1">User Email Address *</label>
                          <input
                            type="email"
                            required
                            value={newAdminEmail}
                            onChange={(e) => setNewAdminEmail(e.target.value)}
                            placeholder="e.g. colleague@geonixa.com"
                            className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-xs font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-[#FF5500]"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-bold text-[#64748B] mb-1">User Name (Optional)</label>
                          <input
                            type="text"
                            value={newAdminName}
                            onChange={(e) => setNewAdminName(e.target.value)}
                            placeholder="e.g. Operations Officer"
                            className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-xs font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-[#FF5500]"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-[#64748B] mb-1">Assigned Role</label>
                          <select
                            value={newAdminRole}
                            onChange={(e) => setNewAdminRole(e.target.value as "SUPER_ADMIN" | "ADMIN")}
                            className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-xs font-semibold text-[#0F172A] focus:outline-[#FF5500]"
                          >
                            <option value="ADMIN">Portal Admin</option>
                            <option value="SUPER_ADMIN">Super Administrator</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-[11px] text-[#64748B]">
                          💡 Newly authorized users will immediately be allowed through the portal authentication firewall.
                        </p>
                        <button
                          type="submit"
                          disabled={grantingAdmin}
                          className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-60 text-white text-xs font-bold rounded-lg shadow-xs transition-all flex items-center gap-1.5"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{grantingAdmin ? "Authorizing..." : "Grant Admin Access"}</span>
                        </button>
                      </div>
                    </form>

                    {/* Authorized Administrators Table */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                          Authorized Admin Portal Users ({(settings.adminPortalAccessList || DEFAULT_ADMIN_ACCESS_LIST).length})
                        </h4>
                        <div className="relative w-48">
                          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                          <input
                            type="text"
                            value={adminSearchQuery}
                            onChange={(e) => setAdminSearchQuery(e.target.value)}
                            placeholder="Filter admins..."
                            className="w-full pl-8 pr-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[11px] text-[#0F172A] focus:outline-[#FF5500]"
                          />
                        </div>
                      </div>

                      <div className="overflow-x-auto w-full text-xs border border-[#E2E8F0] rounded-xl">
                        <table className="w-full text-left min-w-[620px]">
                          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                            <tr>
                              <th className="py-2.5 px-3">Administrator</th>
                              <th className="py-2.5 px-3">Role</th>
                              <th className="py-2.5 px-3">Status</th>
                              <th className="py-2.5 px-3">Authorized By</th>
                              <th className="py-2.5 px-3 text-right">Access Control</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F1F5F9]">
                            {(settings.adminPortalAccessList || DEFAULT_ADMIN_ACCESS_LIST)
                              .filter((u) => {
                                if (!adminSearchQuery.trim()) return true;
                                const q = adminSearchQuery.toLowerCase();
                                return u.email.toLowerCase().includes(q) || (u.name || "").toLowerCase().includes(q);
                              })
                              .map((u) => {
                                const isMaster = u.email.toLowerCase() === "harikishorereddy9908@gmail.com" || u.email.toLowerCase() === "admin@geonixa.com" || u.isPrimary;
                                return (
                                  <tr key={u.email} className="hover:bg-[#F8FAFC]/80 transition-colors">
                                    <td className="py-2.5 px-3">
                                      <div className="flex items-center gap-2.5">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                          isMaster ? "bg-orange-100 text-[#FF5500]" : "bg-blue-100 text-blue-700"
                                        }`}>
                                          {(u.name || u.email).slice(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                          <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
                                            <span>{u.name || u.email.split("@")[0]}</span>
                                            {isMaster && (
                                              <span className="px-1.5 py-0.2 bg-orange-100 text-[#FF5500] font-black text-[9px] rounded">
                                                ROOT MASTER
                                              </span>
                                            )}
                                          </p>
                                          <p className="text-[11px] text-[#64748B] font-medium">{u.email}</p>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-2.5 px-3">
                                      {isMaster ? (
                                        u.role === "SUPER_ADMIN" ? (
                                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                                            <Shield className="w-3 h-3" /> Super Admin
                                          </span>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">
                                            <Shield className="w-3 h-3" /> Admin
                                          </span>
                                        )
                                      ) : (
                                        <select
                                          value={u.role}
                                          onChange={(e) => handleChangeAdminRole(u.email, e.target.value as "SUPER_ADMIN" | "ADMIN")}
                                          className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#0F172A] focus:outline-[#FF5500] cursor-pointer"
                                        >
                                          <option value="ADMIN">Admin</option>
                                          <option value="SUPER_ADMIN">Super Admin</option>
                                        </select>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                        Active
                                      </span>
                                    </td>
                                    <td className="py-2.5 px-3 text-[#64748B] text-[11px]">
                                      {u.addedBy || "Root Master"}
                                    </td>
                                    <td className="py-2.5 px-3 text-right">
                                      {isMaster ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-bold text-[11px] border border-slate-200">
                                          <Lock className="w-3 h-3 text-slate-400" />
                                          Protected
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => handleRevokeAdminAccess(u.email)}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-red-600 hover:text-white hover:bg-red-600 font-bold text-[11px] border border-red-200 hover:border-red-600 transition-all cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                          <span>Revoke</span>
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* 2. Dynamic Role-Based Access Control (RBAC) Matrix */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#FF5500]" />
                          <span>Role-Based Access Control (RBAC) Matrix</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-black text-[10px] uppercase">
                            Dynamic Interactive
                          </span>
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Fine-grained privilege governance across Super Admin, Mentor, and Student personas. Click any checkbox to enable or disable permissions.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={handleResetRbac}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                          <span>Reset Defaults</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveSettings}
                          disabled={saving}
                          className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{saving ? "Saving..." : "Save Changes"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInviteModalOpen(true)}
                          className="px-3.5 py-1.5 bg-white hover:bg-slate-50 text-[#0F172A] border border-slate-200 text-xs font-bold rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5 text-[#FF5500]" />
                          <span>Invite Mentor</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto w-full text-xs border border-[#E2E8F0] rounded-xl">
                      <table className="w-full text-left min-w-[640px]">
                        <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                          <tr>
                            <th className="py-3 px-4">System Permission</th>
                            <th className="py-3 px-3 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-extrabold text-[#0F172A]">Super Admin</span>
                                <div className="flex items-center gap-1 text-[9px] lowercase font-normal">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("admin", true)}
                                    className="text-[#FF5500] hover:underline"
                                  >
                                    All ON
                                  </button>
                                  <span>/</span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("admin", false)}
                                    className="text-slate-500 hover:underline"
                                  >
                                    All OFF
                                  </button>
                                </div>
                              </div>
                            </th>
                            <th className="py-3 px-3 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-extrabold text-[#0F172A]">Mentor</span>
                                <div className="flex items-center gap-1 text-[9px] lowercase font-normal">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("mentor", true)}
                                    className="text-purple-600 hover:underline"
                                  >
                                    All ON
                                  </button>
                                  <span>/</span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("mentor", false)}
                                    className="text-slate-500 hover:underline"
                                  >
                                    All OFF
                                  </button>
                                </div>
                              </div>
                            </th>
                            <th className="py-3 px-3 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-extrabold text-[#0F172A]">Student</span>
                                <div className="flex items-center gap-1 text-[9px] lowercase font-normal">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("student", true)}
                                    className="text-blue-600 hover:underline"
                                  >
                                    All ON
                                  </button>
                                  <span>/</span>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAllForRole("student", false)}
                                    className="text-slate-500 hover:underline"
                                  >
                                    All OFF
                                  </button>
                                </div>
                              </div>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9]">
                          {(settings.rbacMatrix && settings.rbacMatrix.length > 0 ? settings.rbacMatrix : DEFAULT_RBAC_PERMISSIONS).map((r) => (
                            <tr key={r.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                              <td className="py-3 px-4">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-[#0F172A]">{r.perm}</span>
                                    {r.category && (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold text-[10px]">
                                        {r.category}
                                      </span>
                                    )}
                                  </div>
                                  {r.description && (
                                    <p className="text-[11px] text-[#64748B]">{r.description}</p>
                                  )}
                                </div>
                              </td>

                              {/* Super Admin Interactive Checkbox */}
                              <td className="py-3 px-3 text-center">
                                <label className="inline-flex items-center justify-center p-1.5 rounded-xl cursor-pointer hover:bg-orange-50 transition-all group">
                                  <input
                                    type="checkbox"
                                    checked={r.admin}
                                    onChange={() => handleTogglePermission(r.id, "admin")}
                                    className="sr-only peer"
                                  />
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all border ${
                                    r.admin
                                      ? "bg-[#FF5500] border-[#FF5500] text-white shadow-xs"
                                      : "bg-white border-[#CBD5E1] text-transparent hover:border-[#FF5500]"
                                  }`}>
                                    <Check className={`w-4 h-4 stroke-[3] transition-transform ${r.admin ? "scale-100" : "scale-0"}`} />
                                  </div>
                                </label>
                              </td>

                              {/* Mentor Interactive Checkbox */}
                              <td className="py-3 px-3 text-center">
                                <label className="inline-flex items-center justify-center p-1.5 rounded-xl cursor-pointer hover:bg-purple-50 transition-all group">
                                  <input
                                    type="checkbox"
                                    checked={r.mentor}
                                    onChange={() => handleTogglePermission(r.id, "mentor")}
                                    className="sr-only peer"
                                  />
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all border ${
                                    r.mentor
                                      ? "bg-purple-600 border-purple-600 text-white shadow-xs"
                                      : "bg-white border-[#CBD5E1] text-transparent hover:border-purple-600"
                                  }`}>
                                    <Check className={`w-4 h-4 stroke-[3] transition-transform ${r.mentor ? "scale-100" : "scale-0"}`} />
                                  </div>
                                </label>
                              </td>

                              {/* Student Interactive Checkbox */}
                              <td className="py-3 px-3 text-center">
                                <label className="inline-flex items-center justify-center p-1.5 rounded-xl cursor-pointer hover:bg-blue-50 transition-all group">
                                  <input
                                    type="checkbox"
                                    checked={r.student}
                                    onChange={() => handleTogglePermission(r.id, "student")}
                                    className="sr-only peer"
                                  />
                                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all border ${
                                    r.student
                                      ? "bg-blue-600 border-blue-600 text-white shadow-xs"
                                      : "bg-white border-[#CBD5E1] text-transparent hover:border-blue-600"
                                  }`}>
                                    <Check className={`w-4 h-4 stroke-[3] transition-transform ${r.student ? "scale-100" : "scale-0"}`} />
                                  </div>
                                </label>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Mentor Governance Rules */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Onboarding & Content Safeguards</h3>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Mentor Signup: Admin Invitation Only</p>
                          <p className="text-[11px] text-[#64748B]">New mentors require an explicit invitation issued by Super Admin. Self-registration is prevented.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.mentorSignupAdminOnly ?? true}
                          onChange={(e) => {
                            const next = { ...settings, mentorSignupAdminOnly: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, "Mentor signup rule saved.");
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Mentor Identity Verification (KYC) Required</p>
                          <p className="text-[11px] text-[#64748B]">Review instructor credentials and official ID before granting course publishing permissions.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.mentorApprovalRequired ?? true}
                          onChange={(e) => {
                            const next = { ...settings, mentorApprovalRequired: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, "Mentor KYC rule saved.");
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Course Publication Administrative Review</p>
                          <p className="text-[11px] text-[#64748B]">All newly drafted courses or modules must be approved by an administrator before appearing in catalog.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.coursePublicationReviewRequired ?? true}
                          onChange={(e) => {
                            const next = { ...settings, coursePublicationReviewRequired: e.target.checked };
                            setSettings(next);
                            void persistImmediately(next, "Course publication rule saved.");
                          }}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

          </div>
        </main>
        </div>
      </div>

      {/* MODAL 1: Edit Profile */}
      {editProfileOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Edit Admin Profile</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Update your display identity and phone number.</p>
              </div>
              <button onClick={() => setEditProfileOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[#64748B] font-bold mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  value={adminUser.email || ""}
                  disabled
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-[#E2E8F0] rounded-xl font-semibold text-slate-500 cursor-not-allowed"
                />
                <p className="text-[10px] text-slate-400 mt-1">Email changes require root system credentials.</p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditProfileOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold rounded-xl disabled:opacity-50"
                >
                  {profileSaving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Change Password */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Change Admin Password</h3>
                <p className="text-xs text-[#64748B] mt-0.5">Safeguard your administrator access with a strong password.</p>
              </div>
              <button onClick={() => setPasswordModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="p-6 space-y-4 text-xs">
              {passwordError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold rounded-xl disabled:opacity-50"
                >
                  {passwordSaving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* External Reusable Modals */}
      <GrantMentorInviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onSuccess={() => {
          showToast("Mentor invitation granted and notification dispatched!", "success");
        }}
      />
    </div>
  );
}
