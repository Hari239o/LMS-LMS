"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminSupportTickets, replyAdminSupportTicket, resolveAdminSupportTicket } from "@/lib/api";
import { 
  Search, 
  Send, 
  CheckCircle, 
  RefreshCw, 
  X,
  Clock,
  MessageSquare,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

interface TicketReply {
  id?: string;
  sender?: string;
  senderName?: string;
  text: string;
  createdAt?: number;
}

interface TicketItem {
  id?: string;
  ticketId: string;
  subject: string;
  studentName?: string;
  studentEmail?: string;
  courseName?: string;
  category?: string;
  priority?: string;
  status: string;
  date?: string;
  message?: string;
  description?: string;
  reply?: string;
  replies?: TicketReply[];
  createdAt?: number;
  updatedAt?: number;
  resolvedAt?: number;
}

export default function AdminSupportPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "open" | "resolved">("all");
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Selected ticket & reply state
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadTickets = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const data = await getAdminSupportTickets();
      const valid = Array.isArray(data) ? (data as TicketItem[]) : [];
      setTickets(valid);

      // Keep selected ticket synchronized
      setSelectedTicket((prev) => {
        if (!prev) return valid[0] || null;
        const matching = valid.find(
          (t) => (t.id && t.id === prev.id) || (t.ticketId && t.ticketId === prev.ticketId)
        );
        return matching || valid[0] || null;
      });
    } catch (err) {
      console.error("Error loading tickets:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Background auto-refresh polling every 5 seconds + instant BroadcastChannel sync
  useEffect(() => {
    const timer = setInterval(() => {
      loadTickets(false);
    }, 5000);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("geonixa-support");
      channel.onmessage = () => loadTickets(false);
    }
    const onFocus = () => loadTickets(false);
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      if (channel) channel.close();
    };
  }, [loadTickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q || 
        (t.ticketId && t.ticketId.toLowerCase().includes(q)) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        (t.studentName && t.studentName.toLowerCase().includes(q)) ||
        (t.studentEmail && t.studentEmail.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.courseName && t.courseName.toLowerCase().includes(q));

      const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;

      const isResolved = t.status === "Resolved" || t.status === "RESOLVED";
      const matchesTab = 
        activeTab === "all" ||
        (activeTab === "open" && !isResolved) ||
        (activeTab === "resolved" && isResolved);

      return matchesSearch && matchesPriority && matchesTab;
    });
  }, [tickets, searchQuery, priorityFilter, activeTab]);

  const handleSendReply = async () => {
    const ticketId = selectedTicket?.id || selectedTicket?.ticketId;
    if (!ticketId || !replyText.trim() || !selectedTicket) return;

    const trimmed = replyText.trim();
    try {
      setSendingReply(true);
      const res = await replyAdminSupportTicket(ticketId, trimmed);

      // Create new reply object
      const newReplyItem: TicketReply = res?.reply || {
        id: `reply-${Date.now()}`,
        sender: "admin",
        senderName: "GEONIXA Support Admin",
        text: trimmed,
        createdAt: Date.now(),
      };

      // Optimistic update of selectedTicket
      const updatedSelected: TicketItem = {
        ...selectedTicket,
        reply: trimmed,
        status: "In Progress",
        replies: [...(selectedTicket.replies || []), newReplyItem],
        updatedAt: Date.now(),
      };
      setSelectedTicket(updatedSelected);

      // Optimistic update of tickets list
      setTickets((prev) =>
        prev.map((t) =>
          (t.id && t.id === selectedTicket.id) || (t.ticketId && t.ticketId === selectedTicket.ticketId)
            ? updatedSelected
            : t
        )
      );

      setReplyText("");
      showToast("Official response sent to student!");
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("geonixa-support");
        ch.postMessage({ type: "TICKET_UPDATED", ticketId });
        ch.close();
      }
      // Background sync
      loadTickets(false);
    } catch (err) {
      console.error("Failed to send reply:", err);
      showToast("Failed to send reply. Please try again.");
    } finally {
      setSendingReply(false);
    }
  };

  const handleResolve = async () => {
    const ticketId = selectedTicket?.id || selectedTicket?.ticketId;
    if (!ticketId || !selectedTicket) return;

    try {
      setResolving(true);
      const res = await resolveAdminSupportTicket(ticketId);

      const resolveNote: TicketReply = res?.reply || {
        id: `res-${Date.now()}`,
        sender: "admin",
        senderName: "GEONIXA Support Admin",
        text: "Ticket has been officially resolved by administrator.",
        createdAt: Date.now(),
      };

      const updatedSelected: TicketItem = {
        ...selectedTicket,
        status: "Resolved",
        resolvedAt: Date.now(),
        replies: [...(selectedTicket.replies || []), resolveNote],
      };
      setSelectedTicket(updatedSelected);

      setTickets((prev) =>
        prev.map((t) =>
          (t.id && t.id === selectedTicket.id) || (t.ticketId && t.ticketId === selectedTicket.ticketId)
            ? updatedSelected
            : t
        )
      );

      showToast("Ticket marked as Resolved successfully!");
      if (typeof BroadcastChannel !== "undefined") {
        const ch = new BroadcastChannel("geonixa-support");
        ch.postMessage({ type: "TICKET_UPDATED", ticketId });
        ch.close();
      }
      loadTickets(false);
    } catch (err) {
      console.error("Failed to resolve ticket:", err);
      showToast("Failed to mark ticket as resolved.");
    } finally {
      setResolving(false);
    }
  };

  const openTicketsCount = tickets.filter(
    (t) => t.status !== "Resolved" && t.status !== "RESOLVED"
  ).length;
  const resolvedTicketsCount = tickets.filter(
    (t) => t.status === "Resolved" || t.status === "RESOLVED"
  ).length;

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-gradient-to-br from-[#F4F7FB] via-[#F8FAFC] to-[#FFF7F3]">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        {/* Floating Toast Alert */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        <main className="p-4 sm:p-5 lg:p-6 space-y-5 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Navigation Tabs + Refresh */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-1 min-w-0">
            <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto scrollbar-none">
              {[
                { id: "all", label: `All Tickets (${tickets.length})` },
                { id: "open", label: `Open Tickets (${openTicketsCount})` },
                { id: "resolved", label: `Resolved (${resolvedTicketsCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as "all" | "open" | "resolved")}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-white/85 text-[#FF5500] shadow-xs ring-1 ring-[#FFD0B8]"
                      : "text-[#64748B] hover:text-[#0F172A] hover:bg-white/60"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => loadTickets(true)}
              title="Refresh support tickets"
              className="p-2 bg-white/80 border border-[#E2E8F0] hover:bg-white text-slate-700 rounded-xl transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#FF5500]" : ""}`} />
            </button>
          </div>

          {/* Search & Filters */}
          <div className="p-4 bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-slate-200/75 rounded-2xl shadow-[0_14px_34px_-12px_rgba(15,23,42,0.07),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search ticket ID, student name or issue..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] outline-none focus:border-[#FF5500] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#475569] outline-none cursor-pointer"
              >
                <option value="ALL">All Priorities</option>
                <option value="HIGH">High Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="LOW">Low Priority</option>
              </select>
            </div>
          </div>

          {/* Content Layout */}
          {loading ? (
            <div className="py-24 text-center space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin text-[#FF5500] mx-auto" />
              <p className="text-xs text-slate-500 font-medium">Connecting to MongoDB Atlas...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-16 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="text-base font-extrabold text-[#0F172A]">All Clear! No Support Tickets</h4>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                No active or pending tickets in the queue. When students raise tickets on the LMS Help Center, they will arrive here automatically in real-time.
              </p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-12 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm text-center space-y-3">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-[#0F172A]">No Matching Tickets</h4>
              <p className="text-xs text-[#64748B]">
                No tickets found for your current search query or filter selection.
              </p>
              <button
                onClick={() => { setSearchQuery(""); setPriorityFilter("ALL"); setActiveTab("all"); }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Ticket Queue */}
              <div className="space-y-4">
                <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Ticket Queue</h3>
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                      {filteredTickets.length} {filteredTickets.length === 1 ? "ticket" : "tickets"}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs pt-1 max-h-[calc(100vh-340px)] overflow-y-auto custom-scrollbar pr-1">
                    {filteredTickets.map((t) => {
                      const isSelected = selectedTicket?.id === t.id || selectedTicket?.ticketId === t.ticketId;
                      const isResolved = t.status === "Resolved" || t.status === "RESOLVED";

                      return (
                        <div
                          key={t.id || t.ticketId}
                          onClick={() => {
                            setSelectedTicket(t);
                          }}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? "bg-[#FFF4ED] border-[#FF5500] shadow-xs"
                              : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-slate-300 hover:bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-[#0F172A] truncate">{t.subject}</p>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                              t.priority === "HIGH" ? "bg-red-100 text-red-700" :
                              t.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                              "bg-slate-100 text-slate-700"
                            }`}>
                              {t.priority}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-2">
                            <span className="truncate max-w-[150px]">{t.studentName}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`w-1.5 h-1.5 rounded-full ${isResolved ? "bg-emerald-500" : "bg-blue-500"}`} />
                              <span className="font-mono text-[10px]">{t.ticketId}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 2 Columns: Selected Ticket Conversation & Official Response */}
              <div className="lg:col-span-2 space-y-6">
                {selectedTicket ? (
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-5">
                    {/* Ticket Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-base font-extrabold text-[#0F172A]">{selectedTicket.subject}</h3>
                        <p className="text-xs text-[#64748B] mt-0.5 font-mono">
                          Ticket ID: {selectedTicket.ticketId} · Requester: {selectedTicket.studentName} {selectedTicket.studentEmail ? `(${selectedTicket.studentEmail})` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                          selectedTicket.priority === "HIGH" ? "bg-red-100 text-red-700" :
                          selectedTicket.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                          "bg-slate-100 text-slate-700"
                        }`}>
                          ● {selectedTicket.priority} Priority
                        </span>
                        <span className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                          selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-blue-100 text-blue-700"
                        }`}>
                          ● {selectedTicket.status}
                        </span>
                      </div>
                    </div>

                    {/* Meta Info Bar: Course & Category */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] bg-[#F8FAFC] p-2.5 rounded-xl border border-slate-100">
                      <span className="font-bold text-[#0F172A]">Course:</span>
                      <span className="font-medium">{selectedTicket.courseName || "General LMS Platform"}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-bold text-[#0F172A]">Category:</span>
                      <span className="font-medium">{selectedTicket.category || "General Support"}</span>
                    </div>

                    {/* Interactive Message Thread */}
                    <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                      {/* Initial Student Message */}
                      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                              {selectedTicket.studentName ? selectedTicket.studentName.charAt(0).toUpperCase() : "S"}
                            </div>
                            <span className="font-bold text-[#0F172A]">{selectedTicket.studentName || "Student"}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {selectedTicket.createdAt ? new Date(selectedTicket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Initial inquiry"}
                          </span>
                        </div>
                        <p className="text-[#334155] leading-relaxed pl-8 whitespace-pre-wrap">
                          {selectedTicket.description}
                        </p>
                      </div>

                      {/* Subsequent Replies (Follow-ups & Admin Responses) */}
                      {selectedTicket.replies && selectedTicket.replies.length > 0 && (
                        selectedTicket.replies
                          .filter((r, idx) => !(idx === 0 && r.sender === "student" && r.text?.trim() === selectedTicket.description?.trim()))
                          .map((r, idx) => {
                          const isAdmin = r.sender === "admin" || (r.senderName && r.senderName.toLowerCase().includes("admin"));
                          const isMentor = r.sender === "mentor";
                          const isStaff = isAdmin || isMentor;
                          return (
                            <div
                              key={r.id || idx}
                              className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                                isAdmin
                                  ? "bg-emerald-50/60 border-emerald-200"
                                  : isMentor
                                  ? "bg-indigo-50/60 border-indigo-200"
                                  : "bg-[#F8FAFC] border-[#E2E8F0]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[10px] ${
                                    isAdmin ? "bg-emerald-600 text-white" : isMentor ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-700"
                                  }`}>
                                    {isAdmin ? "A" : isMentor ? "M" : (r.senderName ? r.senderName.charAt(0).toUpperCase() : "S")}
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`font-bold ${isAdmin ? "text-emerald-900" : isMentor ? "text-indigo-900" : "text-[#0F172A]"}`}>
                                      {r.senderName || (isAdmin ? "GEONIXA Support Admin" : isMentor ? "Course Mentor" : "Student")}
                                    </span>
                                    {isStaff && (
                                      <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${isAdmin ? "bg-emerald-200/80 text-emerald-800" : "bg-indigo-200/80 text-indigo-800"}`}>
                                        {isAdmin ? "Super Admin" : "Mentor"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                                </span>
                              </div>
                              <p className={`leading-relaxed pl-8 whitespace-pre-wrap ${
                                isAdmin ? "text-emerald-950 font-medium" : "text-[#334155]"
                              }`}>
                                {r.text}
                              </p>
                            </div>
                          );
                        })
                      )}

                      {/* Resolution Banner */}
                      {(selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED") && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-semibold">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>This ticket has been officially resolved.</span>
                        </div>
                      )}
                    </div>

                    {/* Reply Action Section */}
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-bold text-[#0F172A]">
                        Send Official Response
                      </label>
                      <textarea
                        rows={4}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type an official resolution, guidance, or reply for this learner..."
                        className="w-full p-3 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                      />

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          onClick={handleResolve}
                          disabled={resolving || selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED"}
                          className="px-4 py-2 border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {resolving ? "Resolving..." : selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED" ? "Marked as Resolved" : "Mark as Resolved"}
                        </button>
                        <button
                          onClick={handleSendReply}
                          disabled={sendingReply || !replyText.trim()}
                          className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{sendingReply ? "Sending..." : "Send Reply"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-16 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm text-center text-xs text-slate-400">
                    Select a ticket from the queue on the left to review its details and reply.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
        </div>
      </div>
    </div>
  );
}

