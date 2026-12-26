"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import MentorIdFront from "@/components/id-cards/MentorIdFront";
import MentorIdBack from "@/components/id-cards/MentorIdBack";
import { getMentorProfileData, updateMentorProfileData, uploadMentorFile } from "@/lib/api";
import {
  Menu,
  CheckCircle,
  AlertCircle,
  Lock,
  ShieldCheck,
  Building,
  User,
  Briefcase,
  RotateCw,
  Printer,
  Download,
  Save,
  RefreshCw,
  Award,
  UploadCloud,
  Camera,
  Trash2,
  Loader2,
} from "lucide-react";

function MentorProfileContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  // Profile Form States
  const [displayName, setDisplayName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [professionalTitle, setProfessionalTitle] = useState("");
  const [expertise, setExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState<number | string>("");
  const [website, setWebsite] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  const [idType, setIdType] = useState("Aadhaar Card");
  const [idNumber, setIdNumber] = useState("");

  const [bankName, setBankName] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscRouting, setIfscRouting] = useState("");

  const [mentorIdNumber, setMentorIdNumber] = useState("GNX-MN-001");
  const [issueDate, setIssueDate] = useState<string>("");
  const [profileCompletion, setProfileCompletion] = useState(10);
  const [idCardIssued, setIdCardIssued] = useState(false);
  const [missingSections, setMissingSections] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [validationWarning, setValidationWarning] = useState<string | null>(null);

  const [checklist, setChecklist] = useState({
    emailGranted: true,
    personalInfo: false,
    professionalExpertise: false,
    kycIdentity: false,
    bankingDetails: false,
  });

  // ID Card view state (front / back)
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4500);
  };

  const handlePhotoUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoUploadError("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoUploadError("Image size must be less than 5MB.");
      return;
    }

    setPhotoUploadError(null);
    setUploadingPhoto(true);

    // Immediate preview with FileReader
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        setAvatarUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);

    try {
      const uploadRes = await uploadMentorFile(file);
      if (uploadRes?.url) {
        setAvatarUrl(uploadRes.url);
      }
    } catch (err) {
      console.warn("Upload endpoint failed, fallback to local base64:", err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMentorProfileData(emailParam);
      if (data) {
        setDisplayName(data.displayName || "");
        setContactEmail(data.contactEmail || emailParam || "");
        setPhone(data.phone || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatarUrl || "");
        setProfessionalTitle(data.professionalTitle || "");
        setExpertise(data.expertise || "");
        setYearsOfExperience(data.yearsOfExperience || "");
        setWebsite(data.website || "");
        setLinkedinUrl(data.linkedinUrl || "");
        setIdType(data.idType || "Aadhaar Card");
        setIdNumber(data.idNumber || data.idNumberMasked || "");
        setBankName(data.bankName || "");
        setAccountHolderName(data.accountHolderName || data.displayName || "");
        setAccountNumber(data.accountNumber || data.accountNumberMasked || "");
        setIfscRouting(data.ifscRouting || "");
        setMentorIdNumber(data.mentorIdNumber || "GNX-MN-001");
        const parsedIssueDate = data.issueDate
          || (data.createdAt ? new Date(data.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }));
        setIssueDate(parsedIssueDate);
        setProfileCompletion(typeof data.profileCompletion === "number" ? data.profileCompletion : 10);
        setIdCardIssued(Boolean(data.idCardIssued || (data.profileCompletion || 0) >= 100));
        if (data.missingSections) setMissingSections(data.missingSections);
        if (data.checklist) setChecklist(data.checklist);
      }
    } catch (err: unknown) {
      console.warn("Could not load authenticated mentor profile, initializing baseline:", err);
      if (emailParam) {
        setContactEmail(emailParam);
        setDisplayName(emailParam.split("@")[0].replace(/[._]/g, " "));
      }
    } finally {
      setLoading(false);
    }
  }, [emailParam]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        loadProfile();
      }
    });
    return () => {
      active = false;
    };
  }, [loadProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationWarning(null);

    // Strict validation: every single section and photo is mandatory
    if (!avatarUrl || avatarUrl.trim().length < 5) {
      setValidationWarning("Official Profile Photo is strictly mandatory. Please upload your photo before submitting.");
      showToast("⚠️ Official Profile Photo is strictly mandatory.");
      return;
    }
    if (!displayName.trim() || !phone.trim() || !bio.trim()) {
      setValidationWarning("Personal & Contact Information (Full Name, Phone Number, Teaching Biography) is strictly mandatory.");
      showToast("⚠️ Please fill in all required Personal Information fields.");
      return;
    }
    if (!professionalTitle.trim() || !expertise.trim()) {
      setValidationWarning("Professional Expertise (Faculty Title and Core Skills) is strictly mandatory.");
      showToast("⚠️ Please fill in Faculty Title and Core Skills.");
      return;
    }
    if (!idType.trim() || !idNumber.trim()) {
      setValidationWarning("Government ID & KYC Proof (Identity Document Type and Document Number) is strictly mandatory.");
      showToast("⚠️ Government ID and Document Number are mandatory.");
      return;
    }
    if (!bankName.trim() || !accountHolderName.trim() || !accountNumber.trim() || !ifscRouting.trim()) {
      setValidationWarning("Banking & Payout Credentials (Bank Name, Account Holder Name, Account Number, IFSC) is strictly mandatory.");
      showToast("⚠️ All banking credentials are required for verification.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        email: contactEmail,
        displayName,
        phone,
        bio,
        avatarUrl,
        professionalTitle,
        expertise,
        yearsOfExperience: Number(yearsOfExperience) || 0,
        website,
        linkedinUrl,
        idType,
        idNumber,
        bankName,
        accountHolderName,
        accountNumber,
        ifscRouting,
      };

      const res = await updateMentorProfileData(payload);
      if (res && res.profile) {
        setProfileCompletion(res.profile.profileCompletion || 0);
        setIdCardIssued(Boolean(res.profile.idCardIssued));
        if (res.profile.missingSections) setMissingSections(res.profile.missingSections);
        if (res.profile.checklist) setChecklist(res.profile.checklist);
        if (res.profile.mentorIdNumber) setMentorIdNumber(res.profile.mentorIdNumber);

        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);

        if (res.profile.profileCompletion >= 100) {
          showToast("🎉 Congratulations! Your profile is 100% complete. Your Official ID Card is unlocked!");
        } else {
          showToast(`Profile updated! Current completion: ${res.profile.profileCompletion}%.`);
        }
      }
    } catch (err: unknown) {
      console.error(err);
      const errorMsg = err instanceof Error ? err.message : "Failed to save profile. Please check your inputs.";
      alert(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const is100Percent = profileCompletion >= 100 || idCardIssued;

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F8FAFC] font-['Outfit',sans-serif] flex text-left">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] px-5 sm:px-8 lg:px-10 h-20 shrink-0 flex items-center transition-all">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-3 shrink-0">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Toggle navigation menu"
              >
                <Menu size={22} />
              </button>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight whitespace-nowrap">
                  Mentor Profile & ID Card Studio
                </h1>
                <span className="px-2 py-0.5 bg-orange-100 text-[#FF5500] text-[10px] font-mono font-bold rounded-md">
                  {mentorIdNumber}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSubmit}
                disabled={saving || loading}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>{saving ? "Saving..." : "Save Profile"}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Toast */}
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-2 bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMsg}</span>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 max-w-[1500px] w-full mx-auto space-y-6">
          {/* Top Profile Completion Status Banner */}
          <div className={`p-6 rounded-3xl border shadow-sm transition-all ${
            is100Percent
              ? "bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-emerald-200"
              : "bg-white border-slate-200"
          }`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                    is100Percent ? "bg-emerald-200 text-emerald-900" : "bg-amber-100 text-amber-900"
                  }`}>
                    {is100Percent ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> : <AlertCircle className="w-3.5 h-3.5 text-amber-700" />}
                    {is100Percent ? "100% Verified Profile" : `Profile Incomplete (${profileCompletion}%)`}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">· ID Card Status:</span>
                  <span className={`text-xs font-bold ${is100Percent ? "text-emerald-700" : "text-amber-700"}`}>
                    {is100Percent ? "Unlocked & Issued" : "Locked (Requires 100%)"}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  {is100Percent
                    ? "Your Official Mentor ID Card is Ready!"
                    : "Complete Your Remaining Profile Details"}
                </h2>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {is100Percent
                    ? "All personal, academic, KYC, and banking verifications are 100% completed. You are authorized to host cohorts and live workshops."
                    : "Admin granted access to your email. Fill out each section below (Personal, Expertise, ID Proof, and Bank) to reach 100% and generate your official credential card."}
                </p>
              </div>

              {/* Progress Dial */}
              <div className="flex items-center gap-4 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 shrink-0">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completion</p>
                  <p className={`text-3xl font-black ${is100Percent ? "text-emerald-600" : "text-[#FF5500]"}`}>
                    {profileCompletion}%
                  </p>
                  <p className="text-[10px] text-slate-500 font-semibold">Target: 100%</p>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-slate-200 relative flex items-center justify-center">
                  <div
                    className={`absolute inset-0 rounded-full border-4 ${
                      is100Percent ? "border-emerald-500" : "border-[#FF5500]"
                    }`}
                    style={{
                      clipPath: `polygon(50% 50%, 50% 0%, ${
                        profileCompletion >= 25 ? "100% 0%," : ""
                      }${profileCompletion >= 50 ? "100% 100%," : ""}${
                        profileCompletion >= 75 ? "0% 100%," : ""
                      }0% 0%)`,
                    }}
                  />
                  <Award className={`w-6 h-6 ${is100Percent ? "text-emerald-600" : "text-[#FF5500]"}`} />
                </div>
              </div>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-5 pt-5 border-t border-slate-200/60 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-semibold bg-emerald-100/60 px-3 py-1.5 rounded-xl">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">Email Access (10%)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-xl truncate ${
                checklist.personalInfo ? "bg-emerald-100/60 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.personalInfo ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-400 shrink-0" />}
                <span className="truncate">Personal Info (25%)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-xl truncate ${
                checklist.professionalExpertise ? "bg-emerald-100/60 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.professionalExpertise ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-400 shrink-0" />}
                <span className="truncate">Expertise (25%)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-xl truncate ${
                checklist.kycIdentity ? "bg-emerald-100/60 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.kycIdentity ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-400 shrink-0" />}
                <span className="truncate">ID Proof (20%)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-semibold px-3 py-1.5 rounded-xl truncate ${
                checklist.bankingDetails ? "bg-emerald-100/60 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.bankingDetails ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-400 shrink-0" />}
                <span className="truncate">Bank Details (20%)</span>
              </div>
            </div>
          </div>

          {/* Main 2-Column Grid: Left Profile Form, Right ID Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Profile Form (7 cols) */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
              {validationWarning && (
                <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl flex items-start gap-3 text-rose-800 text-xs shadow-xs animate-in fade-in">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold text-rose-900">Mandatory Details Required</p>
                    <p className="mt-0.5 leading-relaxed text-rose-700 font-medium">{validationWarning}</p>
                  </div>
                </div>
              )}
              {/* Section 1: Personal Information */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF5500] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">1. Personal & Contact Information</h3>
                    <p className="text-[11px] text-[#64748B]">Your public identity and educator details</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Ramesh Kumar"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Granted Access Email <span className="text-slate-400 font-normal">(Locked)</span>
                    </label>
                    <input
                      type="email"
                      readOnly
                      value={contactEmail}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>
                        Official Profile Photo <span className="text-rose-500">* (Upload Required)</span>
                      </span>
                      {avatarUrl ? (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Photo Uploaded
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-rose-500 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Mandatory
                        </span>
                      )}
                    </label>

                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl hover:border-[#FF5500]/50 transition-colors">
                      {avatarUrl ? (
                        <div className="relative group shrink-0">
                          <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#FF5500] shadow-sm bg-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={avatarUrl}
                              alt="Profile Preview"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setAvatarUrl("")}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center shadow-md transition-all cursor-pointer"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-200 flex flex-col items-center justify-center text-[#FF5500] shrink-0">
                          <Camera className="w-7 h-7" />
                          <span className="text-[9px] font-bold mt-1 uppercase">Upload</span>
                        </div>
                      )}

                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                          <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-[#FF5500] hover:text-[#FF5500] rounded-xl text-xs font-bold text-slate-700 shadow-sm transition-all active:scale-95">
                            {uploadingPhoto ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF5500]" />
                            ) : (
                              <UploadCloud className="w-3.5 h-3.5 text-[#FF5500]" />
                            )}
                            <span>{uploadingPhoto ? "Uploading Photo..." : avatarUrl ? "Change Photo File" : "Choose Photo File"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handlePhotoUpload(file);
                              }}
                            />
                          </label>
                          {avatarUrl && (
                            <button
                              type="button"
                              onClick={() => setAvatarUrl("")}
                              className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1.5">
                          Upload high-resolution educator headshot (PNG, JPG, WebP up to 5MB). Photo upload is mandatory for verified ID badge issuance.
                        </p>
                        {photoUploadError && (
                          <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1 justify-center sm:justify-start">
                            <AlertCircle className="w-3.5 h-3.5" /> {photoUploadError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Teaching Biography <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your teaching philosophy, domain experience, and how you mentor students..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors leading-relaxed"
                  />
                </div>
              </div>

              {/* Section 2: Professional Expertise */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">2. Professional Expertise & Experience</h3>
                    <p className="text-[11px] text-[#64748B]">Domain specialties, industry track record, and social links</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Faculty Title / Role <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lead Cloud Architect"
                      value={professionalTitle}
                      onChange={(e) => setProfessionalTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Years of Experience <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      placeholder="e.g. 8"
                      value={yearsOfExperience}
                      onChange={(e) => setYearsOfExperience(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Technical Expertise & Core Skills <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fullstack TypeScript, React, Next.js, Docker, Kubernetes"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn Profile</label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Portfolio or Website</label>
                    <input
                      type="url"
                      placeholder="https://myportfolio.dev"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Government KYC Proof */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">3. Government ID & KYC Proof</h3>
                    <p className="text-[11px] text-[#64748B]">Mandatory for educator verification and official badge issuance</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Identity Document Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={idType}
                      onChange={(e) => setIdType(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="Aadhaar Card">Aadhaar Card</option>
                      <option value="PAN Card">PAN Card</option>
                      <option value="Passport">Passport</option>
                      <option value="Voter ID">Voter ID</option>
                      <option value="Driving License">Driving License</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Document Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 5482 9182 4382 or ABCDE1234F"
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Banking & Payout Credentials */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">4. Banking & Payout Credentials</h3>
                    <p className="text-[11px] text-[#64748B]">Direct compensation for cohort instruction and mentoring</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Bank Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HDFC Bank, SBI, ICICI"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Account Holder Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Name as on Bank Account"
                      value={accountHolderName}
                      onChange={(e) => setAccountHolderName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Account Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 50100293847291"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      IFSC / Routing Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HDFC0001234"
                      value={ifscRouting}
                      onChange={(e) => setIfscRouting(e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-[#FF5500] focus:bg-white transition-colors font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Submit Action */}
              <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200">
                <span className="text-xs text-slate-500">
                  {is100Percent
                    ? "✓ Profile is 100% complete and saved in MongoDB"
                    : `Current progress: ${profileCompletion}%. Save to update your completion percentage.`}
                </span>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
                >
                  {saving ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : saveSuccess ? (
                    <CheckCircle className="w-4 h-4 text-emerald-200" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving ? "Updating..." : saveSuccess ? "Saved!" : "Save & Update Profile"}</span>
                </button>
              </div>
            </form>

            {/* Right Column: OFFICIAL ID CARD TYPE PROFILE CARD (5 cols) */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col items-center">
                <div className="w-full flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🪪</span>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">GEONIXA Certified Mentor ID Card</h3>
                      <p className="text-[11px] text-[#64748B]">Official teaching credential</p>
                    </div>
                  </div>

                  {is100Percent && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setIsCardFlipped((prev) => !prev)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        title="Flip card front/back"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>{isCardFlipped ? "Front" : "Back"}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Display Area: LOCKED vs UNLOCKED */}
                <div className="my-6 relative flex flex-col items-center justify-center w-full">
                  {is100Percent ? (
                    /* UNLOCKED: Official GEONIXA Mentor ID Card */
                    <div className="animate-in fade-in zoom-in-95 duration-300">
                      {!isCardFlipped ? (
                        <MentorIdFront
                          name={displayName || "Curriculum Mentor"}
                          title={professionalTitle || "Faculty Educator"}
                          idNumber={mentorIdNumber}
                          email={contactEmail}
                          avatarUrl={avatarUrl}
                          issueDate={issueDate || undefined}
                          isOfficial={true}
                        />
                      ) : (
                        <MentorIdBack
                          name={displayName || "Curriculum Mentor"}
                          idNumber={mentorIdNumber}
                          email={contactEmail}
                          courseScope={expertise || "Distributed Systems & Fullstack Architecture"}
                          issueDate={issueDate || undefined}
                          validThrough="Until Leaving GEONIXA"
                        />
                      )}
                    </div>
                  ) : (
                    /* LOCKED STATE: Profile < 100% */
                    <div className="relative w-[360px] h-[650px] rounded-[24px] border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center p-6 text-center select-none shadow-sm overflow-hidden">
                      {/* Ghost card background outline */}
                      <div className="absolute inset-0 opacity-10 bg-gradient-to-b from-[#2D5A43] to-slate-900 pointer-events-none" />

                      <div className="relative z-10 flex flex-col items-center max-w-xs space-y-3">
                        <div className="w-16 h-16 rounded-3xl bg-amber-100 border-2 border-amber-300 text-amber-700 flex items-center justify-center shadow-lg animate-pulse">
                          <Lock className="w-8 h-8" />
                        </div>

                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider rounded-full">
                          ID Card Locked · {profileCompletion}% Completed
                        </span>

                        <h4 className="text-lg font-black text-[#0F172A] leading-tight">
                          100% Profile Completion Required
                        </h4>

                        <p className="text-xs text-slate-500 leading-relaxed">
                          Your official GEONIXA Educator ID Card is automatically generated and issued once all 4 sections are 100% complete.
                        </p>

                        {/* Missing Items List */}
                        {missingSections.length > 0 && (
                          <div className="w-full bg-white border border-slate-200 rounded-2xl p-3 text-left space-y-1.5 shadow-xs">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Remaining to Unlock:
                            </p>
                            <ul className="space-y-1 text-[11px] text-slate-700 font-semibold">
                              {missingSections.map((sec, idx) => (
                                <li key={idx} className="flex items-center gap-1.5 text-amber-800">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                  <span className="truncate">{sec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* ID Card Footer Actions (Active when 100%) */}
                {is100Percent ? (
                  <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="text-left">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ID Credential</span>
                      <span className="text-xs font-mono font-bold text-[#0F172A]">{mentorIdNumber}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2 bg-[#2D5A43] hover:bg-[#1B3B2B] text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Badge</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 text-center italic">
                    Fill remaining details on the left and click &quot;Save &amp; Update Profile&quot; to unlock.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function MentorProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs font-semibold text-slate-500">Loading mentor profile studio...</div>}>
      <MentorProfileContent />
    </Suspense>
  );
}
