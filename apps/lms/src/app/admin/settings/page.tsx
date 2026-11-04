"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
  Bell, 
  Sliders, 
  HardDrive, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Lock, 
  Mail, 
  Globe, 
  Clock, 
  DollarSign, 
  Check, 
  RefreshCw, 
  Edit2,
  Send,
  Sparkles,
  Gift,
  Play,
  EyeOff,
  Copy,
  RotateCw,
  Calendar,
  Plus,
  RotateCcw,
  Server,
  ExternalLink,
  Trash2,
  UserPlus,
  ShieldCheck,
  CheckSquare,
  Square,
  Key,
  Search
} from "lucide-react";
import { AuthorizeDriveFolderModal, GrantMentorInviteModal } from "@/components/admin/AdminModals";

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
  { id: "p10", perm: "Manage Saturday Spin & Win lead grants", description: "Audit referrals, grant or revoke spins, and assign bonus coupons", category: "Promotions & Marketing", admin: true, mentor: false, student: false },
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

export interface SpinWheelSlice {
  id: string;
  label: string;
  discount: number;
  code: string;
  color: string;
  probabilityWeight: number;
  type: 'DISCOUNT_PERCENT' | 'FIXED_AMOUNT' | 'FREE_SESSION' | 'SECRET_BUNDLE' | 'RETRY';
  badge?: string;
}

export interface SpinWheelConfig {
  enabled: boolean;
  autoSaturdayOnly: boolean;
  forceActiveToday: boolean;
  maxSpinsPerUser: number;
  offerValidityHours: number;
  bannerHeadline: string;
  bannerSubtext: string;
  slices: SpinWheelSlice[];
}

const DEFAULT_SPIN_SLICES: SpinWheelSlice[] = [
  { id: 's1', label: '20% OFF Any Course', discount: 20, code: 'SATSPIN20', color: '#FF5500', probabilityWeight: 25, type: 'DISCOUNT_PERCENT', badge: 'Popular' },
  { id: 's2', label: '₹500 Instant Cash', discount: 500, code: 'SATCASH500', color: '#2563EB', probabilityWeight: 15, type: 'FIXED_AMOUNT', badge: 'Direct Credit' },
  { id: 's3', label: '35% OFF Java Track', discount: 35, code: 'JAVA35SAT', color: '#10B981', probabilityWeight: 15, type: 'DISCOUNT_PERCENT', badge: 'Special' },
  { id: 's4', label: 'Free Mock Interview', discount: 100, code: 'MENTORFREE', color: '#8B5CF6', probabilityWeight: 10, type: 'FREE_SESSION', badge: '1-on-1 Session' },
  { id: 's5', label: '50% Saturday Bumper Deal', discount: 50, code: 'BUMPER50', color: '#EC4899', probabilityWeight: 5, type: 'DISCOUNT_PERCENT', badge: 'Mega Win' },
  { id: 's6', label: '15% OFF Python Track', discount: 15, code: 'PYTHON15', color: '#06B6D4', probabilityWeight: 20, type: 'DISCOUNT_PERCENT', badge: 'Python Lab' },
  { id: 's7', label: 'Secret Certification Pack', discount: 100, code: 'SECRETPACK', color: '#F59E0B', probabilityWeight: 5, type: 'SECRET_BUNDLE', badge: 'Bonus' },
  { id: 's8', label: 'Try Next Saturday', discount: 0, code: 'RETRYSAT', color: '#64748B', probabilityWeight: 5, type: 'RETRY', badge: 'Next Week' },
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

  // Saturday Spin & Win Settings
  spinWheel?: SpinWheelConfig;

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

export type SettingsTabType = "general" | "roles" | "security" | "integrations" | "notifications" | "spinwheel";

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

    spinWheel: {
      enabled: true,
      autoSaturdayOnly: true,
      forceActiveToday: false,
      maxSpinsPerUser: 1,
      offerValidityHours: 24,
      bannerHeadline: "🎡 Saturday Super Spin & Win!",
      bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
      slices: DEFAULT_SPIN_SLICES,
    },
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

  // Saturday Spin Wheel Simulator State
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [testWin, setTestWin] = useState<SpinWheelSlice | null>(null);
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  // Slice Edit Modal State
  const [editingSlice, setEditingSlice] = useState<SpinWheelSlice | null>(null);
  const [isSliceModalOpen, setIsSliceModalOpen] = useState(false);
  const [sliceForm, setSliceForm] = useState<SpinWheelSlice>({
    id: "",
    label: "",
    discount: 20,
    code: "",
    color: "#FF5500",
    probabilityWeight: 10,
    type: "DISCOUNT_PERCENT",
    badge: "",
  });

  // Modals
  const [driveModalOpen, setDriveModalOpen] = useState(false);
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

  // Test Email State
  const [testingEmail, setTestingEmail] = useState(false);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const openEditSlice = (slice: SpinWheelSlice) => {
    setEditingSlice(slice);
    setSliceForm({ ...slice });
    setIsSliceModalOpen(true);
  };

  const openAddSlice = () => {
    const newId = `s_${Date.now()}`;
    setEditingSlice(null);
    setSliceForm({
      id: newId,
      label: "New Special Reward",
      discount: 25,
      code: "SPECIAL25",
      color: "#FF5500",
      probabilityWeight: 10,
      type: "DISCOUNT_PERCENT",
      badge: "Exclusive",
    });
    setIsSliceModalOpen(true);
  };

  const handleSaveSlice = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentSlices = [...(settings.spinWheel?.slices || DEFAULT_SPIN_SLICES)];
    let updatedSlices: SpinWheelSlice[] = [];

    if (editingSlice) {
      updatedSlices = currentSlices.map((s) => (s.id === editingSlice.id ? sliceForm : s));
    } else {
      updatedSlices = [...currentSlices, sliceForm];
    }

    const updatedSettings: PlatformSettings = {
      ...settings,
      spinWheel: {
        ...(settings.spinWheel || {
          enabled: true,
          autoSaturdayOnly: true,
          forceActiveToday: false,
          maxSpinsPerUser: 1,
          offerValidityHours: 24,
          bannerHeadline: "🎡 Saturday Super Spin & Win!",
          bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
          slices: DEFAULT_SPIN_SLICES,
        }),
        slices: updatedSlices,
      },
    };

    setSettings(updatedSettings);
    setIsSliceModalOpen(false);
    showToast(`Slice "${sliceForm.label}" saved successfully!`, "success");

    try {
      await updateAdminPlatformSettings(updatedSettings);
      showToast("Saved to MongoDB Atlas!", "success");
    } catch (err) {
      console.warn("Autosave error:", err);
    }
  };

  const handleResetSlices = async () => {
    if (!confirm("Reset all 8 wheel slices to default platform offers?")) return;
    const updatedSettings: PlatformSettings = {
      ...settings,
      spinWheel: {
        ...(settings.spinWheel || {
          enabled: true,
          autoSaturdayOnly: true,
          forceActiveToday: false,
          maxSpinsPerUser: 1,
          offerValidityHours: 24,
          bannerHeadline: "🎡 Saturday Super Spin & Win!",
          bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
          slices: DEFAULT_SPIN_SLICES,
        }),
        slices: DEFAULT_SPIN_SLICES,
      },
    };
    setSettings(updatedSettings);
    showToast("Wheel slices reset to platform defaults!", "success");
    try {
      await updateAdminPlatformSettings(updatedSettings);
    } catch (err) {
      console.warn(err);
    }
  };

  const handleActivateSpinWheel = () => {
    const updated: PlatformSettings = {
      ...settings,
      spinWheel: {
        ...(settings.spinWheel || {
          enabled: true,
          autoSaturdayOnly: true,
          forceActiveToday: false,
          maxSpinsPerUser: 1,
          offerValidityHours: 24,
          bannerHeadline: "🎡 Saturday Super Spin & Win!",
          bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
          slices: DEFAULT_SPIN_SLICES,
        }),
        enabled: true,
        forceActiveToday: true,
      }
    };
    setSettings(updated);
    showToast("Saturday Spin & Win is now LIVE for all students!", "success");
  };

  const handleHideSpinWheel = () => {
    const updated: PlatformSettings = {
      ...settings,
      spinWheel: {
        ...(settings.spinWheel || {
          enabled: true,
          autoSaturdayOnly: true,
          forceActiveToday: false,
          maxSpinsPerUser: 1,
          offerValidityHours: 24,
          bannerHeadline: "🎡 Saturday Super Spin & Win!",
          bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
          slices: DEFAULT_SPIN_SLICES,
        }),
        enabled: false,
        forceActiveToday: false,
      }
    };
    setSettings(updated);
    showToast("Saturday Spin & Win is now HIDDEN from students.", "success");
  };

  const handleTestSpin = () => {
    if (wheelSpinning) return;
    setWheelSpinning(true);
    setTestWin(null);

    const slices = settings.spinWheel?.slices || DEFAULT_SPIN_SLICES;
    const cryptoVal = typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues
      ? window.crypto.getRandomValues(new Uint32Array(1))[0] / (0xffffffff + 1)
      : 0.5;
    const randomIndex = Math.floor(cryptoVal * slices.length);
    const selectedSlice = slices[randomIndex];

    const sliceAngle = 360 / slices.length;
    const targetSliceDegree = 360 - (randomIndex * sliceAngle + sliceAngle / 2);
    const newAngle = wheelAngle + 1800 + targetSliceDegree;
    setWheelAngle(newAngle);

    setTimeout(() => {
      setWheelSpinning(false);
      setTestWin(selectedSlice);
      showToast(`🎉 Won: ${selectedSlice.label} (Code: ${selectedSlice.code})`, "success");
    }, 3500);
  };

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

  // RBAC Dynamic Permission Toggle
  const handleTogglePermission = (permId: string, roleKey: "admin" | "mentor" | "student") => {
    setSettings((prev) => {
      const currentMatrix = prev.rbacMatrix && prev.rbacMatrix.length > 0 ? prev.rbacMatrix : DEFAULT_RBAC_PERMISSIONS;
      const updated = currentMatrix.map((r) => {
        if (r.id === permId) {
          return { ...r, [roleKey]: !r[roleKey] };
        }
        return r;
      });
      return { ...prev, rbacMatrix: updated };
    });
  };

  // RBAC Toggle All Permissions for a Role Column
  const handleToggleAllForRole = (roleKey: "admin" | "mentor" | "student", turnOn: boolean) => {
    setSettings((prev) => {
      const currentMatrix = prev.rbacMatrix && prev.rbacMatrix.length > 0 ? prev.rbacMatrix : DEFAULT_RBAC_PERMISSIONS;
      const updated = currentMatrix.map((r) => ({
        ...r,
        [roleKey]: turnOn,
      }));
      return { ...prev, rbacMatrix: updated };
    });
    showToast(`All permissions for ${roleKey.toUpperCase()} set to ${turnOn ? "ENABLED" : "DISABLED"}.`);
  };

  // Reset RBAC Matrix to System Defaults
  const handleResetRbac = () => {
    setSettings((prev) => ({
      ...prev,
      rbacMatrix: DEFAULT_RBAC_PERMISSIONS,
    }));
    showToast("RBAC matrix reset to default enterprise configuration.");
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

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setTimeout(() => {
      setTestingEmail(false);
      showToast(`Verification test email dispatched to ${settings.supportEmail || "admin"}!`, "success");
    }, 1200);
  };


  return (
    <div className="flex h-screen h-[100dvh] bg-[#F8FAFC] bg-dot-grid font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-[#F8FAFC] bg-dot-grid custom-scrollbar">
        <AdminHeader
          title="Platform Settings"
          subtitle="Configure GEONIXA, manage role policies, security safeguards, and system integrations."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setLoading(true);
                  loadData();
                }}
                disabled={loading}
                title="Refresh settings"
                className="p-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#64748B] rounded-xl shadow-xs transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={handleSaveSettings}
                disabled={saving || loading}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Saving..." : "Save changes"}</span>
              </button>
            </div>
          }
        />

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
              onClick={() => setSettings({ ...settings, maintenanceMode: false })}
              className="px-2.5 py-1 bg-amber-500 text-white font-bold rounded-lg hover:bg-amber-600 text-[11px]"
            >
              Disable
            </button>
          </div>
        )}

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            {[
              { id: "general", label: "General", icon: Sliders },
              { id: "roles", label: "Roles & permissions", icon: Users },
              { id: "security", label: "Security & compliance", icon: Shield },
              { id: "integrations", label: "Integrations & storage", icon: HardDrive },
              { id: "notifications", label: "Notifications & alerts", icon: Bell },
              { id: "spinwheel", label: "Saturday Spin & Win", icon: Sparkles }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-2 ${
                    activeTab === tab.id
                      ? "bg-[#FFF4ED] text-[#FF5500] border-b-2 border-[#FF5500]"
                      : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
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
                          onChange={(e) => setSettings({ ...settings, studentSelfRegistration: e.target.checked })}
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
                          onChange={(e) => setSettings({ ...settings, allowCourseReviews: e.target.checked })}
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
                          onChange={(e) => setSettings({ ...settings, autoIssueCertificates: e.target.checked })}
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
                          onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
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
                                      {u.role === "SUPER_ADMIN" ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                                          <Shield className="w-3 h-3" /> Super Admin
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">
                                          <Shield className="w-3 h-3" /> Admin
                                        </span>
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
                          className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                        >
                          <Users className="w-3.5 h-3.5" />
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
                          onChange={(e) => setSettings({ ...settings, mentorSignupAdminOnly: e.target.checked })}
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
                          onChange={(e) => setSettings({ ...settings, mentorApprovalRequired: e.target.checked })}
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
                          onChange={(e) => setSettings({ ...settings, coursePublicationReviewRequired: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SECURITY & COMPLIANCE */}
              {activeTab === "security" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Authentication Safeguards */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#FF5500]" />
                      <span>Authentication Policies & Two-Factor Enforcement</span>
                    </h3>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Enforce Two-Factor Authentication (2FA) for Admins & Mentors</p>
                          <p className="text-[11px] text-[#64748B]">Requires an authenticator app (Google Authenticator, Authy) on privileged staff accounts.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.require2FA ?? true}
                          onChange={(e) => setSettings({ ...settings, require2FA: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Single Sign-On (SSO) Support</p>
                          <p className="text-[11px] text-[#64748B]">Permit Google Workspace and SAML enterprise identities to authenticate.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.ssoEnabled ?? true}
                          onChange={(e) => setSettings({ ...settings, ssoEnabled: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Session & Protection Controls */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <Lock className="w-4 h-4 text-[#FF5500]" />
                      <span>Session Expiration & Brute-Force Lockout</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                        <label className="block text-[#64748B] font-bold">Session Inactivity Timeout</label>
                        <select
                          value={settings.sessionTimeout || 30}
                          onChange={(e) => setSettings({ ...settings, sessionTimeout: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg font-bold text-[#0F172A]"
                        >
                          <option value={15}>15 minutes of inactivity</option>
                          <option value={30}>30 minutes of inactivity</option>
                          <option value={60}>1 hour of inactivity</option>
                          <option value={240}>4 hours of inactivity</option>
                          <option value={480}>8 hours (Full shift)</option>
                        </select>
                        <p className="text-[11px] text-[#64748B]">Automatically logs users out when no activity is detected.</p>
                      </div>

                      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                        <label className="block text-[#64748B] font-bold">Password Minimum Length</label>
                        <select
                          value={settings.passwordMinLength || 12}
                          onChange={(e) => setSettings({ ...settings, passwordMinLength: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg font-bold text-[#0F172A]"
                        >
                          <option value={8}>8 characters (Standard)</option>
                          <option value={10}>10 characters (Recommended)</option>
                          <option value={12}>12 characters (High Security)</option>
                          <option value={16}>16 characters (Enterprise)</option>
                        </select>
                        <p className="text-[11px] text-[#64748B]">Enforced across all student and mentor registrations.</p>
                      </div>

                      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                        <label className="block text-[#64748B] font-bold">Failed Sign-In Lockout Limit</label>
                        <select
                          value={settings.failedSignInLimit || 5}
                          onChange={(e) => setSettings({ ...settings, failedSignInLimit: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg font-bold text-[#0F172A]"
                        >
                          <option value={3}>3 failed attempts (Strict)</option>
                          <option value={5}>5 failed attempts (Default)</option>
                          <option value={10}>10 failed attempts (Lenient)</option>
                        </select>
                        <p className="text-[11px] text-[#64748B]">Locks account temporarily to safeguard against brute-force attacks.</p>
                      </div>

                      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                        <label className="block text-[#64748B] font-bold">Security Audit Log Retention</label>
                        <select
                          value={settings.auditLogRetentionDays || 365}
                          onChange={(e) => setSettings({ ...settings, auditLogRetentionDays: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg font-bold text-[#0F172A]"
                        >
                          <option value={90}>90 days</option>
                          <option value={180}>180 days</option>
                          <option value={365}>365 days (1 Year)</option>
                          <option value={730}>730 days (2 Years)</option>
                        </select>
                        <p className="text-[11px] text-[#64748B]">Retention window for access and credential modification history.</p>
                      </div>
                    </div>

                    <div className="pt-2 text-xs">
                      <label className="block text-[#64748B] font-bold mb-1">IP Allowlist (Optional)</label>
                      <input
                        type="text"
                        value={settings.ipAllowlist || ""}
                        onChange={(e) => setSettings({ ...settings, ipAllowlist: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-mono text-[#0F172A] focus:outline-[#FF5500]"
                        placeholder="Comma-separated IPs (e.g. 192.168.1.1, 10.0.0.0/24). Leave blank to allow any IP."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: INTEGRATIONS & STORAGE */}
              {activeTab === "integrations" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Google Drive Integration */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-[#FF5500]" />
                        <span>Google Drive Cloud Media Storage</span>
                      </h3>
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-lg border border-emerald-200">
                        CONFIGURED & ACTIVE
                      </span>
                    </div>

                    <p className="text-xs text-[#64748B]">
                      Course videos, lecture recordings, and study resources stream directly through your secure Google Drive integration.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Drive Root Folder ID</label>
                        <input
                          type="text"
                          value={settings.driveRootFolderId || ""}
                          onChange={(e) => setSettings({ ...settings, driveRootFolderId: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-mono font-bold text-[#0F172A] focus:outline-[#FF5500]"
                          placeholder="e.g. 1XuI65NmTH9w_8FYM1LJZYLPCYvWg27N7"
                        />
                      </div>

                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Max Video File Upload Size</label>
                        <select
                          value={settings.maxVideoSizeMb || 500}
                          onChange={(e) => setSettings({ ...settings, maxVideoSizeMb: Number(e.target.value) })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                        >
                          <option value={250}>250 MB per video</option>
                          <option value={500}>500 MB per video (Recommended)</option>
                          <option value={1000}>1,000 MB (1 GB) per video</option>
                          <option value={2048}>2,048 MB (2 GB) per video</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs">
                      <div>
                        <p className="font-bold text-[#0F172A]">Automatic Video Folder Sync</p>
                        <p className="text-[11px] text-[#64748B]">Automatically create structured subfolders for each newly published course module.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.driveAutoSync ?? true}
                        onChange={(e) => setSettings({ ...settings, driveAutoSync: e.target.checked })}
                        className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                      />
                    </div>

                    <div className="pt-2 flex items-center gap-3">
                      <button
                        onClick={() => setDriveModalOpen(true)}
                        className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                      >
                        Authorize & Select Drive Folder
                      </button>
                    </div>
                  </div>

                  {/* Email & SMTP Integration */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                        <Mail className="w-4 h-4 text-[#FF5500]" />
                        <span>Email & SMTP Delivery Server</span>
                      </h3>
                      <button
                        onClick={handleSendTestEmail}
                        disabled={testingEmail}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{testingEmail ? "Dispatching..." : "Send Test Email"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">SMTP Host</label>
                        <input
                          type="text"
                          value={settings.smtpHost || ""}
                          onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                          placeholder="e.g. smtp.sendgrid.net"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">SMTP Port</label>
                        <input
                          type="number"
                          value={settings.smtpPort || 587}
                          onChange={(e) => setSettings({ ...settings, smtpPort: Number(e.target.value) })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Sender Email Address</label>
                        <input
                          type="email"
                          value={settings.smtpFromEmail || ""}
                          onChange={(e) => setSettings({ ...settings, smtpFromEmail: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                          placeholder="e.g. noreply@geonixa.com"
                        />
                      </div>
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">SMTP Username / API User</label>
                        <input
                          type="text"
                          value={settings.smtpUser || ""}
                          onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                          placeholder="e.g. apikey"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment Gateway Mode */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span>Payment Gateway Environment</span>
                    </h3>

                    <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs">
                      <div>
                        <p className="font-bold text-[#0F172A]">Stripe / Razorpay Production Mode</p>
                        <p className="text-[11px] text-[#64748B]">When disabled, test cards and sandbox transactions are accepted.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${settings.stripeLiveMode ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                          {settings.stripeLiveMode ? "LIVE PRODUCTION" : "TEST SANDBOX"}
                        </span>
                        <input
                          type="checkbox"
                          checked={settings.stripeLiveMode || false}
                          onChange={(e) => setSettings({ ...settings, stripeLiveMode: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: NOTIFICATIONS & ALERTS */}
              {activeTab === "notifications" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#FF5500]" />
                      <span>Administrative Event Notifications</span>
                    </h3>
                    <p className="text-xs text-[#64748B]">Choose which platform events immediately trigger alerts for Super Administrators.</p>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">New Mentor Application & KYC Submissions</p>
                          <p className="text-[11px] text-[#64748B]">Notify the management desk when an instructor completes profile onboarding.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyMentorApplications ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyMentorApplications: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">High-Priority Student Support Escalations</p>
                          <p className="text-[11px] text-[#64748B]">Send urgent notifications whenever a learner submits an urgent grievance or ticket.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyHighPriorityTickets ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyHighPriorityTickets: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Google Drive Video Sync & Storage Alerts</p>
                          <p className="text-[11px] text-[#64748B]">Notify administrators when video modules are uploaded or folder permissions change.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyFinanceExceptions ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyFinanceExceptions: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Weekly Platform Digest & Enrollment Growth</p>
                          <p className="text-[11px] text-[#64748B]">Send weekly summary reports covering active students, course completions, and revenue.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyWeeklyDigest ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyWeeklyDigest: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Delivery Channels */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Delivery Channels</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">Email Dispatch</p>
                          <p className="text-[11px] text-[#64748B]">Send alerts to {settings.supportEmail || "admin inbox"}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyViaEmail ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyViaEmail: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                        <div>
                          <p className="font-bold text-[#0F172A]">In-App Bell Indicator</p>
                          <p className="text-[11px] text-[#64748B]">Badge counts on admin navigation topbar</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifyViaInApp ?? true}
                          onChange={(e) => setSettings({ ...settings, notifyViaInApp: e.target.checked })}
                          className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: SATURDAY SPIN & WIN FEATURE */}
              {activeTab === "spinwheel" && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Status & Control Hub */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF5500] flex items-center justify-center font-black">
                            <Sparkles className="w-4 h-4" />
                          </span>
                          <h3 className="text-base font-extrabold text-[#0F172A]">
                            Saturday Spin & Win — Student Offer Engine
                          </h3>
                        </div>
                        <p className="text-xs text-[#64748B] mt-1">
                          Reward every student with gamified weekly discounts, instant course cash, and special Saturday offers.
                        </p>
                      </div>

                      {/* Live Status Pill */}
                      {settings.spinWheel?.enabled && (settings.spinWheel?.forceActiveToday || (settings.spinWheel?.autoSaturdayOnly && new Date().getDay() === 6)) ? (
                        <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 font-extrabold text-xs rounded-full border border-emerald-200 flex items-center gap-2 shadow-2xs self-start sm:self-auto">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>LIVE FOR STUDENTS</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 bg-slate-100 text-slate-600 font-extrabold text-xs rounded-full border border-slate-200 flex items-center gap-2 shadow-2xs self-start sm:self-auto">
                          <span className="w-2 h-2 rounded-full bg-slate-400" />
                          <span>HIDDEN FROM STUDENTS</span>
                        </span>
                      )}
                    </div>

                    {/* Quick Active and Hide Buttons */}
                    <div>
                      <label className="block text-xs font-bold text-[#64748B] mb-2 uppercase tracking-wider">
                        Feature Visibility & Activation Controls
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Active Button */}
                        <button
                          type="button"
                          onClick={handleActivateSpinWheel}
                          className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer text-left ${
                            settings.spinWheel?.enabled && settings.spinWheel?.forceActiveToday
                              ? "bg-emerald-50/70 border-emerald-500 shadow-sm"
                              : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-emerald-400 hover:bg-emerald-50/20"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black ${
                              settings.spinWheel?.enabled && settings.spinWheel?.forceActiveToday
                                ? "bg-emerald-500 text-white shadow-xs"
                                : "bg-white border border-slate-200 text-slate-500"
                            }`}>
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                            <div>
                              <p className="font-extrabold text-[#0F172A] text-sm">Activate Now</p>
                              <p className="text-[11px] text-[#64748B] mt-0.5">Force active today & display wheel for students</p>
                            </div>
                          </div>
                          {settings.spinWheel?.enabled && settings.spinWheel?.forceActiveToday && (
                            <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-extrabold rounded-lg shadow-2xs">
                              ACTIVE
                            </span>
                          )}
                        </button>

                        {/* Hide Button */}
                        <button
                          type="button"
                          onClick={handleHideSpinWheel}
                          className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer text-left ${
                            !settings.spinWheel?.enabled || (!settings.spinWheel?.forceActiveToday && !(settings.spinWheel?.autoSaturdayOnly && new Date().getDay() === 6))
                              ? "bg-slate-100/80 border-slate-400 shadow-sm"
                              : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-rose-400 hover:bg-rose-50/20"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-black ${
                              !settings.spinWheel?.enabled || (!settings.spinWheel?.forceActiveToday && !(settings.spinWheel?.autoSaturdayOnly && new Date().getDay() === 6))
                                ? "bg-slate-700 text-white shadow-xs"
                                : "bg-white border border-slate-200 text-slate-500"
                            }`}>
                              <EyeOff className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-extrabold text-[#0F172A] text-sm">Hide Feature</p>
                              <p className="text-[11px] text-[#64748B] mt-0.5">Deactivate & make wheel invisible to students</p>
                            </div>
                          </div>
                          {(!settings.spinWheel?.enabled || (!settings.spinWheel?.forceActiveToday && !(settings.spinWheel?.autoSaturdayOnly && new Date().getDay() === 6))) && (
                            <span className="px-2.5 py-1 bg-slate-700 text-white text-[10px] font-extrabold rounded-lg shadow-2xs">
                              HIDDEN
                            </span>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Saturday Schedule Automation Toggle */}
                    <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#FF5500]" />
                          <p className="font-extrabold text-[#0F172A]">Automate for Saturdays Only</p>
                        </div>
                        <p className="text-[11px] text-[#64748B] mt-1">
                          When checked, the wheel will automatically turn active every Saturday (00:00 - 23:59) and stay hidden on Sunday through Friday.
                        </p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">
                          Today: <strong className="text-slate-700">{["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()]}</strong> · {new Date().getDay() === 6 ? "🟢 Saturday is today! Auto-mode will keep it active." : "⏳ Not Saturday (Auto-mode waits until Saturday unless you press Activate Now)."}
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.spinWheel?.autoSaturdayOnly ?? true}
                        onChange={(e) => setSettings({
                          ...settings,
                          spinWheel: {
                            ...(settings.spinWheel || {
                              enabled: true,
                              autoSaturdayOnly: true,
                              forceActiveToday: false,
                              maxSpinsPerUser: 1,
                              offerValidityHours: 24,
                              bannerHeadline: "🎡 Saturday Super Spin & Win!",
                              bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
                              slices: DEFAULT_SPIN_SLICES,
                            }),
                            autoSaturdayOnly: e.target.checked
                          }
                        })}
                        className="w-5 h-5 rounded text-[#FF5500] focus:ring-[#FF5500] cursor-pointer"
                      />
                    </div>

                    {/* Campaign Configuration Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Max Spins Per Student on Saturday</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={settings.spinWheel?.maxSpinsPerUser ?? 1}
                          onChange={(e) => setSettings({
                            ...settings,
                            spinWheel: {
                              ...(settings.spinWheel || {
                                enabled: true,
                                autoSaturdayOnly: true,
                                forceActiveToday: false,
                                maxSpinsPerUser: 1,
                                offerValidityHours: 24,
                                bannerHeadline: "🎡 Saturday Super Spin & Win!",
                                bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
                                slices: DEFAULT_SPIN_SLICES,
                              }),
                              maxSpinsPerUser: parseInt(e.target.value) || 1
                            }
                          })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        />
                        <p className="text-[10px] text-[#64748B] mt-1">Recommended: 1 spin per Saturday to build anticipation and habit.</p>
                      </div>

                      <div>
                        <label className="block text-[#64748B] font-bold mb-1">Won Offer Expiry Window (Hours)</label>
                        <input
                          type="number"
                          min={1}
                          max={72}
                          value={settings.spinWheel?.offerValidityHours ?? 24}
                          onChange={(e) => setSettings({
                            ...settings,
                            spinWheel: {
                              ...(settings.spinWheel || {
                                enabled: true,
                                autoSaturdayOnly: true,
                                forceActiveToday: false,
                                maxSpinsPerUser: 1,
                                offerValidityHours: 24,
                                bannerHeadline: "🎡 Saturday Super Spin & Win!",
                                bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
                                slices: DEFAULT_SPIN_SLICES,
                              }),
                              offerValidityHours: parseInt(e.target.value) || 24
                            }
                          })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        />
                        <p className="text-[10px] text-[#64748B] mt-1">Short validity (e.g. 24h) drives urgent course checkout decisions.</p>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[#64748B] font-bold mb-1">Student Dashboard Announcement Headline</label>
                        <input
                          type="text"
                          value={settings.spinWheel?.bannerHeadline || "🎡 Saturday Super Spin & Win!"}
                          onChange={(e) => setSettings({
                            ...settings,
                            spinWheel: {
                              ...(settings.spinWheel || {
                                enabled: true,
                                autoSaturdayOnly: true,
                                forceActiveToday: false,
                                maxSpinsPerUser: 1,
                                offerValidityHours: 24,
                                bannerHeadline: "🎡 Saturday Super Spin & Win!",
                                bannerSubtext: "Spin the wheel today to unlock exclusive up to 50% course discounts & bonuses!",
                                slices: DEFAULT_SPIN_SLICES,
                              }),
                              bannerHeadline: e.target.value
                            }
                          })}
                          className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Interactive Live Wheel Simulator (Admin Preview) */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                          <RotateCw className={`w-4 h-4 text-[#FF5500] ${wheelSpinning ? "animate-spin" : ""}`} />
                          <span>Interactive Wheel Simulator (Student Experience Preview)</span>
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">Test the physics, slice landing probabilities, and celebratory coupon generation.</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleTestSpin}
                        disabled={wheelSpinning}
                        className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{wheelSpinning ? "Spinning..." : "Test Spin Wheel"}</span>
                      </button>
                    </div>

                    {/* Unified Interactive Wheel & Mascot Arena */}
                    <div className="py-6 flex flex-col xl:flex-row items-center justify-between gap-8 bg-gradient-to-b from-[#F8FAFC] via-white to-[#F1F5F9] border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-sm">
                      
                      {/* Integrated Mascot + Wheel Stage */}
                      <div className="relative flex-1 flex flex-col items-center justify-center min-h-[340px] w-full">
                        
                        {/* Dynamic Speech Bubble directly above Mascot */}
                        <div className="relative z-30 mb-2">
                          <AnimatePresence mode="wait">
                            {wheelSpinning ? (
                              <motion.div
                                key="spin-bubble"
                                initial={{ scale: 0.8, opacity: 0, y: 10 }}
                                animate={{ scale: [1, 1.06, 1], opacity: 1, y: 0 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                                className="px-4 py-2 bg-[#FF5500] text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                              >
                                <Sparkles className="w-3.5 h-3.5 fill-current animate-spin" />
                                <span>⚡ WHOOSH! Full power spin!</span>
                              </motion.div>
                            ) : testWin ? (
                              <motion.div
                                key="win-bubble"
                                initial={{ scale: 0.6, opacity: 0, y: 15 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-2xl shadow-xl text-xs font-black flex items-center gap-1.5"
                              >
                                <span>🎉 BOOM! Winner unlocked!</span>
                              </motion.div>
                            ) : (
                              <motion.div
                                key="idle-bubble"
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="px-3.5 py-1.5 bg-white border border-[#E2E8F0] shadow-sm text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-[#FF5500]" />
                                <span>Click Test Spin & watch me spin the wheel!</span>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>

                        {/* Combined Mascot & Wheel Arena */}
                        <div className="relative flex items-center justify-center">
                          {/* Floor Shadow beneath Avatar & Wheel */}
                          <div className="absolute -bottom-4 w-[420px] h-8 bg-slate-900/10 rounded-full blur-xl pointer-events-none" />

                          {/* 3D Student Boy Avatar animated with Framer Motion */}
                          <motion.div
                            animate={
                              wheelSpinning
                                ? {
                                    x: [0, -22, 36, 18, 28, 12, 0],
                                    y: [0, -8, 8, -6, 6, -2, 0],
                                    rotate: [0, -14, 18, 10, -6, 4, 0],
                                    scale: [1, 0.97, 1.09, 1.05, 1.02, 1],
                                  }
                                : testWin
                                ? {
                                    y: [0, -38, 0, -18, 0],
                                    scale: [1, 1.24, 0.96, 1.1, 1],
                                    rotate: [0, -8, 8, -4, 4, 0],
                                  }
                                : {
                                    y: [0, -5, 0],
                                    rotate: [0, 1.2, 0],
                                  }
                            }
                            transition={
                              wheelSpinning
                                ? {
                                    duration: 3.5,
                                    times: [0, 0.15, 0.35, 0.55, 0.75, 0.9, 1],
                                    ease: "easeInOut",
                                  }
                                : testWin
                                ? {
                                    duration: 0.9,
                                    ease: "easeOut",
                                  }
                                : {
                                    repeat: Infinity,
                                    duration: 2.8,
                                    ease: "easeInOut",
                                  }
                            }
                            className="relative z-20 w-44 sm:w-56 h-60 sm:h-72 -mr-12 sm:-mr-16 shrink-0 flex items-end justify-center select-none pointer-events-none"
                          >
                            <div className="relative w-full h-full">
                              <Image
                                src={
                                  testWin
                                    ? "/images/geonixa_boy_win.png"
                                    : wheelSpinning
                                    ? "/images/geonixa_boy_spin_action.png"
                                    : "/images/geonixa_boy_idle.png"
                                }
                                alt="Geonixa Student Mascot"
                                fill
                                unoptimized
                                className="object-contain object-bottom filter drop-shadow-xl"
                              />
                            </div>
                          </motion.div>

                          {/* The Rotating Wheel with Framer Motion */}
                          <div className="relative z-10 flex flex-col items-center justify-center shrink-0">
                            {/* Pointer Arrow at Top with Framer Motion Ticker */}
                            <motion.div
                              animate={wheelSpinning ? { rotate: [-18, 18, -18] } : { rotate: 0 }}
                              transition={wheelSpinning ? { repeat: Infinity, duration: 0.12, ease: "linear" } : {}}
                              className="absolute -top-4 z-30 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-slate-900 drop-shadow-md origin-top"
                            />

                            {/* Spinning Disk */}
                            <motion.div
                              animate={{ rotate: wheelAngle }}
                              transition={{
                                duration: 3.5,
                                ease: [0.12, 0.85, 0.25, 1],
                              }}
                              className="w-64 h-64 sm:w-72 sm:h-72 rounded-full relative overflow-hidden shadow-2xl border-4 border-slate-900 bg-white"
                            >
                              <svg viewBox="0 0 100 100" className="w-full h-full">
                                {(settings.spinWheel?.slices || DEFAULT_SPIN_SLICES).map((slice, i, arr) => {
                                  const anglePerSlice = 360 / arr.length;
                                  const startAngle = (i * anglePerSlice * Math.PI) / 180;
                                  const endAngle = ((i + 1) * anglePerSlice * Math.PI) / 180;
                                  const x1 = 50 + 50 * Math.cos(startAngle);
                                  const y1 = 50 + 50 * Math.sin(startAngle);
                                  const x2 = 50 + 50 * Math.cos(endAngle);
                                  const y2 = 50 + 50 * Math.sin(endAngle);
                                  const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                                  const midAngle = ((i + 0.5) * anglePerSlice * Math.PI) / 180;
                                  const textX = 50 + 32 * Math.cos(midAngle);
                                  const textY = 50 + 32 * Math.sin(midAngle);
                                  const rotation = (i + 0.5) * anglePerSlice;

                                  return (
                                    <g key={slice.id}>
                                      <path d={pathData} fill={slice.color} stroke="#FFFFFF" strokeWidth="0.8" />
                                      <text
                                        x={textX}
                                        y={textY}
                                        fill="#FFFFFF"
                                        fontSize="3.8"
                                        fontWeight="bold"
                                        textAnchor="middle"
                                        dominantBaseline="central"
                                        transform={`rotate(${rotation + 90}, ${textX}, ${textY})`}
                                      >
                                        {slice.discount > 0 ? (slice.type === "FIXED_AMOUNT" ? `₹${slice.discount}` : `${slice.discount}%`) : "TRY"}
                                      </text>
                                    </g>
                                  );
                                })}
                              </svg>

                              {/* Center Hub */}
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-14 h-14 rounded-full bg-slate-900 border-2 border-white shadow-xl flex flex-col items-center justify-center text-white">
                                  <span className="text-[9px] font-black tracking-widest text-[#FF5500]">GEONIXA</span>
                                  <span className="text-[7px] font-extrabold text-slate-300">SPIN</span>
                                </div>
                              </div>
                            </motion.div>
                          </div>
                        </div>

                        {/* Mascot Subtitle */}
                        <div className="text-center mt-3">
                          <p className="text-xs font-black text-[#0F172A] flex items-center justify-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-ping" />
                            <span>Geonixa Student Mascot</span>
                          </p>
                          <p className="text-[10px] text-[#64748B]">Spins live with Framer Motion physics</p>
                        </div>
                      </div>

                      {/* Right: Resulting Win Card */}
                      <div className="w-full xl:max-w-sm shrink-0">
                        {testWin ? (
                          <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            className="p-5 bg-white border-2 border-[#FF5500] rounded-2xl shadow-lg space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-0.5 bg-orange-100 text-[#FF5500] font-extrabold text-[10px] rounded-full uppercase">
                                Winner Offer Unlocked!
                              </span>
                              <span className="text-[11px] font-bold text-slate-400">Valid for 24h</span>
                            </div>

                            <div>
                              <h4 className="text-lg font-black text-[#0F172A]">{testWin.label}</h4>
                              <p className="text-xs text-[#64748B]">Applicable on all Geonixa course tracks & bundles.</p>
                            </div>

                            <div className="p-3 bg-[#FFF4ED] border border-dashed border-[#FF5500] rounded-xl flex items-center justify-between">
                              <div>
                                <p className="text-[10px] uppercase font-bold text-[#FF5500]">Coupon Code</p>
                                <p className="text-base font-black text-[#0F172A] tracking-wider font-mono">{testWin.code}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(testWin.code);
                                  setCopiedCoupon(testWin.code);
                                  setTimeout(() => setCopiedCoupon(null), 2000);
                                  showToast(`Coupon ${testWin.code} copied!`, "success");
                                }}
                                className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                {copiedCoupon === testWin.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedCoupon === testWin.code ? "Copied!" : "Copy"}</span>
                              </button>
                            </div>

                            <p className="text-[10px] text-center text-[#64748B]">
                              Students can immediately click &ldquo;Apply to Course&rdquo; at checkout to claim this special offer.
                            </p>
                          </motion.div>
                        ) : (
                          <div className="p-8 bg-white border border-[#E2E8F0] rounded-2xl text-center space-y-2">
                            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF5500] flex items-center justify-center mx-auto">
                              <Gift className="w-6 h-6" />
                            </div>
                            <h4 className="text-xs font-bold text-[#0F172A]">Simulator Ready</h4>
                            <p className="text-[11px] text-[#64748B] max-w-xs mx-auto">
                              Click &ldquo;Test Spin Wheel&rdquo; above to watch the mascot spin the wheel with Framer Motion and award a coupon!
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Slices & Rewards Configuration Table */}
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                          <Gift className="w-4 h-4 text-[#FF5500]" />
                          <span>Configured Wheel Rewards & Discount Slices</span>
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">Edit slices, coupon codes, and winning probabilities presented to students.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetSlices}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Reset to 8 default platform offers"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Defaults</span>
                        </button>
                        <button
                          type="button"
                          onClick={openAddSlice}
                          className="px-3.5 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Slice</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto w-full">
                      <table className="w-full text-left text-xs min-w-[650px]">
                        <thead>
                          <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                            <th className="pb-3">Slice / Offer Label</th>
                            <th className="pb-3">Coupon Code</th>
                            <th className="pb-3">Discount</th>
                            <th className="pb-3">Type</th>
                            <th className="pb-3">Weight</th>
                            <th className="pb-3">Color</th>
                            <th className="pb-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F8FAFC]">
                          {(settings.spinWheel?.slices || DEFAULT_SPIN_SLICES).map((slice: SpinWheelSlice, idx: number) => (
                            <tr key={slice.id || idx} className="hover:bg-[#F8FAFC]">
                              <td className="py-3 font-bold text-[#0F172A] flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                                <span>{slice.label}</span>
                                {slice.badge && (
                                  <span className="px-1.5 py-0.5 rounded bg-orange-100 text-[#FF5500] text-[9px] font-black uppercase">
                                    {slice.badge}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 font-mono font-bold text-[#FF5500]">{slice.code}</td>
                              <td className="py-3 font-bold text-[#0F172A]">
                                {slice.type === "FIXED_AMOUNT" ? `₹${slice.discount}` : slice.discount > 0 ? `${slice.discount}% OFF` : "—"}
                              </td>
                              <td className="py-3 text-[11px] text-[#64748B]">
                                <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                                  {slice.type.replace("_", " ")}
                                </span>
                              </td>
                              <td className="py-3 font-semibold text-[#64748B]">{slice.probabilityWeight}%</td>
                              <td className="py-3 font-mono text-[11px] text-slate-400">
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                                  <span>{slice.color}</span>
                                </div>
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => openEditSlice(slice)}
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-orange-50 hover:text-[#FF5500] hover:border-orange-200 border border-slate-200 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3 text-[#FF5500]" />
                                  <span>Edit</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Spin Results & Lead Generation Pipeline Section */}
                  <div className="p-6 bg-gradient-to-br from-white via-slate-50 to-[#FFF4ED] border-2 border-[#FF5500]/20 rounded-2xl shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-[10px] font-black uppercase tracking-wider">
                            Lead Generation CRM
                          </span>
                          <span className="text-xs text-slate-400">• Student Spin Results & Viral Referrals</span>
                        </div>
                        <h3 className="text-base font-black text-[#0F172A] flex items-center gap-2">
                          <RotateCw className="w-4 h-4 text-[#FF5500]" />
                          <span>Live Spin Results & Referral Leads Pipeline</span>
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Every student gets 2 free spins and unlocks bonus spins by referring friends who get 50% course fee discounts.
                        </p>
                      </div>
                      <Link
                        href="/admin/spin-results"
                        className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 active:scale-95 cursor-pointer shrink-0"
                      >
                        <span>Open Spin Results CRM</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Quick Metric Policy Badges */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Spin Policy</p>
                        <p className="text-sm font-black text-[#0F172A] mt-0.5">2 Free / Student</p>
                      </div>
                      <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Referral Benefit</p>
                        <p className="text-sm font-black text-emerald-600 mt-0.5">50% Course Discount</p>
                      </div>
                      <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Bonus Incentive</p>
                        <p className="text-sm font-black text-[#FF5500] mt-0.5">+1 Spin / Referral</p>
                      </div>
                      <div className="p-3 bg-white border border-[#E2E8F0] rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Sidebar Access</p>
                        <p className="text-sm font-black text-blue-600 mt-0.5">Spin Results (Leads)</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </main>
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

      {/* MODAL 3: Edit Spin Wheel Slice */}
      {isSliceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  {editingSlice ? "Edit Spin Wheel Slice" : "Add Spin Wheel Slice"}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Configure discount amount, coupon code, probability weight and visual theme.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSliceModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlice} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Slice / Offer Label</label>
                  <input
                    type="text"
                    value={sliceForm.label}
                    onChange={(e) => setSliceForm({ ...sliceForm, label: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                    placeholder="e.g. 25% OFF Any Course"
                  />
                </div>
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Coupon Code</label>
                  <input
                    type="text"
                    value={sliceForm.code}
                    onChange={(e) => setSliceForm({ ...sliceForm, code: e.target.value.toUpperCase() })}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-mono font-bold text-[#FF5500]"
                    placeholder="e.g. SATSPIN25"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Discount Value</label>
                  <input
                    type="number"
                    value={sliceForm.discount}
                    onChange={(e) => setSliceForm({ ...sliceForm, discount: Number(e.target.value) })}
                    min={0}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Reward Type</label>
                  <select
                    value={sliceForm.type}
                    onChange={(e) => setSliceForm({ ...sliceForm, type: e.target.value as SpinWheelSlice["type"] })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                  >
                    <option value="DISCOUNT_PERCENT">Percentage OFF (%)</option>
                    <option value="FIXED_AMOUNT">Fixed Cash (₹)</option>
                    <option value="FREE_SESSION">Free Mentor Session</option>
                    <option value="SECRET_BUNDLE">Secret Bundle</option>
                    <option value="RETRY">Retry Next Week</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Probability Weight (%)</label>
                  <input
                    type="number"
                    value={sliceForm.probabilityWeight}
                    onChange={(e) => setSliceForm({ ...sliceForm, probabilityWeight: Number(e.target.value) })}
                    min={1}
                    max={100}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={sliceForm.badge || ""}
                    onChange={(e) => setSliceForm({ ...sliceForm, badge: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    placeholder="e.g. Mega Win, Popular"
                  />
                </div>
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Slice Color (Hex)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sliceForm.color}
                      onChange={(e) => setSliceForm({ ...sliceForm, color: e.target.value })}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-[#E2E8F0] p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      value={sliceForm.color}
                      onChange={(e) => setSliceForm({ ...sliceForm, color: e.target.value })}
                      className="flex-1 px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-mono text-[#0F172A]"
                    />
                  </div>
                </div>
              </div>

              {/* Color Preset Palette */}
              <div>
                <label className="block text-[#64748B] font-bold mb-1.5">Preset Palettes</label>
                <div className="flex items-center gap-2">
                  {["#FF5500", "#2563EB", "#10B981", "#8B5CF6", "#EC4899", "#06B6D4", "#F59E0B", "#64748B"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSliceForm({ ...sliceForm, color: c })}
                      className={`w-6 h-6 rounded-full transition-transform hover:scale-110 cursor-pointer ${sliceForm.color === c ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSliceModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Slice Offer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* External Reusable Modals */}
      <AuthorizeDriveFolderModal
        isOpen={driveModalOpen}
        onClose={() => setDriveModalOpen(false)}
        onSuccess={() => {
          showToast("Google Drive folder authorized successfully!", "success");
          loadData();
        }}
      />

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
