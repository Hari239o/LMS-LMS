"use client";

import { useState, useEffect, useCallback } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  RotateCw, 
  Users, 
  Gift, 
  Sparkles, 
  Search, 
  Download, 
  Phone, 
  Mail, 
  Tag, 
  DollarSign, 
  UserPlus, 
  RefreshCw, 
  Copy, 
  Check,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  X,
  Award,
} from "lucide-react";

interface PrizeWon {
  sliceId: string;
  label: string;
  code: string;
  discount: number;
  type: string;
  claimedAt: number;
}

interface AwardedGift {
  giftId: string;
  title: string;
  code: string;
  giftType: string;
  awardedAt: number;
  leadId?: string;
  friendName?: string;
  courseTitle?: string;
  note?: string;
}

interface ReferredFriend {
  leadId: string;
  friendName: string;
  friendEmail: string;
  friendPhone: string;
  courseId: string;
  courseTitle: string;
  listedPrice: number;
  halfPrice: number;
  discountCode: string;
  status: 'NEW_LEAD' | 'CONTACTED' | 'COURSE_PURCHASED' | 'HALF_PRICE_ENROLLED' | 'DISQUALIFIED';
  bonusAwarded?: boolean;
  createdAt: number;
}

interface StudentSpinLead {
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  spinsUsed: number;
  totalAllowedSpins: number;
  bonusSpins: number;
  spinStatus: 'ACTIVE' | 'TEMP_REVOKED' | 'PERM_REVOKED';
  revokedReason?: string;
  revokedAt?: number;
  awardedGifts: AwardedGift[];
  prizesWon: PrizeWon[];
  referredFriends: ReferredFriend[];
  createdAt: number;
  updatedAt: number;
}

interface SpinMetrics {
  totalSpins: number;
  totalLeads: number;
  totalReferredFriends: number;
  halfPricePipelineValue: number;
  totalHalfPriceEnrolled: number;
  totalRevokedStudents?: number;
}

export default function AdminSpinResultsPage() {
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [metrics, setMetrics] = useState<SpinMetrics>({
    totalSpins: 0,
    totalLeads: 0,
    totalReferredFriends: 0,
    halfPricePipelineValue: 0,
    totalHalfPriceEnrolled: 0,
    totalRevokedStudents: 0,
  });
  const [students, setStudents] = useState<StudentSpinLead[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [referralFilter, setReferralFilter] = useState("ALL");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  // Revocation Modal State
  const [revokeModalOpen, setRevokeModalOpen] = useState(false);
  const [selectedStudentForRevoke, setSelectedStudentForRevoke] = useState<StudentSpinLead | null>(null);
  const [revokeType, setRevokeType] = useState<'TEMP_REVOKED' | 'PERM_REVOKED'>('TEMP_REVOKED');
  const [revokeReason, setRevokeReason] = useState("");
  const [revokeSubmitting, setRevokeSubmitting] = useState(false);

  // Grant Spin & Gift Modal State (when friend buys course)
  const [grantModalOpen, setGrantModalOpen] = useState(false);
  const [selectedStudentForGrant, setSelectedStudentForGrant] = useState<StudentSpinLead | null>(null);
  const [selectedLeadForGrant, setSelectedLeadForGrant] = useState<ReferredFriend | null>(null);
  const [bonusSpinsToAdd, setBonusSpinsToAdd] = useState(1);
  const [giftTitle, setGiftTitle] = useState("VIP 1-on-1 Mentor Mock Interview Pass");
  const [giftCode, setGiftCode] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [grantSubmitting, setGrantSubmitting] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    showToast(`Copied "${text}" to clipboard!`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const loadSpinResults = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/spin-results");
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
        setStudents(data.students);
      }
    } catch (err) {
      console.error("Error loading spin results:", err);
      showToast("Failed to load spin results.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function initResults() {
      try {
        const res = await fetch("/api/admin/spin-results");
        const data = await res.json();
        if (mounted && data.success) {
          setMetrics(data.metrics);
          setStudents(data.students);
        }
      } catch (err) {
        console.error("Error loading spin results:", err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    initResults();
    return () => {
      mounted = false;
    };
  }, []);

  // Handle lead status updates
  const handleUpdateStatus = async (leadId: string, newStatus: ReferredFriend['status']) => {
    try {
      setUpdatingLeadId(leadId);
      const res = await fetch("/api/admin/spin-results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, status: newStatus }),
      });
      if (res.ok) {
        showToast(`Lead status updated to ${newStatus.replace('_', ' ')}!`);
        setStudents(prev => prev.map(s => ({
          ...s,
          referredFriends: s.referredFriends.map(f => f.leadId === leadId ? { ...f, status: newStatus } : f)
        })));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdatingLeadId(null);
    }
  };

  // Open Revoke Modal
  const openRevokeModal = (student: StudentSpinLead, type: 'TEMP_REVOKED' | 'PERM_REVOKED') => {
    setSelectedStudentForRevoke(student);
    setRevokeType(type);
    setRevokeReason(type === 'TEMP_REVOKED' ? "Temporary review of guest referrals" : "Referral policy violation");
    setRevokeModalOpen(true);
  };

  // Submit Revocation
  const handleRevokeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForRevoke) return;

    try {
      setRevokeSubmitting(true);
      const res = await fetch("/api/admin/spin-results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SET_SPIN_STATUS",
          studentId: selectedStudentForRevoke.studentId,
          studentEmail: selectedStudentForRevoke.studentEmail,
          status: revokeType,
          reason: revokeReason,
        }),
      });

      if (res.ok) {
        showToast(`Student spins ${revokeType === 'PERM_REVOKED' ? 'permanently revoked' : 'temporarily paused'}.`);
        setRevokeModalOpen(false);
        setSelectedStudentForRevoke(null);
        await loadSpinResults();
      }
    } catch (err) {
      console.error("Failed to revoke spins:", err);
      showToast("Failed to revoke spins.");
    } finally {
      setRevokeSubmitting(false);
    }
  };

  // Restore Spins
  const handleRestoreSpins = async (student: StudentSpinLead) => {
    try {
      const res = await fetch("/api/admin/spin-results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESTORE_SPINS",
          studentId: student.studentId,
          studentEmail: student.studentEmail,
        }),
      });

      if (res.ok) {
        showToast(`Spins successfully restored for ${student.studentName}!`);
        await loadSpinResults();
      }
    } catch (err) {
      console.error("Failed to restore spins:", err);
      showToast("Failed to restore spins.");
    }
  };

  // Open Grant Modal (When Friend Enrolls)
  const openGrantModal = (student: StudentSpinLead, lead?: ReferredFriend) => {
    setSelectedStudentForGrant(student);
    setSelectedLeadForGrant(lead || null);
    setBonusSpinsToAdd(1);
    const friendInitials = lead?.friendName ? lead.friendName.slice(0, 4).toUpperCase() : "GIFT";
    const codeSuffix = (student.studentId || "9908").slice(-4).padStart(4, "0");
    setGiftCode(`VIP-${friendInitials}-${codeSuffix}`);
    setGiftTitle("VIP 1-on-1 Mentor Mock Interview Pass");
    setGiftNote(lead ? `Referred friend ${lead.friendName} enrolled in ${lead.courseTitle}!` : "Special referral bonus grant");
    setGrantModalOpen(true);
  };

  // Submit Grant Spin & Gift
  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForGrant) return;

    try {
      setGrantSubmitting(true);
      const res = await fetch("/api/admin/spin-results", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GRANT_SPIN_AND_GIFT",
          studentId: selectedStudentForGrant.studentId,
          studentEmail: selectedStudentForGrant.studentEmail,
          leadId: selectedLeadForGrant?.leadId,
          bonusSpinsToAdd,
          giftTitle,
          giftCode: giftCode.toUpperCase(),
          giftType: "EXCLUSIVE_GIFT",
          friendName: selectedLeadForGrant?.friendName,
          courseTitle: selectedLeadForGrant?.courseTitle,
          note: giftNote,
        }),
      });

      if (res.ok) {
        showToast(`Unlocked +${bonusSpinsToAdd} spin & granted gift "${giftTitle}"!`);
        setGrantModalOpen(false);
        setSelectedStudentForGrant(null);
        setSelectedLeadForGrant(null);
        await loadSpinResults();
      }
    } catch (err) {
      console.error("Failed to grant spin & gift:", err);
      showToast("Failed to grant spin & gift.");
    } finally {
      setGrantSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    if (students.length === 0) return;

    const rows: string[] = [
      ["Student Name", "Student Email", "Student Phone", "Spin Status", "Spins Used", "Total Spins", "Prizes Won", "Referred Friend", "Friend Phone", "Friend Email", "Course", "Half Price", "Lead Status"].join(",")
    ];

    students.forEach((s) => {
      const prizesStr = `"${s.prizesWon.map(p => `${p.label} (${p.code})`).join("; ")}"`;
      if (s.referredFriends.length === 0) {
        rows.push([
          `"${s.studentName}"`,
          `"${s.studentEmail}"`,
          `"${s.studentPhone || ''}"`,
          `"${s.spinStatus}"`,
          s.spinsUsed,
          s.totalAllowedSpins,
          prizesStr,
          '""', '""', '""', '""', '""', '""'
        ].join(","));
      } else {
        s.referredFriends.forEach((f) => {
          rows.push([
            `"${s.studentName}"`,
            `"${s.studentEmail}"`,
            `"${s.studentPhone || ''}"`,
            `"${s.spinStatus}"`,
            s.spinsUsed,
            s.totalAllowedSpins,
            prizesStr,
            `"${f.friendName}"`,
            `"${f.friendPhone}"`,
            `"${f.friendEmail}"`,
            `"${f.courseTitle}"`,
            f.halfPrice,
            `"${f.status}"`
          ].join(","));
        });
      }
    });

    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Geonixa_Spin_Results_Leads_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("CSV lead dataset downloaded successfully!");
  };

  // Filtered students
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      s.studentName.toLowerCase().includes(q) ||
      s.studentEmail.toLowerCase().includes(q) ||
      (s.studentPhone && s.studentPhone.includes(q)) ||
      s.referredFriends.some(f => 
        f.friendName.toLowerCase().includes(q) || 
        f.friendEmail.toLowerCase().includes(q) ||
        f.friendPhone.includes(q) ||
        f.courseTitle.toLowerCase().includes(q)
      ) ||
      s.prizesWon.some(p => p.label.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));

    const matchesStatus = statusFilter === "ALL" || s.spinStatus === statusFilter;

    const matchesReferral = referralFilter === "ALL" || (
      referralFilter === "WITH_REFERRALS" ? s.referredFriends.length > 0 :
      referralFilter === "ENROLLED" ? s.referredFriends.some(f => f.status === 'COURSE_PURCHASED' || f.status === 'HALF_PRICE_ENROLLED') :
      s.referredFriends.length === 0
    );

    return matchesSearch && matchesStatus && matchesReferral;
  });

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-[#FF5500]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Sidebar */}
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader 
          title="Spin Results & Lead Generation Pipeline"
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 min-w-0 max-w-[1600px] w-full mx-auto">
          {/* Header Title Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF5500]/10 text-[#FF5500] text-xs font-extrabold uppercase tracking-wider">
                  Lead Generation & Referral Pipeline
                </span>
                <span className="text-xs text-slate-400">• Saturday Spin & Win Program</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Spin Results & Referral Leads
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-3xl">
                Track student spin winnings, lead generation details, and backend counselor workflows. Every student receives 2 free spins upfront; when their referred friend buys a course at 50% discount, the admin grants an extra spin chance and an exclusive referral gift!
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={loadSpinResults}
                disabled={loading}
                className="px-3.5 py-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#0F172A] text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#FF5500] ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Leads CSV</span>
              </button>
            </div>
          </div>

          {/* 5 KPI Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* KPI 1 */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B]">Total Wheel Spins</span>
                <div className="w-8 h-8 rounded-xl bg-orange-50 text-[#FF5500] flex items-center justify-center">
                  <RotateCw className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{metrics.totalSpins}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">2 free spins + unlocked bonuses</p>
            </div>

            {/* KPI 2 */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B]">Total Leads Captured</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{metrics.totalLeads}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">Student participants + friend leads</p>
            </div>

            {/* KPI 3 */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B]">Friend Referrals (50% Off)</span>
                <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{metrics.totalReferredFriends}</p>
              <p className="text-[11px] text-emerald-600 font-bold mt-0.5">{metrics.totalHalfPriceEnrolled} enrolled at half price</p>
            </div>

            {/* KPI 4 */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B]">Half-Price Pipeline</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-2">₹{metrics.halfPricePipelineValue.toLocaleString('en-IN')}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">Potential revenue from referred friends</p>
            </div>

            {/* KPI 5 */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#64748B]">Suspended / Revoked</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-2">{metrics.totalRevokedStudents || 0}</p>
              <p className="text-[11px] text-amber-600 font-bold mt-0.5">Under admin spin restriction</p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student name, phone, friend name, course, or code..."
                className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium text-[#0F172A] focus:outline-[#FF5500]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] focus:outline-[#FF5500]"
              >
                <option value="ALL">All Spin Statuses</option>
                <option value="ACTIVE">Active Spins</option>
                <option value="TEMP_REVOKED">Temporarily Paused</option>
                <option value="PERM_REVOKED">Permanently Revoked</option>
              </select>

              {/* Referral Filter */}
              <select
                value={referralFilter}
                onChange={(e) => setReferralFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#0F172A] focus:outline-[#FF5500]"
              >
                <option value="ALL">All Referrals</option>
                <option value="WITH_REFERRALS">Has Referred Friends</option>
                <option value="ENROLLED">Course Enrolled / Purchased</option>
              </select>
            </div>
          </div>

          {/* Main Records Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#FF5500]" />
                  <span>Student Spin Records & Referral Pipeline</span>
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Showing {filteredStudents.length} student records and their generated referral leads.
                </p>
              </div>
              <div className="text-[11px] font-bold text-slate-500 bg-white border border-[#E2E8F0] px-3 py-1 rounded-xl">
                Rule: 2 Free Spins + 1 Bonus & Gift upon Friend Enrollment
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-[#FF5500]" />
                <span>Loading live spin records and referral leads...</span>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                No matching spin records or referrals found.
              </div>
            ) : (
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left text-xs min-w-[900px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-4">Student / Participant</th>
                      <th className="py-3 px-4">Spin Privileges</th>
                      <th className="py-3 px-4">Spins Used</th>
                      <th className="py-3 px-4">Prizes Won & Gifts</th>
                      <th className="py-3 px-4">Referred Friends (50% Course Deals)</th>
                      <th className="py-3 px-4 text-right">Admin Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredStudents.map((s) => (
                      <tr key={s.studentId} className={`hover:bg-[#F8FAFC]/80 transition-colors ${s.spinStatus !== 'ACTIVE' ? 'bg-amber-50/20' : ''}`}>
                        {/* Student / Participant Info */}
                        <td className="py-4 px-4 align-top">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-orange-100 text-[#FF5500] font-black text-sm flex items-center justify-center shrink-0">
                              {s.studentName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-extrabold text-[#0F172A] flex items-center gap-1.5">
                                <span>{s.studentName}</span>
                                {s.referredFriends.length > 0 && (
                                  <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-700 text-[9px] font-black rounded uppercase">
                                    Referrer
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3 text-slate-400" />
                                <span>{s.studentEmail}</span>
                              </p>
                              {s.studentPhone && (
                                <p className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  <span>{s.studentPhone}</span>
                                </p>
                              )}
                              <p className="text-[10px] text-slate-400 mt-1">
                                Spun: {new Date(s.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Spin Privileges & Revocation Status */}
                        <td className="py-4 px-4 align-top">
                          {s.spinStatus === 'PERM_REVOKED' ? (
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-extrabold text-[10px] rounded-full inline-flex items-center gap-1">
                                <ShieldAlert className="w-3 h-3" />
                                <span>Perm Revoked</span>
                              </span>
                              <p className="text-[10px] text-rose-600 font-medium max-w-[150px] truncate" title={s.revokedReason}>
                                {s.revokedReason || "Admin restricted"}
                              </p>
                            </div>
                          ) : s.spinStatus === 'TEMP_REVOKED' ? (
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-700 font-extrabold text-[10px] rounded-full inline-flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Temp Paused</span>
                              </span>
                              <p className="text-[10px] text-amber-600 font-medium max-w-[150px] truncate" title={s.revokedReason}>
                                {s.revokedReason || "Under review"}
                              </p>
                            </div>
                          ) : (
                            <div>
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-extrabold text-[10px] rounded-full inline-flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" />
                                <span>Active</span>
                              </span>
                              <p className="text-[10px] text-slate-400 mt-0.5">Allowed: {s.totalAllowedSpins} spins</p>
                            </div>
                          )}
                        </td>

                        {/* Spins Used */}
                        <td className="py-4 px-4 align-top">
                          <div className="space-y-1">
                            <span className="font-black text-[#0F172A] text-xs">
                              {s.spinsUsed} / {s.totalAllowedSpins} Spins
                            </span>
                            {s.bonusSpins > 0 && (
                              <p className="text-[10px] text-[#FF5500] font-bold">
                                +{s.bonusSpins} Bonus from Referrals
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Prizes Won & Awarded Gifts */}
                        <td className="py-4 px-4 align-top">
                          <div className="space-y-2 max-w-[220px]">
                            {/* Wheel Spin Prizes */}
                            {s.prizesWon.map((p, idx) => (
                              <div key={idx} className="p-2 bg-[#FFF4ED] border border-orange-200 rounded-xl flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-extrabold text-[#0F172A] text-[11px] truncate">{p.label}</p>
                                  <p className="text-[10px] font-mono font-bold text-[#FF5500]">{p.code}</p>
                                </div>
                                <button
                                  onClick={() => copyToClipboard(p.code)}
                                  className="p-1 hover:bg-orange-200/50 rounded-lg text-slate-500 cursor-pointer"
                                  title="Copy coupon code"
                                >
                                  {copiedCode === p.code ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                </button>
                              </div>
                            ))}

                            {/* Awarded Gifts (From Verified Referrals) */}
                            {s.awardedGifts && s.awardedGifts.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <p className="text-[9px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                                  <Award className="w-3 h-3 text-emerald-600" />
                                  <span>Referral Gifts Unlocked</span>
                                </p>
                                {s.awardedGifts.map((g, gIdx) => (
                                  <div key={gIdx} className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="font-bold text-emerald-900 text-[10px] truncate">{g.title}</p>
                                      <p className="text-[9px] font-mono font-black text-emerald-700">{g.code}</p>
                                    </div>
                                    <button
                                      onClick={() => copyToClipboard(g.code)}
                                      className="p-1 hover:bg-emerald-200/50 rounded-lg text-slate-500 cursor-pointer"
                                      title="Copy gift code"
                                    >
                                      {copiedCode === g.code ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Referred Friends & Backend Actions */}
                        <td className="py-4 px-4 align-top">
                          {s.referredFriends.length === 0 ? (
                            <span className="text-[11px] text-slate-400 italic">No friends referred yet</span>
                          ) : (
                            <div className="space-y-3">
                              {s.referredFriends.map((f) => (
                                <div key={f.leadId} className="p-3 bg-slate-50 border border-[#E2E8F0] rounded-xl space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <p className="font-extrabold text-[#0F172A] text-xs flex items-center gap-1">
                                        <Users className="w-3 h-3 text-[#FF5500]" />
                                        <span>{f.friendName}</span>
                                      </p>
                                      <p className="text-[10px] text-slate-500">{f.friendPhone}</p>
                                      {f.friendEmail && <p className="text-[10px] text-slate-500">{f.friendEmail}</p>}
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                      f.status === 'COURSE_PURCHASED' || f.status === 'HALF_PRICE_ENROLLED'
                                        ? "bg-emerald-100 text-emerald-800"
                                        : f.status === 'CONTACTED'
                                        ? "bg-amber-100 text-amber-800"
                                        : f.status === 'DISQUALIFIED'
                                        ? "bg-rose-100 text-rose-800"
                                        : "bg-blue-100 text-blue-800"
                                    }`}>
                                      {f.status === 'COURSE_PURCHASED' || f.status === 'HALF_PRICE_ENROLLED' ? 'Enrolled (50%)' : f.status.replace('_', ' ')}
                                    </span>
                                  </div>

                                  <div className="text-[11px] flex items-center justify-between text-slate-600 bg-white p-1.5 rounded-lg border border-slate-200">
                                    <span className="font-bold text-[#0F172A]">{f.courseTitle}</span>
                                    <div>
                                      <span className="line-through text-slate-400 mr-1.5 text-[10px]">₹{f.listedPrice}</span>
                                      <span className="font-black text-[#FF5500]">₹{f.halfPrice}</span>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {/* WhatsApp Direct Contact Button */}
                                    <a
                                      href={`https://wa.me/${f.friendPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                        `Hello ${f.friendName}! Your friend ${s.studentName} referred you for Geonixa LMS. You unlocked a 50% discount for ${f.courseTitle}! Your price is ₹${f.halfPrice} (Listed: ₹${f.listedPrice}). Coupon: ${f.discountCode}. Reply to enroll today!`
                                      )}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>WhatsApp</span>
                                    </a>

                                    {/* Lead Status Selector */}
                                    <select
                                      value={f.status}
                                      disabled={updatingLeadId === f.leadId}
                                      onChange={(e) => handleUpdateStatus(f.leadId, e.target.value as ReferredFriend['status'])}
                                      className="px-2 py-1 bg-white border border-[#E2E8F0] rounded-lg text-[10px] font-bold text-slate-700 focus:outline-[#FF5500] cursor-pointer"
                                    >
                                      <option value="NEW_LEAD">New Lead</option>
                                      <option value="CONTACTED">In Counseling</option>
                                      <option value="COURSE_PURCHASED">Course Purchased (50%)</option>
                                      <option value="DISQUALIFIED">Disqualified</option>
                                    </select>

                                    {/* Action: Grant Spin & Gift When Friend Buys Course */}
                                    <button
                                      onClick={() => openGrantModal(s, f)}
                                      className="px-2 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                      title="Course purchased: award +1 bonus spin & exclusive referral gift to student"
                                    >
                                      <Gift className="w-3 h-3" />
                                      <span>Grant Spin & Gift</span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>

                        {/* Student Level Admin Actions */}
                        <td className="py-4 px-4 align-top text-right">
                          <div className="flex flex-col items-end gap-1.5">
                            {/* Direct Grant Spin & Gift Button */}
                            <button
                              onClick={() => openGrantModal(s)}
                              className="px-2.5 py-1 bg-[#FF5500] hover:bg-[#E64D00] text-white font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <Gift className="w-3 h-3" />
                              <span>Grant Spin & Gift</span>
                            </button>

                            {/* Revoke / Restore Actions */}
                            {s.spinStatus !== 'ACTIVE' ? (
                              <button
                                onClick={() => handleRestoreSpins(s)}
                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <ShieldCheck className="w-3 h-3" />
                                <span>Restore Spins</span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openRevokeModal(s, 'TEMP_REVOKED')}
                                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                                  title="Temporarily freeze student spins"
                                >
                                  Pause
                                </button>
                                <button
                                  onClick={() => openRevokeModal(s, 'PERM_REVOKED')}
                                  className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                                  title="Permanently revoke student spins"
                                >
                                  Revoke
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MODAL 1: Revoke Spins Modal */}
      {revokeModalOpen && selectedStudentForRevoke && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>
                    {revokeType === 'PERM_REVOKED' ? 'Permanently Revoke Spins' : 'Temporarily Pause Spins'}
                  </span>
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Target Student: <span className="font-bold text-[#0F172A]">{selectedStudentForRevoke.studentName}</span> ({selectedStudentForRevoke.studentEmail})
                </p>
              </div>
              <button onClick={() => setRevokeModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRevokeSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[#64748B] font-bold mb-1">Revocation Severity</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRevokeType('TEMP_REVOKED')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      revokeType === 'TEMP_REVOKED' ? 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-300' : 'bg-[#F8FAFC] border-slate-200 text-slate-600'
                    }`}
                  >
                    <p className="text-xs font-black">Temporary Pause</p>
                    <p className="text-[10px] font-normal text-slate-500 mt-0.5">Freezes spins until reactivated</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevokeType('PERM_REVOKED')}
                    className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                      revokeType === 'PERM_REVOKED' ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-300' : 'bg-[#F8FAFC] border-slate-200 text-slate-600'
                    }`}
                  >
                    <p className="text-xs font-black">Permanent Ban</p>
                    <p className="text-[10px] font-normal text-slate-500 mt-0.5">Completely bars from Saturday Spin</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Reason for Administrative Revocation</label>
                <textarea
                  rows={3}
                  required
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g. Multiple fake guest referrals under investigation, or user request."
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A] focus:outline-[#FF5500]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRevokeModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={revokeSubmitting}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                >
                  {revokeSubmitting ? "Updating..." : "Confirm Revocation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Grant Spin & Referral Gift Modal */}
      {grantModalOpen && selectedStudentForGrant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden font-['Outfit',sans-serif]">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase">
                    Course Purchased Reward
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A] mt-1">
                  Grant Bonus Spin & Referral Gift
                </h3>
                <p className="text-xs text-[#64748B]">
                  Beneficiary: <span className="font-bold text-[#0F172A]">{selectedStudentForGrant.studentName}</span> ({selectedStudentForGrant.studentEmail})
                </p>
              </div>
              <button onClick={() => setGrantModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGrantSubmit} className="p-6 space-y-4 text-xs">
              {selectedLeadForGrant && (
                <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1">
                  <p className="text-[10px] font-bold text-purple-800 uppercase tracking-wide">Verified Enrollment</p>
                  <p className="text-xs font-black text-[#0F172A]">Friend: {selectedLeadForGrant.friendName}</p>
                  <p className="text-[11px] text-purple-900">Course: {selectedLeadForGrant.courseTitle} (Half-Price Paid: ₹{selectedLeadForGrant.halfPrice})</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Bonus Spins to Grant</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={bonusSpinsToAdd}
                    onChange={(e) => setBonusSpinsToAdd(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-black text-[#0F172A] focus:outline-[#FF5500]"
                  />
                </div>
                <div>
                  <label className="block text-[#64748B] font-bold mb-1">Gift / Voucher Code</label>
                  <input
                    type="text"
                    value={giftCode}
                    onChange={(e) => setGiftCode(e.target.value.toUpperCase())}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-mono font-black text-[#FF5500] focus:outline-[#FF5500]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Select or Enter Referral Gift Title</label>
                <input
                  type="text"
                  value={giftTitle}
                  onChange={(e) => setGiftTitle(e.target.value)}
                  required
                  placeholder="e.g. VIP 1-on-1 Mentor Mock Interview Pass"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-[#0F172A] focus:outline-[#FF5500]"
                />
                {/* Gift Presets */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    "VIP 1-on-1 Mentor Mock Interview Pass",
                    "₹500 Direct Course Cash Reward",
                    "Full Masterclass & Certification Pack",
                    "100% Free Live Doubt Clearance Session"
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGiftTitle(preset)}
                      className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-[10px] font-bold rounded-lg text-slate-700 transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[#64748B] font-bold mb-1">Administrative Note / Message to Student</label>
                <textarea
                  rows={2}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Appears in student's Claimed Gifts dashboard"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-medium text-[#0F172A] focus:outline-[#FF5500]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setGrantModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={grantSubmitting}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  {grantSubmitting ? "Granting..." : "Award Spin & Gift Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
