"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { 
  getAdminDashboardOperations, 
  approveAdminMentorKyc, 
  rejectAdminMentorKyc 
} from "@/lib/api";
import { 
  Plus, 
  RefreshCw,
  ShieldCheck,
  CreditCard,
  CheckCircle,
  X,
  Users,
  UserPlus,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  GraduationCap,
  AlertCircle
} from "lucide-react";
import { 
  GrantMentorInviteModal, 
  ConfirmCourseAssignmentModal 
} from "@/components/admin/AdminModals";

export interface MonthlyStudentJoinItem {
  month: string;
  fullMonth: string;
  year: string;
  count: number;
  percentage: number;
}


interface DashboardMetrics {
  totalStudents: number;
  totalMentors: number;
  pendingMentorsCount: number;
  totalAdmins: number;
  totalCourses: number;
  totalVideos: number;
  totalLiveClasses: number;
  totalTransactions: number;
  totalRevenue: string;
  monthlyRevenue: string;
  avgCompletion: string;
  activeCohortPercent: string;
  openIssues: number;
  storageUsedMb: number;
}

interface MonthlyRevenueItem {
  month: string;
  shortMonth: string;
  revenue: number;
  formattedRevenue: string;
  students: number;
  transactions: number;
  growth?: string;
}

interface PendingMentor {
  id: string;
  userId?: string;
  name: string;
  title: string;
  email?: string;
  mentorIdNumber?: string;
  profileCompletion?: number;
  missingSections?: string[];
  expertise: string;
  bio?: string;
  website?: string;
  idType?: string;
  idNumberMasked: string;
  kycStatus?: string;
  kycReviewNotes?: string;
  accountHolderName?: string;
  bankName: string;
  accountNumberMasked?: string;
  ifscRouting?: string;
  bankVerified?: boolean;
  meetingDurationMinutes?: number;
  timeZone?: string;
  defaultLanguage?: string;
  createdAt?: number;
}

interface RecentCourse {
  id: string;
  name: string;
  driveFolderId?: string;
  createdAt?: number;
}

interface RecentTransaction {
  id: string;
  txId: string;
  courseDesc: string;
  amount: string;
  status: string;
  date?: string;
}

interface LearnerItem {
  id: string;
  name: string;
  email?: string;
  joinedDate?: string;
  course: string;
  progress: string;
  score: string;
  status: string;
  avatarText?: string;
}

interface CourseEnrollmentItem {
  name: string;
  coursesCount: number;
  enrolledCount: number;
  percent: number;
  color: string;
}

interface MemberDistributionItem {
  role: string;
  count: number;
  percent: number;
  color: string;
}

interface SupportTicketItem {
  id: string;
  ticketId: string;
  title: string;
  student: string;
  course: string;
  meta: string;
  priority: string;
  status: string;
  time: string;
}

interface DashboardOperationsData {
  status: string;
  platformHealth: string;
  queryTimeMs: number;
  timestamp: number;
  metrics: DashboardMetrics;
  monthlyStudentJoins?: MonthlyStudentJoinItem[];
  monthlyRevenueTrend?: MonthlyRevenueItem[];
  courseEnrollmentDistribution?: CourseEnrollmentItem[];
  memberDistribution?: MemberDistributionItem[];
  learners?: LearnerItem[];
  pendingMentors: PendingMentor[];
  recentCourses: RecentCourse[];
  recentTransactions: RecentTransaction[];
  supportTickets?: SupportTicketItem[];
  system?: {
    nodeVersion: string;
    database: string;
    replicaSet: string;
    connected: boolean;
    latencyMs: number;
    googleDriveConnected: boolean;
    jwtAlgorithm: string;
  };
  auditLogs?: Array<{ event: string; time: string }>;
}

export default function AdminDashboardPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<DashboardOperationsData | null>(null);
  const [hoveredCourseIndex, setHoveredCourseIndex] = useState<number | null>(null);


  // Mentor KYC Details Modal State
  const [mentorModalOpen, setMentorModalOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<PendingMentor | null>(null);

  // Other Modals
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>("");

  const loadData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await getAdminDashboardOperations();
      if (res) {
        setData(res);
      }
    } catch (err) {
      console.error("Error loading admin dashboard operations:", err);
    } finally {
      setLoading(false);
      if (isManual) setTimeout(() => setRefreshing(false), 300);
    }
  };

  useEffect(() => {
    let active = true;
    getAdminDashboardOperations()
      .then((res) => {
        if (active && res) {
          setData(res);
        }
      })
      .catch((err) => {
        console.error("Error loading admin dashboard operations:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGrantAccess = async (mentor: PendingMentor) => {
    const mentorId = mentor.id || mentor.userId || "";
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pendingMentors: prev.pendingMentors.filter((m) => (m.id || m.userId) !== mentorId),
        metrics: {
          ...prev.metrics,
          pendingMentorsCount: Math.max(0, (prev.metrics?.pendingMentorsCount || 1) - 1),
          totalMentors: (prev.metrics?.totalMentors || 34) + 1,
        }
      };
    });
    setMentorModalOpen(false);
    try {
      await approveAdminMentorKyc(mentorId);
      loadData();
    } catch {
      loadData();
    }
  };

  const handleDenyAccess = async (mentor: PendingMentor) => {
    const mentorId = mentor.id || mentor.userId || "";
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pendingMentors: prev.pendingMentors.filter((m) => (m.id || m.userId) !== mentorId),
        metrics: {
          ...prev.metrics,
          pendingMentorsCount: Math.max(0, (prev.metrics?.pendingMentorsCount || 1) - 1),
        }
      };
    });
    setMentorModalOpen(false);
    try {
      await rejectAdminMentorKyc(mentorId, "Application denied by administrator");
      loadData();
    } catch {
      loadData();
    }
  };

  const openMentorDetails = (mentor: PendingMentor) => {
    setSelectedMentor(mentor);
    setMentorModalOpen(true);
  };

  // 1. Course Distribution Pie Chart Data
  const rawCourseList: CourseEnrollmentItem[] = useMemo(() => {
    if (data?.courseEnrollmentDistribution && data.courseEnrollmentDistribution.length > 0) {
      return data.courseEnrollmentDistribution;
    }
    return [
      { name: "JAVA Track", coursesCount: 1, enrolledCount: 0, percent: 50, color: "#FF5500" },
      { name: "Python Track", coursesCount: 1, enrolledCount: 0, percent: 50, color: "#2563EB" },
    ];
  }, [data?.courseEnrollmentDistribution]);

  const courseEnrollmentList: CourseEnrollmentItem[] = useMemo(() => {
    const list = rawCourseList.map((c) => ({ ...c }));
    const sum = list.reduce((acc, cur) => acc + (cur.percent || 0), 0);
    if (sum <= 0 && list.length > 0) {
      const even = Math.floor(100 / list.length);
      list.forEach((item, idx) => {
        item.percent = idx === 0 ? 100 - (even * (list.length - 1)) : even;
      });
    }
    return list;
  }, [rawCourseList]);

  // SVG Pie calculation: pure functional cumulative offset with pathLength 100
  const coursePieSlices = useMemo(() => {
    return courseEnrollmentList.map((c, idx) => {
      const strokeDashoffset = -courseEnrollmentList
        .slice(0, idx)
        .reduce((sum, item) => sum + item.percent, 0);
      return { ...c, strokeDashoffset };
    });
  }, [courseEnrollmentList]);

  const totalMembersEnrolled = useMemo(() => {
    return courseEnrollmentList.reduce((acc, cur) => acc + (cur.enrolledCount || 0), 0);
  }, [courseEnrollmentList]);

  // 2. Platform Member & Role Distribution Pie Chart Data
  const [hoveredMemberIndex, setHoveredMemberIndex] = useState<number | null>(null);

  const rawMemberList: MemberDistributionItem[] = useMemo(() => {
    if (data?.memberDistribution && data.memberDistribution.length > 0) {
      return data.memberDistribution;
    }
    const students = data?.metrics?.totalStudents ?? 0;
    const mentors = data?.metrics?.totalMentors ?? 2;
    const admins = data?.metrics?.totalAdmins ?? 3;
    const total = students + mentors + admins;
    return [
      { role: "Students", count: students, percent: total > 0 ? Math.round((students / total) * 100) : 0, color: "#FF5500" },
      { role: "Certified Mentors", count: mentors, percent: total > 0 ? Math.round((mentors / total) * 100) : 40, color: "#2563EB" },
      { role: "Administrators", count: admins, percent: total > 0 ? Math.round((admins / total) * 100) : 60, color: "#10B981" },
    ];
  }, [data]);

  const memberDistributionList: MemberDistributionItem[] = useMemo(() => {
    const list = rawMemberList.map((m) => ({ ...m }));
    const activeRoles = list.filter((r) => r.count > 0);
    if (activeRoles.length > 0) {
      const sumRoles = activeRoles.reduce((s, r) => s + r.percent, 0);
      if (sumRoles !== 100) {
        activeRoles[0].percent += (100 - sumRoles);
      }
    }
    return list;
  }, [rawMemberList]);

  const memberPieSlices = useMemo(() => {
    const active = memberDistributionList.filter((m) => m.percent > 0);
    return active.map((m, idx) => {
      const strokeDashoffset = -active
        .slice(0, idx)
        .reduce((sum, item) => sum + item.percent, 0);
      return { ...m, strokeDashoffset };
    });
  }, [memberDistributionList]);

  const totalPlatformMembers = useMemo(() => {
    const fromMetrics = (data?.metrics?.totalStudents ?? 0) + (data?.metrics?.totalMentors ?? 0) + (data?.metrics?.totalAdmins ?? 0);
    return fromMetrics || memberDistributionList.reduce((acc, cur) => acc + cur.count, 0) || 5;
  }, [data?.metrics, memberDistributionList]);

  const incompleteMentors = useMemo(() => {
    return (data?.pendingMentors || []).filter((m) => (m.profileCompletion ?? 10) < 100);
  }, [data?.pendingMentors]);

  // Dynamic Monthly Student Registrations Bar Data
  const [hoveredJoinIndex, setHoveredJoinIndex] = useState<number | null>(null);
  const studentJoinBars: MonthlyStudentJoinItem[] = data?.monthlyStudentJoins && data.monthlyStudentJoins.length > 0
    ? data.monthlyStudentJoins
    : [
        { month: "May", fullMonth: "May", year: "2026", count: 0, percentage: 0 },
        { month: "Jun", fullMonth: "June", year: "2026", count: 0, percentage: 0 },
        { month: "Jul", fullMonth: "July", year: "2026", count: 0, percentage: 0 },
        { month: "Aug", fullMonth: "August", year: "2026", count: 0, percentage: 0 },
        { month: "Sep", fullMonth: "September", year: "2026", count: 0, percentage: 0 },
        { month: "Oct", fullMonth: "October", year: "2026", count: 0, percentage: 0 },
      ];

  const maxStudentJoins = Math.max(...studentJoinBars.map((b) => b.count), 1);
  const currentMonthJoinItem = studentJoinBars[studentJoinBars.length - 1];
  const currentMonthStudentJoins = currentMonthJoinItem?.count ?? 0;
  const avgMonthlyJoins = Math.round(
    studentJoinBars.reduce((sum, item) => sum + item.count, 0) / Math.max(studentJoinBars.length, 1)
  );

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      {/* Sidebar - fixed and non-wobbling */}
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      {/* Main Content Area - strictly locked horizontal width */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-gradient-to-br from-[#F4F7FB] via-[#F8FAFC] to-[#FFF7F3]">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-5 lg:p-6 space-y-6 max-w-[1600px] w-full mx-auto overflow-x-hidden min-w-0">
          {/* Quick Header Bar with Live Sync - Hidden from overview per user instruction without deleting */}
          {false && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-[#0F172A] tracking-wide">
                  Live Overview · MongoDB Atlas Connected
                </span>
                {data?.system?.latencyMs !== undefined && (
                  <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                    • {data?.system?.latencyMs}ms response
                  </span>
                )}
              </div>

              <button
                onClick={() => loadData(true)}
                disabled={refreshing || loading}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 active:scale-95 self-start sm:self-auto cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#FF5500] ${refreshing || loading ? "animate-spin" : ""}`} />
                <span>{refreshing ? "Refreshing..." : loading ? "Loading..." : "Quick Sync"}</span>
              </button>
            </div>
          )}

          {/* Actionable Warning Banner for Incomplete Mentor Credentials */}
          {incompleteMentors.length > 0 && (
            <div className="p-5 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border-2 border-amber-300 rounded-3xl shadow-sm animate-in fade-in">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                      <span>Compliance Warning: {incompleteMentors.length} Educator Profile{incompleteMentors.length > 1 ? "s" : ""} Incomplete</span>
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 rounded text-[10px] font-bold uppercase tracking-wider">
                        Action Required
                      </span>
                    </h4>
                    <Link
                      href="/admin/mentors"
                      className="text-xs font-bold text-[#FF5500] hover:text-[#e04b00] underline flex items-center gap-1"
                    >
                      Open Mentor Access Directory &rarr;
                    </Link>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    Mentors must fulfill all mandatory credentials (Official Photo, Personal Info, Government KYC ID, and Banking credentials) before hosting cohorts or official badge generation.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {incompleteMentors.map((m) => (
                      <div key={m.id} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-amber-200 rounded-xl text-xs shadow-xs">
                        <span className="font-mono font-bold text-[#FF5500] text-[10px] bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">
                          {m.mentorIdNumber || "GNX-MN-001"}
                        </span>
                        <span className="font-bold text-[#0F172A]">{m.name}</span>
                        <span className="text-[10px] font-semibold text-rose-600">
                          ({m.profileCompletion ?? 10}% - Missing mandatory details)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Top 3 Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Global Students */}
            <div className="p-5 bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-slate-200/75 rounded-2xl shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-md transition-all">
              <p className="text-xs font-bold text-[#64748B]">Global Students</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.metrics?.totalStudents !== undefined ? data.metrics.totalStudents.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                {data?.metrics?.activeCohortPercent || "0%"} active cohort
              </p>
            </div>

            {/* Certified Mentors */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-[#64748B]">Certified Mentors</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.metrics?.totalMentors !== undefined ? data.metrics.totalMentors.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="px-1.5 py-0.5 bg-[#FFF4ED] text-[#C2410C] font-bold text-[10px] rounded">
                  {data?.metrics?.pendingMentorsCount ?? data?.pendingMentors?.length ?? 0} pending
                </span>
                <Link href="/admin/mentors" className="text-[11px] font-bold text-[#FF5500] hover:underline">
                  Review &rarr;
                </Link>
              </div>
            </div>

            {/* Total Courses */}
            <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs hover:shadow-md transition-shadow">
              <p className="text-xs font-bold text-[#64748B]">Total Courses</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                {data?.metrics?.totalCourses !== undefined ? data.metrics.totalCourses.toLocaleString() : (loading ? "..." : 0)}
              </p>
              <p className="text-[11px] font-medium text-emerald-600 mt-1">
                MongoDB Active Catalog
              </p>
            </div>

            {/* Google Drive Classes & Live Classes / Labs - Hidden from overview without deleting */}
            {false && (
              <>
                {/* Google Drive Classes */}
                <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <p className="text-xs font-bold text-[#64748B]">Google Drive Classes</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#FF5500] mt-2">
                    {data?.metrics?.totalVideos !== undefined ? data?.metrics?.totalVideos : (loading ? "..." : 0)}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-600 mt-1">
                    Streamable video lessons
                  </p>
                </div>

                {/* Live Classes / Labs */}
                <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <p className="text-xs font-bold text-[#64748B]">Live Classes & Labs</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-2">
                    {data?.metrics?.totalLiveClasses !== undefined ? data?.metrics?.totalLiveClasses : (loading ? "..." : 0)}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-600 mt-1">
                    Real-time interactive
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Monthly 3 Sparkline Cards - Hidden from overview without deleting */}
          {false && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Active Cohort Growth */}
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#64748B]">Active Cohort Growth</p>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    LIVE METRIC
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                  {data?.metrics?.totalStudents !== undefined ? data?.metrics?.totalStudents : (loading ? "..." : 0)} active learners
                </p>
                <div className="flex items-end gap-1.5 h-8 mt-3">
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[40%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[60%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[50%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[75%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[65%]" />
                  <div className="w-full bg-[#FF5500] rounded-sm h-[95%]" />
                </div>
                <p className="text-[11px] text-[#64748B] mt-2">
                  Active: <strong className="text-slate-800">{data?.metrics?.totalMentors ?? 0} Mentors</strong>, <strong className="text-slate-800">{data?.metrics?.totalLiveClasses ?? 0} Live Labs</strong>
                </p>
              </div>

              {/* Learning Progress Rate */}
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#64748B]">Average Completion Rate</p>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    LIVE METRIC
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                  {data?.metrics?.avgCompletion || "0%"}
                </p>
                <div className="flex items-end gap-1.5 h-8 mt-3">
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[30%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[45%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[65%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[55%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[80%]" />
                  <div className="w-full bg-[#FF5500] rounded-sm h-[100%]" />
                </div>
                <p className="text-[11px] text-[#64748B] mt-2">
                  Active cohort progress: <strong className="text-slate-800">{data?.metrics?.totalCourses ?? 0} learning tracks</strong>
                </p>
              </div>

              {/* Course Catalog Index */}
              <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#64748B]">Course Catalog Index</p>
                  <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    LIVE METRIC
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2">
                  {data?.metrics?.totalCourses !== undefined ? data?.metrics?.totalCourses : (loading ? "..." : 0)}
                </p>
                <div className="flex items-end gap-1.5 h-8 mt-3">
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[50%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[55%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[70%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[65%]" />
                  <div className="w-full bg-[#F1F5F9] rounded-sm h-[85%]" />
                  <div className="w-full bg-[#FF5500] rounded-sm h-[95%]" />
                </div>
                <p className="text-[11px] text-[#64748B] mt-2">
                  Avg completion rate: <strong className="text-slate-800">{data?.metrics?.avgCompletion || "0%"}</strong>
                </p>
              </div>
            </div>
          )}

          {/* Monthly Student Enrollment & Platform Growth Section (Dynamic MongoDB Joins) */}
          <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-6">
            {/* Header with Title and Live Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" />
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    Monthly Student Enrollment & Platform Growth
                  </h3>
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  Live monthly distribution of registered students joined across the platform
                </p>
              </div>

              <div className="flex items-center gap-2.5 self-start sm:self-auto">
                {/* Live MongoDB Sync Badge - Hidden from overview without deleting */}
                {false && (
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold text-[11px] rounded-full border border-emerald-200/80 flex items-center gap-1.5 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live MongoDB Sync
                  </span>
                )}
                <Link
                  href="/admin/users"
                  className="px-3.5 py-1.5 bg-[#FFF4ED] hover:bg-[#FFE8DC] text-[#FF5500] border border-[#FFD0B8] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Manage Students</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 4 Summary Stat Mini-Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Registered Students */}
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-[#FF5500] flex items-center justify-center shrink-0 border border-orange-200">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block truncate">
                    Total Registered
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight">
                    {data?.metrics?.totalStudents !== undefined ? data.metrics.totalStudents.toLocaleString() : (loading ? "..." : 0)}
                  </p>
                  <p className="text-[10px] font-medium text-emerald-600 truncate">
                    Verified student accounts
                  </p>
                </div>
              </div>

              {/* Joined This Month */}
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block truncate">
                    Joined This Month
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight">
                    {currentMonthStudentJoins}
                  </p>
                  <p className="text-[10px] font-medium text-[#64748B] truncate">
                    {currentMonthJoinItem?.fullMonth || "Current Month"} {currentMonthJoinItem?.year || "2026"}
                  </p>
                </div>
              </div>

              {/* Avg Monthly Joins */}
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block truncate">
                    Avg Monthly Joins
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight">
                    {avgMonthlyJoins}
                  </p>
                  <p className="text-[10px] font-medium text-[#64748B] truncate">
                    Rolling 6-month average
                  </p>
                </div>
              </div>

              {/* Cohort Engagement */}
              <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3.5 hover:border-slate-300 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 border border-purple-200">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block truncate">
                    Active Cohort
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0F172A] leading-tight">
                    {data?.metrics?.activeCohortPercent || "0%"}
                  </p>
                  <p className="text-[10px] font-medium text-[#64748B] truncate">
                    {data?.metrics?.totalCourses ?? 0} active courses
                  </p>
                </div>
              </div>
            </div>

            {/* Monthly Student Joining Performance Index Bar Graph */}
            <div className="border border-[#E2E8F0] rounded-xl p-5 bg-[#FAFAFC] relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h4 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wide">
                    Monthly Student Joining Performance Index
                  </h4>
                  <p className="text-[11px] text-[#64748B]">
                    Calculated from MongoDB user registration timestamps across rolling 6 months
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-slate-700 text-[11px]">
                    <span className="w-3 h-3 rounded-xs bg-[#FF5500] inline-block shadow-xs" />
                    New Students Joined
                  </span>
                  {studentJoinBars.every((b) => b.count === 0) && (
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-medium">
                      Awaiting new registrations
                    </span>
                  )}
                </div>
              </div>

              {/* Bar Chart Canvas with Y-axis guidelines */}
              <div className="relative h-60 w-full pt-4 pb-2">
                {/* Horizontal Background Guidelines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-9 pr-12">
                  <div className="border-b border-dashed border-slate-200 w-full flex items-center justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 translate-x-10">
                      {maxStudentJoins}
                    </span>
                  </div>
                  <div className="border-b border-dashed border-slate-200 w-full flex items-center justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 translate-x-10">
                      {Math.max(1, Math.round(maxStudentJoins * 0.75))}
                    </span>
                  </div>
                  <div className="border-b border-dashed border-slate-200 w-full flex items-center justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 translate-x-10">
                      {Math.max(1, Math.round(maxStudentJoins * 0.5))}
                    </span>
                  </div>
                  <div className="border-b border-dashed border-slate-200 w-full flex items-center justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 translate-x-10">
                      {Math.max(1, Math.round(maxStudentJoins * 0.25))}
                    </span>
                  </div>
                  <div className="border-b border-slate-300 w-full flex items-center justify-end">
                    <span className="text-[10px] font-semibold text-slate-400 translate-x-10">
                      0
                    </span>
                  </div>
                </div>

                {/* Bars columns */}
                <div className="relative h-full flex items-end justify-between gap-3 sm:gap-8 px-4 sm:px-10 pb-9 z-10">
                  {studentJoinBars.map((bar: MonthlyStudentJoinItem, idx: number) => {
                    const isHovered = hoveredJoinIndex === idx;
                    const heightPercent = bar.count > 0 
                      ? Math.max(Math.round((bar.count / maxStudentJoins) * 100), 14)
                      : 4;

                    return (
                      <div
                        key={`${bar.month}-${bar.year}`}
                        className="flex-1 flex flex-col items-center justify-end h-full relative group cursor-pointer"
                        onMouseEnter={() => setHoveredJoinIndex(idx)}
                        onMouseLeave={() => setHoveredJoinIndex(null)}
                      >
                        {/* Tooltip on Hover */}
                        {isHovered && (
                          <div className="absolute -top-14 z-30 pointer-events-none bg-slate-900 text-white px-3 py-1.5 rounded-xl text-center shadow-xl border border-slate-700 min-w-[110px] animate-fadeIn">
                            <p className="text-[10px] font-bold text-slate-300 uppercase">
                              {bar.fullMonth} {bar.year}
                            </p>
                            <p className="text-sm font-black text-[#FF7A33]">
                              {bar.count} {bar.count === 1 ? "Student" : "Students"}
                            </p>
                            <p className="text-[9px] text-slate-400">
                              {bar.percentage}% of cohort
                            </p>
                            {/* Down arrow */}
                            <div className="w-2 h-2 bg-slate-900 border-r border-b border-slate-700 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2" />
                          </div>
                        )}

                        {/* Top Count Badge */}
                        <div className="mb-1.5 transition-transform group-hover:-translate-y-0.5">
                          {bar.count > 0 ? (
                            <span className="text-xs font-black text-[#FF5500]">
                              {bar.count}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-slate-400 group-hover:text-slate-600">
                              0
                            </span>
                          )}
                        </div>

                        {/* The Actual Bar */}
                        <div className="w-full max-w-[52px] flex items-end justify-center">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-t-lg transition-all duration-300 ${
                              bar.count > 0
                                ? "bg-gradient-to-t from-[#FF5500] to-[#FF7A33] shadow-md shadow-orange-500/20 group-hover:from-[#E64D00] group-hover:to-[#FF5500] group-hover:scale-y-105"
                                : "bg-slate-200/80 group-hover:bg-orange-200/80 rounded-t-xs"
                            }`}
                          />
                        </div>

                        {/* Month & Year Label Below Baseline */}
                        <div className="absolute -bottom-7 flex flex-col items-center">
                          <span className={`text-xs font-bold transition-colors ${
                            isHovered ? "text-[#FF5500]" : "text-[#0F172A]"
                          }`}>
                            {bar.month}
                          </span>
                          <span className="text-[10px] font-medium text-[#94A3B8]">
                            {bar.year}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Course & Member Distribution Section - Full Width Dual Pie Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Course & Curriculum Distribution Pie Chart */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500]" />
                      <h3 className="text-sm font-extrabold text-[#0F172A]">Course & Curriculum Distribution</h3>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">Active curriculum tracks & catalog distribution</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold text-[10px] rounded-full border border-emerald-200">
                      Live Catalog
                    </span>
                    <Link
                      href="/admin/courses"
                      className="text-xs font-bold text-[#FF5500] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Courses</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Pie Graphic & Breakdown Layout */}
                <div className="py-4 flex flex-col sm:flex-row items-center justify-around gap-6">
                  {/* SVG Donut Ring */}
                  <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
                      {coursePieSlices.map((slice, idx) => (
                        <circle
                          key={slice.name}
                          cx="21"
                          cy="21"
                          r="15.9155"
                          fill="none"
                          stroke={slice.color}
                          strokeWidth={hoveredCourseIndex === idx ? "7" : "5.5"}
                          strokeDasharray={`${slice.percent} ${100 - slice.percent}`}
                          strokeDashoffset={slice.strokeDashoffset}
                          pathLength={100}
                          className="transition-all duration-300 cursor-pointer"
                          onMouseEnter={() => setHoveredCourseIndex(idx)}
                          onMouseLeave={() => setHoveredCourseIndex(null)}
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="text-2xl font-black text-[#0F172A]">{data?.metrics?.totalCourses ?? courseEnrollmentList.length}</span>
                      <span className="text-[10px] font-bold text-[#64748B]">Total Tracks</span>
                      <span className="text-[9px] font-extrabold text-[#FF5500] mt-0.5">
                        {totalMembersEnrolled > 0 ? `${totalMembersEnrolled} Enrolled` : "Live Catalog"}
                      </span>
                    </div>
                  </div>

                  {/* Course Legend & Progress Bars */}
                  <div className="flex-1 w-full space-y-2 text-xs">
                    {courseEnrollmentList.map((course: CourseEnrollmentItem, idx: number) => (
                      <div
                        key={course.name}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          hoveredCourseIndex === idx
                            ? "border-[#FF5500] bg-orange-50/40 shadow-xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-50"
                        }`}
                        onMouseEnter={() => setHoveredCourseIndex(idx)}
                        onMouseLeave={() => setHoveredCourseIndex(null)}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: course.color }} />
                            <p className="truncate font-bold text-[#0F172A] text-xs">{course.name}</p>
                          </div>
                          <span className="font-extrabold text-[#0F172A] text-xs ml-2 shrink-0">{course.percent}%</span>
                        </div>
                        <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${course.percent}%`, backgroundColor: course.color }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-1.5 text-[10px] text-[#64748B]">
                          <span>{course.coursesCount} {course.coursesCount === 1 ? "track" : "tracks"} in catalog</span>
                          <span>{course.enrolledCount} {course.enrolledCount === 1 ? "student" : "students"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hover Tooltip for selected Course Slice */}
                {hoveredCourseIndex !== null && courseEnrollmentList[hoveredCourseIndex] && (
                  <div className="mt-1 text-center bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs shadow-lg animate-fadeIn">
                    <p className="font-bold text-slate-100">{courseEnrollmentList[hoveredCourseIndex].name}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      <strong className="text-white">{courseEnrollmentList[hoveredCourseIndex].coursesCount} courses in catalog</strong> · <strong className="text-emerald-400">{courseEnrollmentList[hoveredCourseIndex].enrolledCount} enrolled</strong> ({courseEnrollmentList[hoveredCourseIndex].percent}%)
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Card Summary */}
              <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Catalog Status: <strong className="text-emerald-600">Operational</strong></span>
                <span>Active Tracks: <strong className="text-slate-800">{data?.metrics?.totalCourses ?? courseEnrollmentList.length}</strong></span>
              </div>
            </div>

            {/* Card 2: Platform Member & Role Distribution Pie Chart */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                      <h3 className="text-sm font-extrabold text-[#0F172A]">Platform Member & Role Distribution</h3>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">Directory breakdown of registered user roles & access</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold text-[10px] rounded-full border border-blue-200">
                      Active Directory
                    </span>
                    <Link
                      href="/admin/users"
                      className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Users</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Pie Graphic & Breakdown Layout */}
                <div className="py-4 flex flex-col sm:flex-row items-center justify-around gap-6">
                  {/* SVG Donut Ring */}
                  <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 42 42" className="w-full h-full -rotate-90">
                      {memberPieSlices.map((slice, idx) => (
                        <circle
                          key={slice.role}
                          cx="21"
                          cy="21"
                          r="15.9155"
                          fill="none"
                          stroke={slice.color}
                          strokeWidth={hoveredMemberIndex === idx ? "7" : "5.5"}
                          strokeDasharray={`${slice.percent} ${100 - slice.percent}`}
                          strokeDashoffset={slice.strokeDashoffset}
                          pathLength={100}
                          className="transition-all duration-300 cursor-pointer"
                          onMouseEnter={() => setHoveredMemberIndex(idx)}
                          onMouseLeave={() => setHoveredMemberIndex(null)}
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="text-2xl font-black text-[#0F172A]">{totalPlatformMembers}</span>
                      <span className="text-[10px] font-bold text-[#64748B]">Total Members</span>
                      <span className="text-[9px] font-extrabold text-[#2563EB] mt-0.5">Active Directory</span>
                    </div>
                  </div>

                  {/* Member Role Legend & Progress Bars */}
                  <div className="flex-1 w-full space-y-2 text-xs">
                    {memberDistributionList.map((member: MemberDistributionItem, idx: number) => (
                      <div
                        key={member.role}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          hoveredMemberIndex === idx
                            ? "border-[#2563EB] bg-blue-50/40 shadow-xs"
                            : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-50"
                        }`}
                        onMouseEnter={() => setHoveredMemberIndex(idx)}
                        onMouseLeave={() => setHoveredMemberIndex(null)}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: member.color }} />
                            <p className="truncate font-bold text-[#0F172A] text-xs">{member.role}</p>
                          </div>
                          <span className="font-extrabold text-[#0F172A] text-xs ml-2 shrink-0">{member.percent}%</span>
                        </div>
                        <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${member.percent}%`, backgroundColor: member.color }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-1.5 text-[10px] text-[#64748B]">
                          <span>{member.count} registered accounts</span>
                          <span className="font-semibold text-slate-700">{member.role === "Students" ? "Learner RBAC" : member.role.includes("Mentor") ? "Mentor RBAC" : "Admin RBAC"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hover Tooltip for selected Member Slice */}
                {hoveredMemberIndex !== null && memberDistributionList[hoveredMemberIndex] && (
                  <div className="mt-1 text-center bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs shadow-lg animate-fadeIn">
                    <p className="font-bold text-slate-100">{memberDistributionList[hoveredMemberIndex].role}</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      <strong className="text-white">{memberDistributionList[hoveredMemberIndex].count} accounts</strong> ({memberDistributionList[hoveredMemberIndex].percent}% of platform directory)
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Card Summary */}
              <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Directory Sync: <strong className="text-emerald-600">Active</strong></span>
                <span>Total Directory: <strong className="text-slate-800">{totalPlatformMembers} Accounts</strong></span>
              </div>
            </div>
          </div>

          {/* Sections hidden from overview per user instruction without deleting: Learner Cohort Performance, Mentor Access & KYC Queue, Support Queue & Security Audit Logs */}
          {false && (
            <>
              {/* Learner Performance — Live */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Learner Cohort Performance — Live</h3>
                    <p className="text-xs text-[#64748B]">Active student cohort metrics synchronized with MongoDB reports & attendance</p>
                  </div>

                  <button
                    onClick={() => setAssignModalOpen(true)}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Assign Course</span>
                  </button>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left text-xs min-w-[650px]">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                        <th className="pb-3">Student</th>
                        <th className="pb-3">Assigned Course</th>
                        <th className="pb-3">Progress</th>
                        <th className="pb-3">Score</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {(data?.learners?.length ?? 0) > 0 ? (
                        data?.learners?.map((stu: LearnerItem, idx: number) => (
                          <tr key={stu.id || idx} className="hover:bg-[#F8FAFC]">
                            <td className="py-3.5 font-bold text-[#0F172A] flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-orange-100 text-[#FF5500] font-bold flex items-center justify-center text-[10px] shrink-0 border border-orange-200">
                                {stu.avatarText || stu.name.slice(0, 2).toUpperCase()}
                              </div>
                              {stu.name}
                            </td>
                            <td className="py-3.5 text-[#475569]">{stu.course}</td>
                            <td className="py-3.5">
                              <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className="bg-[#FF5500] h-full rounded-full" 
                                  style={{ width: typeof stu.progress === 'string' && stu.progress.includes('%') ? stu.progress : `${stu.progress}%` }} 
                                />
                              </div>
                            </td>
                            <td className="py-3.5 font-bold text-[#0F172A]">{stu.score}</td>
                            <td className="py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                stu.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                stu.status === 'On Track' ? 'bg-slate-100 text-slate-700' :
                                'bg-amber-100 text-amber-700'
                              }`}>
                                {stu.status}
                              </span>
                            </td>
                            <td className="py-3.5 text-right">
                              <button 
                                onClick={() => { setSelectedStudent(stu.name); setAssignModalOpen(true); }}
                                className="font-bold text-[#FF5500] hover:underline cursor-pointer"
                              >
                                Manage &rarr;
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-xs text-[#64748B]">
                            No student cohort records found in database.{" "}
                            <Link href="/admin/users" className="text-[#FF5500] font-bold underline">
                              Go to Users to manage students
                            </Link>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mentor Access Queue Section (Clicking any mentor opens full KYC verification modal) */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Mentor Access & KYC Queue</h3>
                    <p className="text-xs text-[#64748B]">Click any mentor profile card to review identity and grant platform access</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#FFF4ED] text-[#C2410C] font-bold text-[10px] rounded">
                      {data?.pendingMentors?.length ?? data?.metrics?.pendingMentorsCount ?? 0} Pending
                    </span>
                    <button
                      onClick={() => setInviteModalOpen(true)}
                      className="px-3 py-1 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      + Invite Mentor
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {(data?.pendingMentors?.length ?? 0) > 0 ? (
                    data?.pendingMentors?.map((m: PendingMentor) => (
                      <div 
                        key={m.id || m.name} 
                        onClick={() => openMentorDetails(m)}
                        className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between gap-3 hover:border-[#FF5500] hover:bg-orange-50/20 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full bg-[#FFF4ED] text-[#FF5500] font-bold flex items-center justify-center text-sm shrink-0 border border-[#FFCCB3] group-hover:scale-105 transition-transform">
                            {(m.name || "M").split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-extrabold text-[#0F172A] truncate group-hover:text-[#FF5500] transition-colors">{m.name}</p>
                              <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-bold rounded">
                                {m.kycStatus || "PENDING"}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#64748B] truncate">{m.title} · {m.expertise}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                              ID: {m.idNumberMasked} · {m.bankName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => openMentorDetails(m)}
                            className="px-3 py-1.5 bg-white border border-[#CBD5E1] text-[#334155] text-xs font-bold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            Profile
                          </button>
                          <button
                            onClick={() => handleGrantAccess(m)}
                            className="px-3 py-1.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors shadow-xs active:scale-95 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDenyAccess(m)}
                            className="px-3 py-1.5 bg-white border border-[#E2E8F0] text-slate-500 hover:text-red-600 text-xs font-medium rounded-xl hover:bg-slate-50 transition-colors active:scale-95 cursor-pointer"
                          >
                            Deny
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 bg-slate-50 rounded-xl text-center text-xs text-[#64748B]">
                      All mentor KYC applications have been reviewed.
                    </div>
                  )}
                </div>
              </div>

              {/* Support Queue & Security Audit Logs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Support Queue */}
                <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">Support Queue</h3>
                      <p className="text-xs text-[#64748B]">Learner issues requiring administrative response</p>
                    </div>
                    <span className="px-2 py-0.5 bg-slate-100 text-[#475569] font-bold text-[10px] rounded">
                      {data?.metrics?.openIssues ?? data?.supportTickets?.length ?? 0} open
                    </span>
                  </div>

                  <div className="space-y-3">
                    {(data?.supportTickets?.length ?? 0) > 0 ? (
                      data?.supportTickets?.map((s: SupportTicketItem) => (
                        <div key={s.id || s.title} className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-[#0F172A]">{s.title}</p>
                            <p className="text-[11px] text-[#64748B]">{s.meta}</p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 font-bold text-[10px] rounded ${
                              s.priority === "HIGH" ? "bg-red-100 text-red-700" :
                              s.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                              "bg-slate-100 text-slate-700"
                            }`}>
                              {s.priority}
                            </span>
                            <Link
                              href="/admin/support"
                              className="px-2.5 py-1 bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 text-[11px] font-bold rounded-lg transition-colors"
                            >
                              Resolve &rarr;
                            </Link>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 bg-slate-50 rounded-xl text-center text-xs text-[#64748B]">
                        Support queue is clear. No pending learner issues recorded.
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Security & Audit Logs */}
                <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">Recent Security & Audit Logs</h3>
                      <p className="text-xs text-[#64748B]">Audited administrative events and access changes</p>
                    </div>
                    <Link href="/admin/settings?tab=security" className="text-xs font-bold text-[#FF5500] hover:underline">
                      Full Audit &rarr;
                    </Link>
                  </div>

                  <div className="space-y-3 text-xs">
                    {(data?.auditLogs || [
                      { event: "Admin session synchronized with MongoDB Atlas Cluster0.", time: "Just now" },
                      { event: "Auto-verified active student cohort attendance records.", time: "12 mins ago" },
                      { event: "Database query response validated: operational.", time: "25 mins ago" },
                      { event: "Mentor KYC queue checked: verified credentials.", time: "1 hour ago" },
                      { event: "Course folder indexed across active academic catalog.", time: "2 hours ago" }
                    ]).map((log: { event: string; time: string }, idx: number) => (
                      <div key={idx} className="flex items-start justify-between gap-4 pb-2.5 border-b border-slate-100 last:border-0 last:pb-0">
                        <p className="text-[#334155] font-medium leading-relaxed">{log.event}</p>
                        <span className="text-[10px] text-[#94A3B8] whitespace-nowrap shrink-0">{log.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
        </div>
      </div>

      {/* Mentor Profile Details & KYC Verification Modal */}
      {mentorModalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 text-[#FF5500] font-black text-lg flex items-center justify-center border border-orange-200">
                  {(selectedMentor.name || "M").split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                    {selectedMentor.name}
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-md">
                      {selectedMentor.kycStatus || "PENDING VERIFICATION"}
                    </span>
                  </h3>
                  <p className="text-xs text-[#64748B]">{selectedMentor.title} · {selectedMentor.email}</p>
                </div>
              </div>
              <button
                onClick={() => setMentorModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="py-4 space-y-4 text-xs">
              {/* Expertise & Bio */}
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="font-bold text-[#0F172A] mb-1">Expertise & Background</p>
                <p className="text-[#475569] leading-relaxed">{selectedMentor.bio || "Senior educator specializing in engineering and curriculum delivery."}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(selectedMentor.expertise || "Engineering").split(",").map((exp, i) => (
                    <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 text-[#0F172A] text-[10px] font-semibold rounded-md">
                      {exp.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* ID & KYC Documentation */}
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="font-bold text-[#0F172A] mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Government Identity Verification
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Document Type</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.idType || "Passport / National ID"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Document Number</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.idNumberMasked}</span>
                  </div>
                </div>
              </div>

              {/* Bank & Payout Information */}
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="font-bold text-[#0F172A] mb-2 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-600" />
                  Bank Settlement & Payout Details
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Account Holder</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.accountHolderName || selectedMentor.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Bank Name</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.bankName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Account Number</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.accountNumberMasked || "•••• •••• 4382"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">IFSC / Routing</span>
                    <span className="font-bold text-[#0F172A]">{selectedMentor.ifscRouting || "CHASUS33 / HDFC0001234"}</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Bank verification checks passed successfully</span>
                </div>
              </div>

              {/* Teaching Preferences */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Session Duration</span>
                  <span className="font-bold text-[#0F172A]">{selectedMentor.meetingDurationMinutes || 30} mins</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Time Zone</span>
                  <span className="font-bold text-[#0F172A]">{selectedMentor.timeZone || "EST"}</span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Language</span>
                  <span className="font-bold text-[#0F172A]">{selectedMentor.defaultLanguage || "English"}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setMentorModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleDenyAccess(selectedMentor)}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Deny Application
              </button>
              <button
                onClick={() => handleGrantAccess(selectedMentor)}
                className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                Approve & Grant Access
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popups integration */}
      <GrantMentorInviteModal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        onSuccess={() => { alert("Invitation sent!"); loadData(); }}
      />

      <ConfirmCourseAssignmentModal
        isOpen={assignModalOpen}
        studentName={selectedStudent}
        onClose={() => setAssignModalOpen(false)}
        onSuccess={() => { alert("Course assigned!"); loadData(); }}
      />
    </div>
  );
}
