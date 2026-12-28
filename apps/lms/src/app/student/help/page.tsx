"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  getStudentSupportTickets,
  createStudentSupportTicket,
  replyStudentSupportTicket,
  updateStudentSupportTicketStatus,
  fetchWithAuth,
} from "@/lib/api";
import {
  Menu,
  Bell,
  CheckCircle,
  RefreshCw,
  Send,
  MessageSquare,
  Search,
  X,
  RotateCcw,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

interface TicketReply {
  id?: string;
  sender?: string;
  senderName?: string;
  text: string;
  createdAt?: number;
}

interface StudentTicket {
  id: string;
  ticketId: string;
  studentName?: string;
  studentEmail?: string;
  subject: string;
  description: string;
  courseName?: string;
  category?: string;
  priority: string;
  status: string;
  createdAt: number;
  updatedAt?: number;
  resolvedAt?: number;
  reply?: string;
  replies?: TicketReply[];
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  actionUrl?: string;
  createdAt: number;
  read: boolean;
}

function isResolvedStatus(status?: string): boolean {
  const s = (status || "").toUpperCase();
  return s === "RESOLVED" || s === "SOLVED";
}

function getStatusBadgeInfo(status?: string) {
  const s = (status || "Open").toUpperCase();
  if (s === "RESOLVED" || s === "SOLVED") {
    return {
      label: "Resolved",
      detailLabel: "Resolved",
      pillClass: "bg-emerald-100 text-emerald-700 border border-emerald-200",
      dotClass: "bg-emerald-500",
    };
  }
  if (s === "IN PROGRESS" || s === "IN_PROGRESS") {
    return {
      label: "Admin Replied",
      detailLabel: "In Progress · Admin Replied",
      pillClass: "bg-amber-100 text-amber-800 border border-amber-200",
      dotClass: "bg-amber-500",
    };
  }
  if (s === "ESCALATED") {
    return {
      label: "Escalated",
      detailLabel: "Priority Admin Review",
      pillClass: "bg-purple-100 text-purple-700 border border-purple-200",
      dotClass: "bg-purple-500",
    };
  }
  return {
    label: "Sent to Admin",
    detailLabel: "Open · Sent to Admin",
    pillClass: "bg-blue-100 text-blue-700 border border-blue-200",
    dotClass: "bg-blue-500",
  };
}

export default function StudentSupport() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "open" | "resolved">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Real tickets state
  const [tickets, setTickets] = useState<StudentTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<StudentTicket | null>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Simple direct-to-admin text ticket state
  const [ticketMessage, setTicketMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Follow-up & lifecycle state
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const ticketDetailRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  const broadcastUpdate = useCallback(() => {
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel("geonixa-support");
      ch.postMessage({ type: "TICKET_UPDATED" });
      ch.close();
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetchWithAuth("/student/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
        setUnreadCount(typeof data.unreadCount === "number" ? data.unreadCount : 0);
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const markNotificationRead = async (id?: string) => {
    try {
      const res = await fetchWithAuth("/student/notifications", {
        method: "POST",
        body: JSON.stringify(id ? { id } : { markAllRead: true }),
      });
      if (res.ok) {
        loadNotifications();
      }
    } catch {
      // ignore
    }
  };

  const loadTickets = useCallback(
    async (isManual = false, silent = false) => {
      try {
        if (isManual) setRefreshing(true);
        else if (!silent) setLoading(true);

        const data = await getStudentSupportTickets();
        const list = Array.isArray(data) ? (data as StudentTicket[]) : [];
        setTickets(list);

        setSelectedTicket((prev) => {
          if (!prev) return list[0] || null;
          const updated = list.find(
            (t) => (t.id && t.id === prev.id) || (t.ticketId && t.ticketId === prev.ticketId)
          );
          return updated || list[0] || null;
        });
      } catch (err) {
        console.error("Failed to load student tickets:", err);
        if (isManual) {
          showToast("Could not refresh tickets. Please check your connection.", "error");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  const refreshAll = useCallback(
    (isManual = false) => {
      loadTickets(isManual, !isManual);
      loadNotifications();
    },
    [loadTickets, loadNotifications]
  );

  useEffect(() => {
    loadTickets(false, false);
    loadNotifications();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadTickets(false, true);
        loadNotifications();
      }
    }, 5000);

    const handleFocus = () => {
      loadTickets(false, true);
      loadNotifications();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        handleFocus();
      }
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("geonixa-support");
      channel.onmessage = () => {
        loadTickets(false, true);
        loadNotifications();
      };
    }

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (channel) channel.close();
    };
  }, [loadTickets, loadNotifications]);

  // Close notification popover on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener("mousedown", onDocClick);
    }
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [showNotifications]);

  const submitTicketMessage = async () => {
    setFormError(null);
    const trimmed = ticketMessage.trim();

    if (!trimmed) {
      setFormError("Please enter your message to raise a ticket.");
      return;
    }

    try {
      setSubmitting(true);
      const firstLine = trimmed.split(/\r?\n/)[0].trim();
      const autoSubject =
        firstLine.length > 72 ? `${firstLine.slice(0, 69).trim()}...` : firstLine;

      const res = await createStudentSupportTicket({
        subject: autoSubject,
        description: trimmed,
        courseName: "Direct Admin Support",
        category: "Admin Support",
        priority: "MEDIUM",
        directToAdmin: true,
      });

      showToast(`Ticket ${res.ticket?.ticketId || "created"} sent directly to Admin!`);
      setTicketMessage("");

      if (activeTab === "resolved") {
        setActiveTab("open");
      }

      if (res.ticket) {
        setSelectedTicket(res.ticket);
      }
      broadcastUpdate();
      await loadTickets(true, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit ticket.";
      setFormError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitTicketMessage();
  };

  const handleSendFollowUpReply = async () => {
    if (!selectedTicket || !replyText.trim()) return;
    const ticketKey = selectedTicket.id || selectedTicket.ticketId;
    const trimmed = replyText.trim();

    try {
      setSendingReply(true);
      const res = await replyStudentSupportTicket(ticketKey, trimmed);
      setReplyText("");

      if (res?.reply) {
        setSelectedTicket((prev) =>
          prev
            ? {
                ...prev,
                status: res.status || "Open",
                updatedAt: res.updatedAt || Date.now(),
                replies: [...(prev.replies || []), res.reply],
              }
            : prev
        );
      }

      showToast("Your message was sent to Admin!");
      broadcastUpdate();
      await loadTickets(false, true);
      setTimeout(() => threadEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send message.";
      showToast(msg, "error");
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleTicketStatus = async (nextStatus: "Resolved" | "Open") => {
    if (!selectedTicket) return;
    const ticketKey = selectedTicket.id || selectedTicket.ticketId;

    try {
      setUpdatingStatus(true);
      const res = await updateStudentSupportTicketStatus(ticketKey, nextStatus);

      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: res.status || nextStatus,
              updatedAt: res.updatedAt || Date.now(),
              replies: res.reply ? [...(prev.replies || []), res.reply] : prev.replies,
            }
          : prev
      );

      showToast(
        nextStatus === "Resolved"
          ? `Ticket ${selectedTicket.ticketId} marked as Resolved.`
          : `Ticket ${selectedTicket.ticketId} reopened.`
      );
      broadcastUpdate();
      await loadTickets(false, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not update ticket status.";
      showToast(msg, "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const openCount = useMemo(
    () => tickets.filter((t) => !isResolvedStatus(t.status)).length,
    [tickets]
  );
  const resolvedCount = useMemo(
    () => tickets.filter((t) => isResolvedStatus(t.status)).length,
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      const resolved = isResolvedStatus(t.status);
      if (activeTab === "open" && resolved) return false;
      if (activeTab === "resolved" && !resolved) return false;

      if (!q) return true;
      return (
        (t.ticketId || "").toLowerCase().includes(q) ||
        (t.subject || "").toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q)
      );
    });
  }, [tickets, activeTab, searchQuery]);

  const activeTicket = useMemo(() => {
    if (!selectedTicket) return filteredTickets[0] || null;
    const exact = tickets.find(
      (t) =>
        (t.id && t.id === selectedTicket.id) ||
        (t.ticketId && t.ticketId === selectedTicket.ticketId)
    );
    return exact || selectedTicket;
  }, [selectedTicket, tickets, filteredTickets]);

  const threadReplies = useMemo(() => {
    if (!activeTicket) return [];
    const list = Array.isArray(activeTicket.replies) ? activeTicket.replies : [];
    const descTrimmed = (activeTicket.description || "").trim();
    return list.filter(
      (r, idx) => !(idx === 0 && r.sender === "student" && (r.text || "").trim() === descTrimmed)
    );
  }, [activeTicket]);

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F8FAFC] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-8">
        {/* Top Header */}
        <header className="px-4 lg:px-8 h-16 sm:h-20 shrink-0 flex justify-between items-center gap-2 bg-white/90 backdrop-blur-md sticky top-0 z-20 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={22} />
            </button>
            <div className="flex flex-col min-w-0 flex-1">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-[#0F172A] tracking-tight truncate">
                Support &amp; Help Center
              </h1>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-3 items-center shrink-0">
            <button
              onClick={() => refreshAll(true)}
              title="Refresh tickets & notifications"
              className="p-2.5 bg-white rounded-xl flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-[#0F172A] transition-colors cursor-pointer min-w-[40px] min-h-[40px]"
              aria-label="Refresh tickets"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin text-[#FF5500]" : ""} />
            </button>

            {/* Live Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications((v) => !v)}
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-gray-900 transition-colors relative cursor-pointer"
                title="Admin & LMS notifications"
                aria-label="View notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#FF5500] text-white text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-[min(calc(100vw-24px),24rem)] bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50">
                  <div className="px-4 pb-2.5 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-extrabold text-[#0F172A]">Notifications</h4>
                      <p className="text-[11px] text-slate-400">
                        {unreadCount > 0 ? `${unreadCount} unread updates` : "All caught up"}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markNotificationRead()}
                        className="text-[11px] font-bold text-[#FF5500] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications yet. Admin replies will appear here automatically.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => !n.read && markNotificationRead(n.id)}
                          className={`px-4 py-3 text-xs transition-colors cursor-pointer ${
                            n.read ? "bg-white hover:bg-slate-50" : "bg-orange-50/50 hover:bg-orange-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-[#0F172A]">{n.title}</p>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-[#FF5500] shrink-0 mt-1" />}
                          </div>
                          <p className="text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.createdAt).toLocaleString()}
                            </span>
                            {n.actionUrl && n.actionUrl !== "/student/help" && (
                              <Link
                                href={n.actionUrl}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#FF5500] hover:underline"
                              >
                                View <ExternalLink size={10} />
                              </Link>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed top-4 inset-x-4 sm:inset-x-auto sm:top-5 sm:right-5 sm:max-w-md z-50 flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl border animate-in fade-in slide-in-from-top-2 duration-200 ${
              toast.type === "error"
                ? "bg-red-50 text-red-800 border-red-200"
                : "bg-white text-[#0F172A] border-emerald-200"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            <span className="text-xs font-semibold flex-1 min-w-0">{toast.text}</span>
          </div>
        )}

        <div className="p-4 lg:p-8 flex flex-col gap-6 w-full max-w-[1440px] mx-auto">
          {/* NEW CLEAN PATTERN: Single Text-Type Quick Raise Ticket to Admin */}
          <form
            onSubmit={handleSubmitTicket}
            className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                  Raise a Ticket to Admin
                </h2>
                <p className="text-xs text-[#64748B]">
                  Just write your message or issue below — it goes directly to the Admin team.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Direct to Admin</span>
              </span>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1 min-w-0">
                <label htmlFor="direct-ticket-message" className="sr-only">
                  Ticket message for Admin
                </label>
                <textarea
                  id="direct-ticket-message"
                  rows={3}
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      submitTicketMessage();
                    }
                  }}
                  placeholder="Type your issue, question, or request directly to Admin..."
                  className="w-full p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-sm sm:text-xs text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !ticketMessage.trim()}
                className="w-full sm:w-auto px-5 py-3 sm:py-3.5 bg-[#FF5500] hover:bg-[#E64D00] text-white rounded-xl text-xs sm:text-sm font-bold transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap min-h-[44px]"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Sending..." : "Send to Admin"}</span>
              </button>
            </div>
          </form>

          {/* Status Tabs + Search Filter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-2">
            <div className="flex gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab("all")}
                className={`py-2 px-1 border-b-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  activeTab === "all"
                    ? "border-[#FF5500] text-[#FF5500]"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                My tickets ({tickets.length})
              </button>
              <button
                onClick={() => setActiveTab("open")}
                className={`py-2 px-1 border-b-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  activeTab === "open"
                    ? "border-[#FF5500] text-[#FF5500]"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                Open ({openCount})
              </button>
              <button
                onClick={() => setActiveTab("resolved")}
                className={`py-2 px-1 border-b-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  activeTab === "resolved"
                    ? "border-[#FF5500] text-[#FF5500]"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                Resolved ({resolvedCount})
              </button>
            </div>

            <div className="relative w-full md:w-72 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tickets by ID or message..."
                className="w-full pl-8 pr-8 py-2 bg-white border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Ticket History + Live Admin Conversation Split */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Ticket History List */}
            <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-4 sm:p-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Ticket history</h2>
                  <p className="text-xs text-[#64748B]">
                    Your direct support messages &amp; Admin responses
                  </p>
                </div>
                <span className="text-xs font-bold text-[#FF5500] bg-[#FFF4ED] px-2.5 py-1 rounded-lg shrink-0">
                  {filteredTickets.length} {filteredTickets.length === 1 ? "ticket" : "tickets"}
                </span>
              </div>

              {loading ? (
                <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#FF5500]" />
                  <span>Loading your tickets...</span>
                </div>
              ) : tickets.length === 0 ? (
                <div className="py-12 text-center space-y-2 border border-dashed border-[#E2E8F0] rounded-xl px-4">
                  <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No tickets raised yet</p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Type your message in the box above and click Send to Admin to raise a ticket.
                  </p>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="py-10 text-center space-y-3 border border-dashed border-[#E2E8F0] rounded-xl px-4">
                  <MessageSquare className="w-7 h-7 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No matching tickets</p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setActiveTab("all");
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Reset Search
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[340px] xl:max-h-[540px] overflow-y-auto custom-scrollbar pr-0.5">
                  {filteredTickets.map((t) => {
                    const isSelected =
                      activeTicket?.id === t.id || activeTicket?.ticketId === t.ticketId;
                    const badge = getStatusBadgeInfo(t.status);
                    const msgCount = Math.max(1, (t.replies || []).length);
                    return (
                      <div
                        key={t.id || t.ticketId}
                        onClick={() => {
                          setSelectedTicket(t);
                          if (typeof window !== "undefined" && window.innerWidth < 1280) {
                            setTimeout(
                              () => ticketDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
                              50
                            );
                          }
                        }}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                          isSelected
                            ? "bg-[#FFF4ED] border-[#FF5500]"
                            : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-2 break-words">
                              {t.description || t.subject}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0 whitespace-nowrap ${badge.pillClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
                            {badge.label}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="font-mono text-[10px] text-[#64748B]">
                            {t.ticketId} · {msgCount} {msgCount === 1 ? "msg" : "msgs"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(t.updatedAt || t.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active Admin Conversation Panel */}
            <div ref={ticketDetailRef} className="xl:col-span-7 min-w-0">
              {activeTicket ? (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-4 sm:p-6 space-y-5">
                  {(() => {
                    const badge = getStatusBadgeInfo(activeTicket.status);
                    const resolved = isResolvedStatus(activeTicket.status);
                    return (
                      <>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                          <div className="min-w-0 flex-1">
                            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight break-words">
                              {activeTicket.subject}
                            </h2>
                            <p className="text-xs text-[#64748B] mt-1 font-mono break-words">
                              {activeTicket.ticketId} · Direct to Admin
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Sent {new Date(activeTicket.createdAt).toLocaleString()}
                              {activeTicket.updatedAt && activeTicket.updatedAt !== activeTicket.createdAt
                                ? ` · Updated ${new Date(activeTicket.updatedAt).toLocaleString()}`
                                : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span
                              className={`text-[11px] font-bold px-3 py-1 rounded-full inline-flex items-center gap-1.5 ${badge.pillClass}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
                              {badge.detailLabel}
                            </span>

                            {resolved ? (
                              <button
                                onClick={() => handleToggleTicketStatus("Open")}
                                disabled={updatingStatus}
                                className="px-3 py-1 bg-white hover:bg-slate-50 border border-[#E2E8F0] rounded-lg text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>{updatingStatus ? "Updating..." : "Reopen"}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleTicketStatus("Resolved")}
                                disabled={updatingStatus}
                                className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-[11px] font-bold text-emerald-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>{updatingStatus ? "Updating..." : "Mark Resolved"}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Thread messages list */}
                        <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                          {/* Student Initial Query */}
                          <div className="border border-slate-200 rounded-xl p-3.5 sm:p-4 bg-[#F8FAFC]">
                            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                              <span className="text-xs font-bold text-[#0F172A]">
                                {activeTicket.studentName || "You"}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(activeTicket.createdAt).toLocaleString([], {
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words">
                              {activeTicket.description}
                            </p>
                          </div>

                          {/* Replies */}
                          {threadReplies.length > 0 ? (
                            threadReplies.map((r, idx) => {
                              const isAdmin =
                                r.sender === "admin" ||
                                (r.senderName && r.senderName.toLowerCase().includes("admin"));
                              return (
                                <div
                                  key={r.id || idx}
                                  className={`border rounded-xl p-3.5 sm:p-4 ${
                                    isAdmin
                                      ? "border-emerald-200 bg-emerald-50/50"
                                      : "border-slate-200 bg-[#F8FAFC]"
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                                      <span
                                        className={`text-xs font-bold ${
                                          isAdmin ? "text-emerald-800" : "text-[#0F172A]"
                                        }`}
                                      >
                                        {r.senderName || (isAdmin ? "GEONIXA Admin" : "You")}
                                      </span>
                                      {isAdmin && (
                                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-200/70 text-emerald-900">
                                          Admin
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {r.createdAt
                                        ? new Date(r.createdAt).toLocaleString([], {
                                            month: "short",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          })
                                        : ""}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                                    {r.text}
                                  </p>
                                </div>
                              );
                            })
                          ) : activeTicket.reply ? (
                            <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-3.5 sm:p-4">
                              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                                <span className="text-xs font-bold text-emerald-800">
                                  GEONIXA Admin
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  Official Response
                                </span>
                              </div>
                              <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                                {activeTicket.reply}
                              </p>
                            </div>
                          ) : (
                            <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                              Sent directly to Admin. Responses will appear here automatically.
                            </div>
                          )}

                          {resolved && (
                            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-medium">
                              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                              <span>
                                This ticket is resolved. Reopen anytime if you need more help from Admin.
                              </span>
                            </div>
                          )}
                          <div ref={threadEndRef} />
                        </div>

                        {/* Follow-up reply */}
                        {!resolved && (
                          <div className="border border-slate-200 rounded-xl p-3.5 sm:p-4 bg-slate-50 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="block text-xs font-bold text-[#0F172A]">
                                Send follow-up message to Admin
                              </label>
                              <span className="hidden sm:inline text-[10px] text-slate-400">Ctrl+Enter to send</span>
                            </div>
                            <textarea
                              rows={2}
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              onKeyDown={(e) => {
                                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                                  e.preventDefault();
                                  handleSendFollowUpReply();
                                }
                              }}
                              placeholder="Write a follow-up message for Admin..."
                              className="w-full p-3 bg-white border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors resize-none"
                            />
                            <div className="flex justify-end">
                              <button
                                onClick={handleSendFollowUpReply}
                                disabled={sendingReply || !replyText.trim()}
                                className="w-full sm:w-auto px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>{sendingReply ? "Sending..." : "Reply to Admin"}</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-8 sm:p-12 text-center space-y-2">
                  <MessageSquare className="w-9 h-9 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-bold text-[#0F172A]">Select a ticket to view</h3>
                  <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                    Raise a quick text ticket above or pick an existing ticket from your history to view Admin replies.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
