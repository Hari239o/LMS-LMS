"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminPlatformSettings, updateAdminPlatformSettings } from "@/lib/api";
import { Save } from "lucide-react";
import { AuthorizeDriveFolderModal, GrantMentorInviteModal } from "@/components/admin/AdminModals";

interface PlatformSettings {
  platformName?: string;
  supportEmail?: string;
  defaultLanguage?: string;
  defaultTimeZone?: string;
  defaultCurrency?: string;
  certificateIssuer?: string;
  mentorSignupAdminOnly?: boolean;
  mentorApprovalRequired?: boolean;
  coursePublicationReviewRequired?: boolean;
  require2FA?: boolean;
  ssoEnabled?: boolean;
  sessionTimeout?: number;
  passwordMinLength?: number;
  auditLogRetentionDays?: number;
  failedSignInLimit?: number;
  notifyMentorApplications?: boolean;
  notifyHighPriorityTickets?: boolean;
  notifyFinanceExceptions?: boolean;
  notifyWeeklyDigest?: boolean;
  maintenanceMode?: boolean;
  [key: string]: unknown;
}

export default function AdminSettingsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState<PlatformSettings>({
    platformName: "GEONIXA",
    supportEmail: "support@geonixa.example.com",
    defaultLanguage: "English (United States)",
    defaultTimeZone: "Eastern Time (EST)",
    defaultCurrency: "USD — US Dollar",
    certificateIssuer: "GEONIXA Learning Academy",
    mentorSignupAdminOnly: true,
    mentorApprovalRequired: true,
    coursePublicationReviewRequired: true,
    require2FA: true,
    ssoEnabled: true,
    sessionTimeout: 30,
    passwordMinLength: 12,
    auditLogRetentionDays: 365,
    failedSignInLimit: 5,
    notifyMentorApplications: true,
    notifyHighPriorityTickets: true,
    notifyFinanceExceptions: true,
    notifyWeeklyDigest: true,
    maintenanceMode: false
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getAdminPlatformSettings()
      .then((res) => {
        if (isMounted && res) setSettings((prev) => ({ ...prev, ...res }));
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async () => {
    try {
      await updateAdminPlatformSettings(settings);
      alert("Platform settings saved and recorded in audit log!");
    } catch {
      alert("Failed to save platform settings");
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Platform Settings"
          subtitle="Configure GEONIXA, manage permissions and safeguard the learning platform."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{loading ? "Loading..." : "Save changes"}</span>
            </button>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            {[
              { id: "general", label: "General" },
              { id: "roles", label: "Roles & permissions" },
              { id: "security", label: "Security" },
              { id: "integrations", label: "Integrations" },
              { id: "notifications", label: "Notifications" }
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

          {/* 2-Col Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Main Settings Sections */}
            <div className="lg:col-span-2 space-y-6">
              {/* Section 1: Platform Configuration */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Platform configuration</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Platform name</label>
                    <input
                      type="text"
                      value={settings.platformName || "GEONIXA"}
                      onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Support email</label>
                    <input
                      type="email"
                      value={settings.supportEmail || "support@geonixa.com"}
                      onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Default language</label>
                    <input
                      type="text"
                      value={settings.defaultLanguage || "English (United States)"}
                      onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Default time zone</label>
                    <input
                      type="text"
                      value={settings.defaultTimeZone || "Indian Standard Time (IST)"}
                      onChange={(e) => setSettings({ ...settings, defaultTimeZone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Default currency</label>
                    <input
                      type="text"
                      value={settings.defaultCurrency || "INR — Indian Rupee (₹)"}
                      onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Certificate issuer</label>
                    <input
                      type="text"
                      value={settings.certificateIssuer || "GEONIXA Learning Academy"}
                      onChange={(e) => setSettings({ ...settings, certificateIssuer: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    />
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3 pt-2 text-xs border-t border-slate-100">
                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Mentor signup: admin invitation only</p>
                      <p className="text-[11px] text-[#64748B]">New mentors require an approved admin invitation. Self-registration is disabled.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.mentorSignupAdminOnly}
                      onChange={(e) => setSettings({ ...settings, mentorSignupAdminOnly: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Mentor approval required</p>
                      <p className="text-[11px] text-[#64748B]">Review credentials and issue explicit invitation before granting teaching access.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.mentorApprovalRequired}
                      onChange={(e) => setSettings({ ...settings, mentorApprovalRequired: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Course publication review</p>
                      <p className="text-[11px] text-[#64748B]">Require admin approval for new course submissions.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.coursePublicationReviewRequired}
                      onChange={(e) => setSettings({ ...settings, coursePublicationReviewRequired: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Roles & Permissions Matrix */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Roles & permissions</h3>
                    <p className="text-xs text-[#64748B]">Active role-based access control (RBAC) governance policy across the platform.</p>
                  </div>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-3">Permission</th>
                        <th className="pb-3">Super Admin / Mentor</th>
                        <th className="pb-3 text-right">Student</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {[
                        { perm: "Manage platform settings", admin: "Super Admin: Full access · Mentor: —", student: "—" },
                        { perm: "Approve users, invite mentors & publish courses", admin: "Super Admin: Full access · Mentor: —", student: "—" },
                        { perm: "Create, assign & edit courses", admin: "Super Admin: All courses · Mentor: Own invited courses", student: "—" },
                        { perm: "Upload course videos (Google Drive)", admin: "Super Admin: All courses · Mentor: Assigned courses only", student: "—" },
                        { perm: "Publish monthly reports", admin: "Super Admin: Full access · Mentor: Own learners only", student: "—" },
                        { perm: "Grade submissions", admin: "Super Admin: Full access · Mentor: Own courses", student: "—" },
                        { perm: "Manage course access & Drive videos", admin: "Super Admin: Full access · Mentor: Assigned tracks", student: "—" },
                      ].map((r) => (
                        <tr key={r.perm} className="hover:bg-[#F8FAFC]">
                          <td className="py-3 font-bold text-[#0F172A]">{r.perm}</td>
                          <td className="py-3 text-[#475569]">{r.admin}</td>
                          <td className="py-3 text-right text-[#64748B]">{r.student}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => alert("Edit role permissions modal opened")}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl"
                  >
                    Edit role permissions
                  </button>
                  <button
                    onClick={() => setInviteModalOpen(true)}
                    className="px-4 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Invite mentor
                  </button>
                  <button
                    onClick={() => alert("Create custom role")}
                    className="px-3.5 py-1.5 bg-white border border-[#E2E8F0] text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50"
                  >
                    Create custom role
                  </button>
                </div>
              </div>

              {/* Section 3: Security Policies */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Security policies</h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Require admin two-factor authentication</p>
                      <p className="text-[11px] text-[#64748B]">Enforce an authenticator for privileged accounts.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.require2FA}
                      onChange={(e) => setSettings({ ...settings, require2FA: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Single sign-on</p>
                      <p className="text-[11px] text-[#64748B]">Allow access through your identity provider.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.ssoEnabled}
                      onChange={(e) => setSettings({ ...settings, ssoEnabled: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">Session timeout</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">30 minutes of inactivity</p>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">Password minimum length</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">12 characters</p>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">Audit log retention</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">365 days</p>
                    </div>
                    <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <p className="text-[11px] text-[#64748B]">Failed sign-in limit</p>
                      <p className="font-bold text-[#0F172A] mt-0.5">5 attempts / 15 minutes</p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert("Audit log viewer opened")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl"
                  >
                    View security audit log
                  </button>
                </div>
              </div>

              {/* Section 4: Notification Routing */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Notification routing</h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Mentor applications</p>
                      <p className="text-[11px] text-[#64748B]">Notify the approvals team of new applications.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifyMentorApplications}
                      onChange={(e) => setSettings({ ...settings, notifyMentorApplications: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">High-priority support tickets</p>
                      <p className="text-[11px] text-[#64748B]">Send alerts to the assigned support team.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifyHighPriorityTickets}
                      onChange={(e) => setSettings({ ...settings, notifyHighPriorityTickets: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Google Drive video sync alerts</p>
                      <p className="text-[11px] text-[#64748B]">Notify Administrators when course Drive video folders are synced or updated.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifyFinanceExceptions}
                      onChange={(e) => setSettings({ ...settings, notifyFinanceExceptions: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div>
                      <p className="font-bold text-[#0F172A]">Weekly platform digest</p>
                      <p className="text-[11px] text-[#64748B]">Send growth and completion summaries to administrators.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifyWeeklyDigest}
                      onChange={(e) => setSettings({ ...settings, notifyWeeklyDigest: e.target.checked })}
                      className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Admin ID Card & Integrations */}
            <div className="space-y-6">
              {/* Admin ID Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Admin ID Card</h3>
                  <span className="px-2 py-0.5 bg-[#FF5500] text-white font-extrabold text-[9px] rounded">
                    SUPER ADMIN
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Image
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop"
                    alt="Alexander Mercer"
                    width={48}
                    height={48}
                    unoptimized
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100"
                  />
                  <div>
                    <h4 className="text-sm font-extrabold text-[#0F172A]">Alexander Mercer</h4>
                    <p className="text-[11px] text-[#64748B]">Super Administrator · GEONIXA</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
                  <div className="p-2.5 bg-[#F8FAFC] rounded-xl">
                    <p className="text-[10px] text-[#64748B]">ADMIN ID</p>
                    <p className="font-bold text-[#0F172A]">ADM-00001</p>
                  </div>
                  <div className="p-2.5 bg-[#F8FAFC] rounded-xl">
                    <p className="text-[10px] text-[#64748B]">ACCESS</p>
                    <p className="font-bold text-[#0F172A]">Full Platform</p>
                  </div>
                  <div className="p-2.5 bg-[#F8FAFC] rounded-xl">
                    <p className="text-[10px] text-[#64748B]">SECURITY</p>
                    <p className="font-bold text-emerald-600">2FA Active</p>
                  </div>
                  <div className="p-2.5 bg-[#F8FAFC] rounded-xl">
                    <p className="text-[10px] text-[#64748B]">STATUS</p>
                    <p className="font-bold text-emerald-600">● Active</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => alert("Edit admin profile")}
                    className="w-1/2 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl"
                  >
                    Edit profile
                  </button>
                  <button
                    onClick={() => alert("Change password dialog")}
                    className="w-1/2 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold text-xs rounded-xl"
                  >
                    Change password
                  </button>
                </div>
              </div>

              {/* Google Drive Integration Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Google Drive Integration</h3>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded">
                    NOT CONNECTED
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">Course video uploads & media storage</p>

                <div className="p-4 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl text-center space-y-2">
                  <p className="text-xs font-bold text-[#0F172A]">No account connected</p>
                  <p className="text-[11px] text-[#64748B]">Authorize GEONIXA to access your Google Drive for course media uploads.</p>
                  <button
                    onClick={() => setDriveModalOpen(true)}
                    className="w-full py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Authorize Google Drive — Illustrative
                  </button>
                </div>
              </div>

              {/* Other Integrations */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3 text-xs">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Other integrations</h3>

                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#0F172A]">Stripe payments</p>
                    <p className="text-[11px] text-emerald-600 font-semibold">● Connected</p>
                  </div>
                  <button onClick={() => alert("Stripe portal opened")} className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg font-bold">Manage Stripe</button>
                </div>

                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#0F172A]">Zoom live classes</p>
                    <p className="text-[11px] text-emerald-600 font-semibold">● Connected</p>
                  </div>
                  <button onClick={() => alert("Zoom configuration")} className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg font-bold">Configure Zoom</button>
                </div>

                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#0F172A]">Email delivery</p>
                    <p className="text-[11px] text-emerald-600 font-semibold">● Connected</p>
                  </div>
                  <button onClick={() => alert("Test email sent!")} className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg font-bold">Send test email</button>
                </div>
              </div>

              {/* Maintenance Card */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Maintenance</h3>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                    className="w-4 h-4 rounded text-[#FF5500]"
                  />
                </div>
                <p className="text-[#64748B] text-[11px] leading-relaxed">
                  Temporarily pause student access. When enabled, learners see a service notice. Admin access stays available.
                </p>
                <button
                  onClick={() => alert("Maintenance scheduled")}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl"
                >
                  Schedule maintenance
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      <AuthorizeDriveFolderModal
        isOpen={driveModalOpen}
        onClose={() => setDriveModalOpen(false)}
        onSuccess={() => alert("Google Drive authorized!")}
      />

      <GrantMentorInviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onSuccess={() => alert("Mentor invitation issued!")}
      />
    </div>
  );
}
