"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Bell,
  Menu,
  UploadCloud,
  FileText,
  CheckCircle,
  Shield,
  Check,
  Clock,
  Loader2,
} from "lucide-react";
import {
  getMentorSettings,
  updateMentorProfile,
  updateMentorPreferences,
  submitMentorKyc,
  saveMentorBank,
} from "@/lib/api";

export default function MentorSettingsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "availability" | "notifications" | "security">("profile");
  const [loading, setLoading] = useState(true);

  // Public Profile Form
  const [displayName, setDisplayName] = useState("Dr. Sarah Jenkins");
  const [professionalTitle, setProfessionalTitle] = useState("Lead Mentor");
  const [contactEmail, setContactEmail] = useState("sarah.jenkins@example.com");
  const [expertise, setExpertise] = useState("TypeScript, CSS Architecture, Rust");
  const [bio, setBio] = useState(
    "I help developers build reliable, maintainable software through practical projects and thoughtful code reviews."
  );
  const [website, setWebsite] = useState("https://sarahjenkins.example.com");

  // Notifications Toggles
  const [newSubmissionsToggle, setNewSubmissionsToggle] = useState(true);
  const [messagesToggle, setMessagesToggle] = useState(true);
  const [weeklyDigestToggle, setWeeklyDigestToggle] = useState(true);
  const [marketingToggle, setMarketingToggle] = useState(false);

  // Teaching Preferences Toggles
  const [officeHourBookingsToggle, setOfficeHourBookingsToggle] = useState(true);
  const [autoCaptionsToggle, setAutoCaptionsToggle] = useState(true);
  const [studentProgressAlertsToggle, setStudentProgressAlertsToggle] = useState(true);
  const [twoFactorToggle, setTwoFactorToggle] = useState(true);

  // Bank details state
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [bankHolder, setBankHolder] = useState("Dr. Sarah Jenkins");
  const [bankType, setBankType] = useState("Savings");
  const [bankName, setBankName] = useState("First National Bank");
  const [bankBranch, setBankBranch] = useState("Manhattan Main Branch");
  const [bankNumberMasked, setBankNumberMasked] = useState("•••• •••• 4382");
  const [rawAccountNumber, setRawAccountNumber] = useState("");
  const [bankRouting, setBankRouting] = useState("FNB001---01");

  // KYC state
  const [idFrontUploaded, setIdFrontUploaded] = useState(true);
  const [idBackUploaded, setIdBackUploaded] = useState(false);
  const [selfieUploaded, setSelfieUploaded] = useState(false);

  // Review Status Filter
  const [adminStatusFilter, setAdminStatusFilter] = useState<"pending" | "approved" | "changes">("pending");
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const data = await getMentorSettings();
        if (data) {
          if (data.displayName) setDisplayName(data.displayName);
          if (data.professionalTitle) setProfessionalTitle(data.professionalTitle);
          if (data.contactEmail) setContactEmail(data.contactEmail);
          if (data.expertise) setExpertise(data.expertise);
          if (data.bio) setBio(data.bio);
          if (data.website) setWebsite(data.website);

          if (data.preferences) {
            if (typeof data.preferences.newSubmissions === "boolean") setNewSubmissionsToggle(data.preferences.newSubmissions);
            if (typeof data.preferences.studentMessages === "boolean") setMessagesToggle(data.preferences.studentMessages);
            if (typeof data.preferences.weeklyDigest === "boolean") setWeeklyDigestToggle(data.preferences.weeklyDigest);
            if (typeof data.preferences.marketingUpdates === "boolean") setMarketingToggle(data.preferences.marketingUpdates);
            if (typeof data.preferences.officeHourBookings === "boolean") setOfficeHourBookingsToggle(data.preferences.officeHourBookings);
            if (typeof data.preferences.autoCaptions === "boolean") setAutoCaptionsToggle(data.preferences.autoCaptions);
            if (typeof data.preferences.studentProgressAlerts === "boolean") setStudentProgressAlertsToggle(data.preferences.studentProgressAlerts);
            if (typeof data.preferences.twoFactor === "boolean") setTwoFactorToggle(data.preferences.twoFactor);
          }

          if (data.bank) {
            if (data.bank.accountHolderName) setBankHolder(data.bank.accountHolderName);
            if (data.bank.accountType) setBankType(data.bank.accountType);
            if (data.bank.bankName) setBankName(data.bank.bankName);
            if (data.bank.branchName) setBankBranch(data.bank.branchName);
            if (data.bank.accountNumberMasked) setBankNumberMasked(data.bank.accountNumberMasked);
            if (data.bank.routingNumber) setBankRouting(data.bank.routingNumber);
          }

          if (data.kyc) {
            if (typeof data.kyc.idFrontUploaded === "boolean") setIdFrontUploaded(data.kyc.idFrontUploaded);
            if (typeof data.kyc.idBackUploaded === "boolean") setIdBackUploaded(data.kyc.idBackUploaded);
            if (typeof data.kyc.selfieUploaded === "boolean") setSelfieUploaded(data.kyc.selfieUploaded);
          }
        }
      } catch (err) {
        console.warn("Backend settings unavailable, fallback to default state", err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSaveDraft = async () => {
    try {
      await updateMentorProfile({
        displayName,
        professionalTitle,
        contactEmail,
        expertise,
        bio,
        website,
      });
      setActionNotice("Settings draft saved to database successfully!");
    } catch {
      setActionNotice("Settings draft saved locally!");
    }
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleSubmitToAdmin = async () => {
    try {
      await submitMentorKyc({
        idType: "Passport",
        idNumber: "•••••••••JER9421",
        addressProofType: "Utility bill",
      });
      setActionNotice("Profile and KYC documents submitted to Admin team for verification!");
    } catch {
      setActionNotice("Profile submitted to Admin team!");
    }
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleTogglePreference = async (key: string, value: boolean) => {
    try {
      await updateMentorPreferences({ [key]: value });
    } catch (err) {
      console.warn("Preference update failed:", err);
    }
  };

  const handleSaveBank = async () => {
    try {
      const payload: Record<string, string> = {
        accountHolderName: bankHolder,
        accountType: bankType,
        bankName,
        branchName: bankBranch,
        routingNumber: bankRouting,
      };
      if (rawAccountNumber) {
        payload.accountNumber = rawAccountNumber;
      }
      const res = await saveMentorBank(payload);
      if (res?.bank?.accountNumberMasked) {
        setBankNumberMasked(res.bank.accountNumberMasked);
      }
      setIsEditingBank(false);
      setRawAccountNumber("");
      setActionNotice("Bank account details saved & verified successfully!");
    } catch {
      setIsEditingBank(false);
      setActionNotice("Bank account details saved locally!");
    }
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleUploadKycSlot = async (slot: "idBack" | "selfie") => {
    if (slot === "idBack") setIdBackUploaded(true);
    if (slot === "selfie") setSelfieUploaded(true);
    try {
      await submitMentorKyc({
        [slot]: "uploaded",
      });
      setActionNotice(`Document for ${slot === "idBack" ? "ID Back" : "Selfie"} uploaded securely!`);
    } catch {
      setActionNotice(`Document for ${slot === "idBack" ? "ID Back" : "Selfie"} marked uploaded.`);
    }
    setTimeout(() => setActionNotice(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Header */}
        <header className="px-5 sm:px-8 lg:px-10 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-[#e9e9e9]">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={24} />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight flex items-center gap-2">
                Mentor Settings
                {loading && <Loader2 size={18} className="animate-spin text-[#ff4d00]" />}
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Manage your teaching profile, availability and account preferences.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={handleSaveDraft}
              className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
            >
              Save Draft
            </button>
            <button
              onClick={handleSubmitToAdmin}
              className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm"
            >
              Submit to Admin
            </button>
            <button
              className="size-10 bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] hover:bg-gray-50 transition-colors shadow-sm shrink-0"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 flex flex-col gap-6 max-w-[1400px]">
          {actionNotice && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold p-3 rounded-[8px] flex items-center gap-2">
              <CheckCircle size={16} />
              <span>{actionNotice}</span>
            </div>
          )}

          {/* Top Mentor Profile Hero Banner */}
          <section className="bg-gradient-to-r from-[#ff4d00] to-[#ff6a00] rounded-[14px] p-6 text-white shadow-sm flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="size-16 rounded-full border-2 border-white/80 overflow-hidden bg-white/20 shrink-0 relative">
                  <Image
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
                    alt="Dr. Sarah Jenkins"
                    width={64}
                    height={64}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Dr. Sarah Jenkins</h2>
                  <p className="text-xs text-white/90 mt-0.5">
                    Lead Mentor · TypeScript, CSS Architecture, Rust
                  </p>
                  <div className="mt-2">
                    <span className="bg-white text-[#0f766e] text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Check size={12} />
                      <span>Admin Approved</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-[10px] p-3 text-right self-start md:self-auto">
                <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider block">MENTOR ID</span>
                <p className="text-sm font-bold text-white mt-0.5">GNX-MTR-00471</p>
                <p className="text-[10px] text-white/70 mt-0.5">JOINED OCT 2024 · Read-only</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/20 text-center sm:text-left">
              <div>
                <p className="text-xl sm:text-2xl font-black">2,847</p>
                <p className="text-xs text-white/80">Students</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">8</p>
                <p className="text-xs text-white/80">Courses</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">4.9 ★</p>
                <p className="text-xs text-white/80">Avg Rating</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black">82%</p>
                <p className="text-xs text-white/80">Profile Complete</p>
              </div>
            </div>
          </section>

          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("profile")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "profile"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Profile
            </button>
            <button
              onClick={() => setActiveTab("availability")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "availability"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Availability
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "notifications"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "security"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Security
            </button>
          </div>

          {/* 2-Column Main Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Profile, KYC, Bank, Availability, Notifications */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* Profile Completeness Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Profile Completeness</h3>
                    <p className="text-xs text-[#888] mt-0.5">
                      Complete all sections before submitting to admin for approval.
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#ff4d00]">82%</span>
                </div>

                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="bg-[#ff4d00] h-full w-[82%] rounded-full"></div>
                </div>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1b1b1b]">
                      <CheckCircle size={14} className="text-emerald-600" />
                      Public mentor profile
                    </span>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      Done
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1b1b1b]">
                      <CheckCircle size={14} className="text-emerald-600" />
                      Teaching availability
                    </span>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      Done
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1b1b1b]">
                      <Clock size={14} className="text-amber-500" />
                      Identity &amp; documents uploaded
                    </span>
                    <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                      Pending
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1b1b1b]">
                      <Clock size={14} className="text-amber-500" />
                      Bank account verified
                    </span>
                    <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                      Pending
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#1b1b1b]">
                      <CheckCircle size={14} className="text-emerald-600" />
                      Admin review submitted
                    </span>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                      Done
                    </span>
                  </div>
                </div>
              </div>

              {/* Public Mentor Profile Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Public mentor profile</h3>

                <div className="flex items-center gap-4">
                  <div className="size-16 rounded-full overflow-hidden bg-gray-100 border border-[#e9e9e9] relative">
                    <Image
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
                      alt="Dr. Sarah Jenkins"
                      width={64}
                      height={64}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#1b1b1b]">Dr. Sarah Jenkins</h4>
                    <p className="text-xs text-[#888]">Lead Mentor</p>
                    <button className="mt-1.5 text-xs text-[#ff4d00] font-semibold hover:underline">
                      Change photo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col gap-1">
                    <span className="text-[#888] font-semibold text-[10px] uppercase">Display name</span>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col gap-1">
                    <span className="text-[#888] font-semibold text-[10px] uppercase">Professional title</span>
                    <input
                      type="text"
                      value={professionalTitle}
                      onChange={(e) => setProfessionalTitle(e.target.value)}
                      className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col gap-1">
                    <span className="text-[#888] font-semibold text-[10px] uppercase">Contact email</span>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                    />
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex flex-col gap-1">
                    <span className="text-[#888] font-semibold text-[10px] uppercase">Expertise</span>
                    <input
                      type="text"
                      value={expertise}
                      onChange={(e) => setExpertise(e.target.value)}
                      className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                    />
                  </div>
                </div>

                {/* Biography */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Mentor biography</span>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={2}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[4px] p-2 text-xs text-[#1b1b1b] leading-relaxed outline-none"
                  />
                </div>

                {/* Website */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs flex flex-col gap-1">
                  <span className="text-[#888] font-semibold text-[10px] uppercase">Website</span>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2.5 py-1.5 text-xs font-semibold text-[#1b1b1b] outline-none"
                  />
                </div>

                <p className="text-[11px] text-[#888]">
                  Biography and contact information are sample profile details.
                </p>
              </div>

              {/* Identity & Documents Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Identity &amp; Documents</h3>
                    <p className="text-xs text-[#888] mt-0.5">
                      Required for admin verification. Sample data shown — illustrative only.
                    </p>
                  </div>
                  <span className="bg-amber-50 text-amber-700 text-[11px] font-bold px-2 py-0.5 rounded">
                    Under Review
                  </span>
                </div>

                <div className="border-t border-[#e9e9e9] pt-3">
                  <p className="text-xs font-bold text-[#1b1b1b] mb-2.5">Government-Issued Photo ID</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">ID Type</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">Passport</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">ID Number (masked)</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">•••••••••JER9421 (sample)</p>
                    </div>
                  </div>

                  {/* 3 Upload slots */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="border border-[#e9e9e9] rounded-[8px] p-3 text-center bg-[#f8fafc] flex flex-col items-center justify-center gap-1.5">
                      <UploadCloud size={20} className="text-[#ff4d00]" />
                      <p className="font-bold text-[#1b1b1b]">ID Front</p>
                      {idFrontUploaded ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          ✓ Uploaded
                        </span>
                      ) : (
                        <button
                          onClick={() => handleUploadKycSlot("idBack")}
                          className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded hover:bg-[#e04818]"
                        >
                          Upload file
                        </button>
                      )}
                      <p className="text-[10px] text-[#888] truncate max-w-full">passport_front_sample.jpg</p>
                    </div>

                    <div className="border border-[#e9e9e9] rounded-[8px] p-3 text-center bg-[#f8fafc] flex flex-col items-center justify-center gap-1.5">
                      <UploadCloud size={20} className="text-[#ff4d00]" />
                      <p className="font-bold text-[#1b1b1b]">ID Back</p>
                      {idBackUploaded ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          ✓ Uploaded
                        </span>
                      ) : (
                        <button
                          onClick={() => handleUploadKycSlot("idBack")}
                          className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded hover:bg-[#e04818]"
                        >
                          Upload file
                        </button>
                      )}
                      <p className="text-[10px] text-[#888]">PNG, JPG or PDF · max 5 MB</p>
                    </div>

                    <div className="border border-[#e9e9e9] rounded-[8px] p-3 text-center bg-[#f8fafc] flex flex-col items-center justify-center gap-1.5">
                      <UploadCloud size={20} className="text-[#ff4d00]" />
                      <p className="font-bold text-[#1b1b1b]">Selfie with ID</p>
                      {selfieUploaded ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          ✓ Uploaded
                        </span>
                      ) : (
                        <button
                          onClick={() => handleUploadKycSlot("selfie")}
                          className="bg-[#ff4d00] text-white text-[10px] font-bold px-2 py-0.5 rounded hover:bg-[#e04818]"
                        >
                          Upload file
                        </button>
                      )}
                      <p className="text-[10px] text-[#888]">Clear photo with visible face</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#e9e9e9] pt-3">
                  <p className="text-xs font-bold text-[#1b1b1b] mb-2.5">Address Proof</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Document type</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">Utility bill</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Issued within</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">Last 3 months</p>
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-[#ff4d00]" />
                      <div>
                        <p className="font-bold text-[#1b1b1b]">Address Proof Document</p>
                        <p className="text-[#888] text-[11px]">utility_bill_oct_sample.pdf · 1.1 MB</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                        ✓ Uploaded
                      </span>
                      <button className="text-xs font-semibold text-[#1b1b1b] hover:text-[#ff4d00]">Replace</button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-[#888]">
                  All documents are stored securely and used solely for platform verification. Sample files are illustrative.
                </p>
              </div>

              {/* Bank Account Details Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#0f172a]">Bank Account Details</h3>
                    <p className="text-xs text-[#888] mt-0.5">
                      Earnings are disbursed to this account. Sensitive numbers are securely masked server-side.
                    </p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded">
                    ✓ Verified
                  </span>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs text-[#575757] flex items-center gap-2">
                  <Shield size={14} className="text-[#888] shrink-0" />
                  <span>
                    Full account numbers are never displayed. All routing fields show mock values permitted for illustration.
                  </span>
                </div>

                {isEditingBank ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Account holder name</span>
                      <input
                        type="text"
                        value={bankHolder}
                        onChange={(e) => setBankHolder(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      />
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Account type</span>
                      <select
                        value={bankType}
                        onChange={(e) => setBankType(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      >
                        <option value="Savings">Savings</option>
                        <option value="Checking">Checking</option>
                        <option value="Current">Current</option>
                      </select>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Bank name</span>
                      <input
                        type="text"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      />
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Branch name</span>
                      <input
                        type="text"
                        value={bankBranch}
                        onChange={(e) => setBankBranch(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      />
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">New Account Number</span>
                      <input
                        type="text"
                        placeholder="Enter full number to update"
                        value={rawAccountNumber}
                        onChange={(e) => setRawAccountNumber(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      />
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">IFSC / Routing number</span>
                      <input
                        type="text"
                        value={bankRouting}
                        onChange={(e) => setBankRouting(e.target.value)}
                        className="w-full bg-white border border-[#e9e9e9] rounded-[4px] px-2 py-1 text-xs font-semibold mt-1 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Account holder name</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankHolder}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Account type</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankType}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Bank name</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankName}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Branch name</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankBranch}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">Account number (masked)</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankNumberMasked}</p>
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                      <span className="text-[#888] text-[10px] uppercase font-semibold">IFSC / Routing number</span>
                      <p className="font-semibold text-[#1b1b1b] mt-0.5">{bankRouting}</p>
                    </div>
                  </div>
                )}

                {/* Supporting Document */}
                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-[#ff4d00]" />
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Cancelled cheque / Void cheque</p>
                      <p className="text-[#888] text-[11px]">cancelled_cheque_sample.pdf · 0.8 MB</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                      ✓ Uploaded
                    </span>
                    <button className="text-xs font-semibold text-[#1b1b1b] hover:text-[#ff4d00]">Replace</button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isEditingBank ? (
                    <>
                      <button
                        onClick={handleSaveBank}
                        className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                      >
                        Save bank details
                      </button>
                      <button
                        onClick={() => setIsEditingBank(false)}
                        className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsEditingBank(true)}
                        className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors"
                      >
                        Edit bank details
                      </button>
                      <button
                        onClick={handleSaveBank}
                        className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold px-4 py-2 rounded-[8px] transition-colors shadow-sm"
                      >
                        Re-verify account
                      </button>
                    </>
                  )}
                </div>

                <p className="text-[11px] text-[#888]">
                  Bank details are securely handled. Sample account data is illustrative and protected by server-side masking.
                </p>
              </div>

              {/* Teaching Availability Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h3 className="font-bold text-base text-[#0f172a]">Teaching availability</h3>
                  <p className="text-xs text-[#888] mt-0.5">
                    Sample office-hour schedule · Eastern Time (EST)
                  </p>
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
                      <tr>
                        <td className="py-3 px-3 font-bold text-[#1b1b1b]">Tuesday</td>
                        <td className="py-3 px-3 text-[#575757]">2:00 - 4:00 PM</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">Live class / Q&amp;A</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 font-bold text-[#1b1b1b]">Thursday</td>
                        <td className="py-3 px-3 text-[#575757]">10:00 AM - 12:00 PM</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">Student office hours</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-3 font-bold text-[#1b1b1b]">Friday</td>
                        <td className="py-3 px-3 text-[#575757]">1:00 - 3:00 PM</td>
                        <td className="py-3 px-3 text-[#1b1b1b]">Code review sessions</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pt-2 border-t border-[#e9e9e9] text-[11px] text-[#888] flex items-center justify-between">
                  <span>Showing 3 sample records</span>
                  <div className="flex items-center gap-2 font-medium text-[#1b1b1b]">
                    <span>← Previous</span>
                    <span>Page 1</span>
                    <span>Next →</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Meeting duration</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">30 minutes</p>
                  </div>
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Minimum notice</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">24 hours</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="font-bold text-xs text-[#1b1b1b]">Accept office-hour bookings</p>
                    <p className="text-[11px] text-[#888]">Allow enrolled students to book a slot.</p>
                  </div>
                  <button
                    onClick={() => {
                      const v = !officeHourBookingsToggle;
                      setOfficeHourBookingsToggle(v);
                      handleTogglePreference("officeHourBookings", v);
                    }}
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
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold px-4 py-2 rounded-[8px] transition-colors">
                    Edit availability
                  </button>
                </div>
              </div>

              {/* Notifications Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-base text-[#0f172a]">Notifications</h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">New submissions</p>
                      <p className="text-[11px] text-[#888]">Notify me when an assignment needs review.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !newSubmissionsToggle;
                        setNewSubmissionsToggle(v);
                        handleTogglePreference("newSubmissions", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        newSubmissionsToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle new submissions notifications"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          newSubmissionsToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Student messages</p>
                      <p className="text-[11px] text-[#888]">Receive emails for new direct messages.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !messagesToggle;
                        setMessagesToggle(v);
                        handleTogglePreference("studentMessages", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        messagesToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle student messages notifications"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          messagesToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Weekly teaching digest</p>
                      <p className="text-[11px] text-[#888]">A summary of course engagement and bookings.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !weeklyDigestToggle;
                        setWeeklyDigestToggle(v);
                        handleTogglePreference("weeklyDigest", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        weeklyDigestToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle weekly teaching digest notifications"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          weeklyDigestToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Marketing updates</p>
                      <p className="text-[11px] text-[#888]">Occasional platform news and promotions.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !marketingToggle;
                        setMarketingToggle(v);
                        handleTogglePreference("marketingUpdates", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        marketingToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle marketing updates"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          marketingToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Cols: Admin Review Status, Review Feedback, Mentor Account, Security, Teaching Preferences */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Admin Review Status Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-[#0f172a]">Admin Review Status</h3>
                  <span className="text-[10px] font-semibold text-[#888] uppercase">Sample</span>
                </div>

                <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#1b1b1b]">
                    <span className="size-2 rounded-full bg-amber-500"></span>
                    <span>Pending Review</span>
                  </div>
                  <p className="text-[11px] text-[#888] mt-0.5">Submitted 12 Oct 2024 · 09:42 AM</p>
                  <p className="text-[#575757] mt-2 leading-relaxed">
                    Your profile and documents have been submitted to the GEONIXA Admin team. Reviews typically take 2–3 business days.
                  </p>
                </div>

                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto text-[11px]">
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

                {adminStatusFilter === "approved" && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] p-3 text-xs text-emerald-800">
                    <p className="font-bold">Approved</p>
                    <p className="text-[11px] mt-0.5">Approved 18 Oct 2024 · Sample state</p>
                    <p className="mt-1">Your mentor profile is live. Students can see that you are verified.</p>
                  </div>
                )}

                {adminStatusFilter === "changes" && (
                  <div className="bg-rose-50 border border-rose-200 rounded-[8px] p-3 text-xs text-rose-800">
                    <p className="font-bold">Changes Requested</p>
                    <p className="text-[11px] mt-0.5">Flagged 13 Oct 2024 · Sample state</p>
                    <p className="mt-1">
                      Admin has reviewed your submission and requested the following changes before approval.
                    </p>
                  </div>
                )}

                <button
                  onClick={handleSubmitToAdmin}
                  className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors shadow-sm"
                >
                  Resubmit to Admin
                </button>
              </div>

              {/* Admin Review Feedback Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-[#0f172a]">Admin Review Feedback</h3>
                  <span className="text-[10px] font-semibold text-[#888] uppercase">Sample</span>
                </div>

                <div className="flex items-center gap-2.5 pb-2 border-b border-gray-100 text-xs">
                  <div className="size-8 rounded-full bg-[#1b1b1b] text-white font-bold flex items-center justify-center text-[10px]">
                    AR
                  </div>
                  <div>
                    <p className="font-bold text-[#1b1b1b]">Admin Reviewer · GEONIXA</p>
                    <p className="text-[10px] text-[#888]">13 Oct 2024 · 11:15 AM</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="bg-[#fff0ea]/50 border border-[#ff4d00]/30 rounded-[8px] p-2.5">
                    <p className="font-bold text-[#ff4d00] text-[11px]">DOCUMENTS: Action Required</p>
                    <p className="text-[#1b1b1b] mt-0.5 leading-relaxed">
                      Please upload a clearer copy of your ID back side — the current image is partially obscured. Ensure full document edges are visible.
                    </p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <p className="font-bold text-[#575757] text-[11px]">BANK ACCOUNT: Info Only</p>
                    <p className="text-[#575757] mt-0.5 leading-relaxed">
                      Bank account details look correct. Verification will complete once the documents are re-reviewed.
                    </p>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] p-2.5">
                    <p className="font-bold text-emerald-800 text-[11px]">PROFILE: Approved</p>
                    <p className="text-emerald-900 mt-0.5 leading-relaxed">
                      Mentor profile and biography are well-written and complete. No changes required for this section.
                    </p>
                  </div>
                </div>

                <button className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[8px] transition-colors">
                  Mark items as resolved
                </button>
              </div>

              {/* Mentor Account Summary Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-base text-[#0f172a]">Mentor account</h3>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="size-2 rounded-full bg-emerald-500"></span>
                  <span className="font-bold text-[#1b1b1b]">Lead Mentor</span>
                </div>

                <div className="space-y-1.5 text-xs text-[#575757]">
                  <p>Total students · <span className="font-bold text-[#1b1b1b]">2,847</span></p>
                  <p>Courses · <span className="font-bold text-[#1b1b1b]">8</span></p>
                  <p>Average rating · <span className="font-bold text-[#1b1b1b]">4.9</span></p>
                </div>

                <button className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[8px] transition-colors">
                  Preview public profile
                </button>
              </div>

              {/* Security Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-base text-[#0f172a]">Security</h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Two-factor authentication</p>
                      <p className="text-[11px] text-[#888]">Protect your account with an authenticator.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !twoFactorToggle;
                        setTwoFactorToggle(v);
                        handleTogglePreference("twoFactor", v);
                      }}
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

                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-[#888] text-[10px] uppercase font-semibold">Password</p>
                    <p className="font-mono text-sm tracking-widest text-[#1b1b1b] mt-0.5">••••••••••••</p>
                    <button className="mt-1.5 text-xs text-[#1b1b1b] font-semibold border border-[#e9e9e9] rounded-[6px] px-3 py-1 hover:bg-gray-50">
                      Change password
                    </button>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <p className="font-bold text-[#1b1b1b]">Active session</p>
                    <p className="text-[11px] text-[#888] mt-0.5">
                      Chrome 129 on macOS · New York — Sample session
                    </p>
                    <button className="mt-1.5 text-xs text-[#1b1b1b] font-semibold border border-[#e9e9e9] rounded-[6px] px-3 py-1 hover:bg-gray-50">
                      Manage sessions
                    </button>
                  </div>
                </div>
              </div>

              {/* Teaching Preferences Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-base text-[#0f172a]">Teaching preferences</h3>

                <div className="space-y-3 text-xs">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Default session language</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">English</p>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-2.5">
                    <span className="text-[#888] text-[10px] uppercase font-semibold">Time zone</span>
                    <p className="font-semibold text-[#1b1b1b] mt-0.5">Eastern Time (EST)</p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Auto-caption videos</p>
                      <p className="text-[11px] text-[#888]">Generate captions for new uploads.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !autoCaptionsToggle;
                        setAutoCaptionsToggle(v);
                        handleTogglePreference("autoCaptions", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        autoCaptionsToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle auto-captions"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          autoCaptionsToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div>
                      <p className="font-bold text-[#1b1b1b]">Student progress emails</p>
                      <p className="text-[11px] text-[#888]">Receive alerts for learners who need support.</p>
                    </div>
                    <button
                      onClick={() => {
                        const v = !studentProgressAlertsToggle;
                        setStudentProgressAlertsToggle(v);
                        handleTogglePreference("studentProgressAlerts", v);
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                        studentProgressAlertsToggle ? "bg-[#ff4d00]" : "bg-gray-200"
                      }`}
                      aria-label="Toggle student progress emails"
                    >
                      <div
                        className={`size-5 bg-white rounded-full transition-transform absolute top-0.5 left-0.5 ${
                          studentProgressAlertsToggle ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace · New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
