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
  { id: "p1", perm: "Manage platform settings & security", description: "Configure system parameters, RBAC matrix, and admin portal access", category: "System Administration", admin: true, mentor: false, student: false },
  { id: "p2", perm: "Approve user KYC & grant mentor access", description: "Review instructor credentials, approve KYC, and send mentor invitations", category: "User Governance", admin: true, mentor: false, student: false },
  { id: "p3", perm: "Upload video media to Google Drive", description: "Publish class recordings and manage video media assets", category: "Media & Storage", admin: true, mentor: true, student: false },
  { id: "p4", perm: "Publish new courses & curriculum updates", description: "Create course syllabi, assign modules, and push live curriculum", category: "Course Operations", admin: true, mentor: false, student: false },
  { id: "p5", perm: "Create & grade batch exams / assignments", description: "Design question papers, assess submissions, and publish marks", category: "Examinations", admin: true, mentor: true, student: false },
  { id: "p6", perm: "Publish monthly learner progress reports", description: "Generate performance scorecards and publish monthly progress metrics", category: "Analytics & Reporting", admin: true, mentor: true, student: false },
  { id: "p7", perm: "Resolve support & grievance tickets", description: "Respond to student inquiries and resolve technical tickets", category: "Support Helpdesk", admin: true, mentor: true, student: false },
  { id: "p8", perm: "Enroll in courses & watch video lectures", description: "Access enrolled course materials, video streams, and class notes", category: "Learner Portal", admin: true, mentor: true, student: true },
  { id: "p9", perm: "Submit project deliverables & quizzes", description: "Submit assignments, project deliverables, and exam responses", category: "Learner Portal", admin: true, mentor: false, student: true },
];

function normalizeRbacMatrix(rawMatrix?: RbacPermissionRule[]): RbacPermissionRule[] {
  const byId = new Map<string, RbacPermissionRule>();
  if (Array.isArray(rawMatrix)) {
    rawMatrix.forEach((item) => {
      if (item && typeof item.id === "string") byId.set(item.id, item);
    });
  }
  return DEFAULT_RBAC_PERMISSIONS.map((canonical) => {
    const saved = byId.get(canonical.id);
    return {
      ...canonical,
      admin: canonical.id === "p1" ? true : (typeof saved?.admin === "boolean" ? saved.admin : canonical.admin),
      mentor: typeof saved?.mentor === "boolean" ? saved.mentor : canonical.mentor,
      student: typeof saved?.student === "boolean" ? saved.student : canonical.student,
    };
  });
}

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
  certificateIssuer?: string;
  studentSelfRegistration?: boolean;
  allowCourseReviews?: boolean;
  autoIssueCertificates?: boolean;
  maintenanceMode?: boolean;
  maintenanceNotice?: string;

  // Roles & Permissions & Access Whitelist
  rbacMatrix?: RbacPermissionRule[];
  adminPortalAccessList?: AdminAuthorizedUser[];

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
    certificateIssuer: "GEONIXA Learning Academy",
    studentSelfRegistration: true,
    allowCourseReviews: true,
    autoIssueCertificates: true,
    maintenanceMode: false,
    maintenanceNotice: "The platform is undergoing scheduled maintenance. Please check back shortly.",
    rbacMatrix: DEFAULT_RBAC_PERMISSIONS,
    adminPortalAccessList: DEFAULT_ADMIN_ACCESS_LIST,
  });

  const [adminUser, setAdminUser] = useState<AdminProfile>({
    name: "Alexander Mercer",
    email: "operations@geonixa.com",
    role: "SUPER_ADMIN",
    phone: "+1 (800) 555-0199"
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncState, setSyncState] = useState<"synced" | "saving" | "error">("synced");
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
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

  const broadcastSettingsUpdate = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("geonixa-settings-updated", String(Date.now()));
      if ("BroadcastChannel" in window) {
        const ch = new BroadcastChannel("geonixa-settings");
        ch.postMessage({ type: "UPDATED", at: Date.now() });
        ch.close();
      }
    } catch {
      // ignore
    }
  }, []);

  const loadData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [settingsRes, userRes] = await Promise.allSettled([
        getAdminPlatformSettings(),
        getCurrentUserProfile()
      ]);
      if (settingsRes.status === "fulfilled" && settingsRes.value) {
        setSettings((prev) => ({
          ...prev,
          ...settingsRes.value,
          rbacMatrix: normalizeRbacMatrix(settingsRes.value.rbacMatrix),
          adminPortalAccessList: (settingsRes.value.adminPortalAccessList && settingsRes.value.adminPortalAccessList.length > 0)
            ? settingsRes.value.adminPortalAccessList
            : (prev.adminPortalAccessList && prev.adminPortalAccessList.length > 0 ? prev.adminPortalAccessList : DEFAULT_ADMIN_ACCESS_LIST),
        }));
        setSyncState("synced");
        setLastSyncedAt(settingsRes.value.updatedAt || Date.now());
      }
      if (userRes.status === "fulfilled" && userRes.value) {
        setAdminUser(userRes.value);
        setEditName(userRes.value.name || "");
        setEditPhone(userRes.value.phone || "");
      }
    } catch (err) {
      console.error("Error loading settings:", err);
      setSyncState("error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Live multi-tab sync so settings stay current across open admin tabs
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === "geonixa-settings-updated") loadData(true);
    };
    window.addEventListener("storage", onStorage);
    let ch: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      ch = new BroadcastChannel("geonixa-settings");
      ch.onmessage = () => loadData(true);
    }
    return () => {
      window.removeEventListener("storage", onStorage);
      ch?.close();
    };
  }, [loadData]);

  const persistPatch = useCallback(async (patch: Partial<PlatformSettings>, toastMsg?: string) => {
    setSyncState("saving");
    try {
      const saved = await updateAdminPlatformSettings(patch);
      if (saved) {
        setSettings((prev) => ({
          ...prev,
          ...saved,
          rbacMatrix: normalizeRbacMatrix(saved.rbacMatrix),
        }));
      }
      setSyncState("synced");
      setLastSyncedAt(Date.now());
      broadcastSettingsUpdate();
      if (toastMsg) showToast(toastMsg, "success");
    } catch (err) {
      console.error("Failed to auto-save settings:", err);
      setSyncState("error");
      showToast("Failed to save change to database.", "error");
    }
  }, [broadcastSettingsUpdate, showToast]);

  // RBAC Dynamic Permission Toggle (functional update + instant partial DB sync)
  const handleTogglePermission = (permId: string, roleKey: "admin" | "mentor" | "student") => {
    if (permId === "p1" && roleKey === "admin") {
      showToast("Super Admin platform management permission cannot be disabled.", "error");
      return;
    }
    setSettings((prev) => {
      const currentMatrix = normalizeRbacMatrix(prev.rbacMatrix);
      const updated = currentMatrix.map((r) => (r.id === permId ? { ...r, [roleKey]: !r[roleKey] } : r));
      void persistPatch({ rbacMatrix: updated });
      return { ...prev, rbacMatrix: updated };
    });
  };

  // RBAC Toggle All Permissions for a Role Column
  const handleToggleAllForRole = (roleKey: "admin" | "mentor" | "student", turnOn: boolean) => {
    setSettings((prev) => {
      const currentMatrix = normalizeRbacMatrix(prev.rbacMatrix);
      const updated = currentMatrix.map((r) => ({
        ...r,
        [roleKey]: roleKey === "admin" && r.id === "p1" ? true : turnOn,
      }));
      void persistPatch(
        { rbacMatrix: updated },
        `All ${roleKey.toUpperCase()} permissions ${turnOn ? "enabled" : "disabled"} and applied live.`
      );
      return { ...prev, rbacMatrix: updated };
    });
  };

  // Reset RBAC Matrix to System Defaults
  const handleResetRbac = () => {
    setSettings((prev) => ({ ...prev, rbacMatrix: DEFAULT_RBAC_PERMISSIONS }));
    void persistPatch({ rbacMatrix: DEFAULT_RBAC_PERMISSIONS }, "RBAC matrix reset and saved live.");
  };

  // Update Admin Role inline in Whitelist
  const handleChangeAdminRole = async (targetEmail: string, nextRole: "SUPER_ADMIN" | "ADMIN") => {
    const currentList = settings.adminPortalAccessList && settings.adminPortalAccessList.length > 0
      ? settings.adminPortalAccessList
      : DEFAULT_ADMIN_ACCESS_LIST;
    const updatedList = currentList.map((u) =>
      u.email.toLowerCase() === targetEmail.toLowerCase() ? { ...u, role: nextRole } : u
    );
    setSettings((prev) => ({ ...prev, adminPortalAccessList: updatedList }));
    await persistPatch(
      { adminPortalAccessList: updatedList },
      `Updated role for ${targetEmail} to ${nextRole === "SUPER_ADMIN" ? "Super Admin" : "Admin"}.`
    );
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
      setSettings((prev) => ({ ...prev, adminPortalAccessList: updatedList }));
      await persistPatch({ adminPortalAccessList: updatedList }, `Admin portal access successfully granted to ${emailClean}!`);

      setNewAdminEmail("");
      setNewAdminName("");
      setNewAdminRole("ADMIN");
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
    setSettings((prev) => ({ ...prev, adminPortalAccessList: updatedList }));
    await persistPatch({ adminPortalAccessList: updatedList }, `Admin portal access revoked for ${cleanTarget}.`);
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setSyncState("saving");
    try {
      const cleanPayload: PlatformSettings = {
        platformName: settings.platformName,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        certificateIssuer: settings.certificateIssuer,
        studentSelfRegistration: settings.studentSelfRegistration ?? true,
        allowCourseReviews: settings.allowCourseReviews ?? true,
        autoIssueCertificates: settings.autoIssueCertificates ?? true,
        maintenanceMode: settings.maintenanceMode ?? false,
        maintenanceNotice: settings.maintenanceNotice,
        rbacMatrix: normalizeRbacMatrix(settings.rbacMatrix),
        adminPortalAccessList: settings.adminPortalAccessList || DEFAULT_ADMIN_ACCESS_LIST,
      };
      const res = await updateAdminPlatformSettings(cleanPayload);
      if (res) {
        setSettings((prev) => ({
          ...prev,
          ...res,
          rbacMatrix: normalizeRbacMatrix(res.rbacMatrix),
        }));
      }
      setSyncState("synced");
      setLastSyncedAt(Date.now());
      broadcastSettingsUpdate();
      showToast("Platform settings saved and synced live across all portals!", "success");
    } catch (err) {
      console.error(err);
      setSyncState("error");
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
                setSettings((prev) => ({ ...prev, maintenanceMode: false }));
                void persistPatch({ maintenanceMode: false }, "Maintenance mode disabled.");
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

            <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  syncState === "saving"
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : syncState === "error"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    syncState === "saving"
                      ? "bg-amber-500 animate-pulse"
                      : syncState === "error"
                      ? "bg-rose-500"
                      : "bg-emerald-500"
                  }`}
                />
                <span>
                  {syncState === "saving"
                    ? "Syncing..."
                    : syncState === "error"
                    ? "Sync error"
                    : lastSyncedAt
                    ? "Live DB Synced"
                    : "Live"}
                </span>
              </span>
              <button
                onClick={() => loadData(false)}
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
                      <span className="text-[11px] font-bold text-slate-400">Auto-saves on blur</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Platform Name</label>
                        <input
                          type="text"
                          value={settings.platformName || ""}
                          onChange={(e) => setSettings((prev) => ({ ...prev, platformName: e.target.value }))}
                          onBlur={(e) => void persistPatch({ platformName: e.target.value.trim() || "Geonixa LMS Enterprise Edition" })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. Geonixa LMS Enterprise Edition"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Support Email</label>
                        <input
                          type="email"
                          value={settings.supportEmail || ""}
                          onChange={(e) => setSettings((prev) => ({ ...prev, supportEmail: e.target.value }))}
                          onBlur={(e) => void persistPatch({ supportEmail: e.target.value.trim() })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. operations@geonixa.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Support Hotline / Phone</label>
                        <input
                          type="text"
                          value={settings.supportPhone || ""}
                          onChange={(e) => setSettings((prev) => ({ ...prev, supportPhone: e.target.value }))}
                          onBlur={(e) => void persistPatch({ supportPhone: e.target.value.trim() })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. +1 (800) 555-0199"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Certificate Authority / Issuer Name</label>
                        <input
                          type="text"
                          value={settings.certificateIssuer || ""}
                          onChange={(e) => setSettings((prev) => ({ ...prev, certificateIssuer: e.target.value }))}
                          onBlur={(e) => void persistPatch({ certificateIssuer: e.target.value.trim() || "GEONIXA Learning Academy" })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. GEONIXA Learning Academy"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Student & Academic Policies */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#FF5500]" />
                        <span>Live Enrollment & Portal Policies</span>
                      </h3>
                      <span className="text-[11px] font-bold text-emerald-600">Enforced in real time</span>
                    </div>

                    <div className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-xl overflow-hidden text-xs">
                      <label className="flex items-center justify-between p-4 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer">
                        <div>
                          <p className="font-bold text-[#0F172A]">Student Open Self-Registration</p>
                          <p className="text-[11px] text-[#64748B]">Controls public student sign-up on `/signup` and `/api/auth/register`.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.studentSelfRegistration ?? true}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSettings((prev) => ({ ...prev, studentSelfRegistration: checked }));
                            void persistPatch({ studentSelfRegistration: checked }, `Student self-registration ${checked ? "enabled" : "paused"}.`);
                          }}
                          className="w-4 h-4 rounded accent-black cursor-pointer"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer">
                        <div>
                          <p className="font-bold text-[#0F172A]">Public Course Reviews & Ratings</p>
                          <p className="text-[11px] text-[#64748B]">Controls whether students can submit ratings on `/student/courses` and `/api/student/courses/[id]/rating`.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.allowCourseReviews ?? true}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSettings((prev) => ({ ...prev, allowCourseReviews: checked }));
                            void persistPatch({ allowCourseReviews: checked }, `Course reviews ${checked ? "enabled" : "disabled"}.`);
                          }}
                          className="w-4 h-4 rounded accent-black cursor-pointer"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer">
                        <div>
                          <p className="font-bold text-[#0F172A]">Auto-Generate Completion Certificates</p>
                          <p className="text-[11px] text-[#64748B]">Controls automated certificate issuance on `/student/certificates`.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.autoIssueCertificates ?? true}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSettings((prev) => ({ ...prev, autoIssueCertificates: checked }));
                            void persistPatch({ autoIssueCertificates: checked }, `Auto-certificates ${checked ? "enabled" : "paused"}.`);
                          }}
                          className="w-4 h-4 rounded accent-black cursor-pointer"
                        />
                      </label>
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
                        <p className="text-xs text-[#64748B] mt-0.5">Immediately pauses student portal access and displays the notice below in real time.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.maintenanceMode || false}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSettings((prev) => ({ ...prev, maintenanceMode: checked }));
                            void persistPatch({ maintenanceMode: checked }, `Maintenance mode ${checked ? "activated" : "disabled"}.`);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-black"></div>
                      </label>
                    </div>

                    <div className="pt-2 text-xs">
                      <label className="block text-[#64748B] font-bold mb-1">Maintenance Banner Message</label>
                      <input
                        type="text"
                        value={settings.maintenanceNotice || ""}
                        onChange={(e) => setSettings((prev) => ({ ...prev, maintenanceNotice: e.target.value }))}
                        onBlur={(e) => void persistPatch({ maintenanceNotice: e.target.value.trim() || "The platform is undergoing scheduled maintenance. Please check back shortly." })}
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
                          {normalizeRbacMatrix(settings.rbacMatrix).map((r) => (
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
                                <label className={`inline-flex items-center justify-center p-1.5 rounded-xl transition-all group ${r.id === "p1" ? "opacity-75 cursor-not-allowed" : "cursor-pointer hover:bg-orange-50"}`}>
                                  <input
                                    type="checkbox"
                                    checked={r.admin}
                                    disabled={r.id === "p1"}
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
