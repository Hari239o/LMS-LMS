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
  X 
} from "lucide-react";

interface TicketItem {
  id?: string;
  ticketId: string;
  subject: string;
  studentName?: string;
  studentEmail?: string;
  courseName?: string;
  priority?: string;
  status: string;
  date?: string;
  message?: string;
  description?: string;
  reply?: string;
}

export default function AdminSupportPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "open" | "resolved">("all");
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Selected ticket
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [resolving, setResolving] = useState(false);

  const loadTickets = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      const data = await getAdminSupportTickets();
      const valid = Array.isArray(data) ? (data as TicketItem[]) : [];
      setTickets(valid);
      if (valid.length > 0) {
        setSelectedTicket((prev) => prev || valid[0]);
        setReplyText((prev) => prev || valid[0].reply || "");
      }
    } catch (err) {
      console.error("Error loading tickets:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    getAdminSupportTickets()
      .then((data) => {
        if (!ignore) {
          const valid = Array.isArray(data) ? (data as TicketItem[]) : [];
          setTickets(valid);
          if (valid.length > 0) {
            setSelectedTicket((prev) => prev || valid[0]);
            setReplyText((prev) => prev || valid[0].reply || "");
          }
        }
      })
      .catch((err) => {
        console.error("Error loading tickets:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        !q || 
        (t.ticketId && t.ticketId.toLowerCase().includes(q)) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        (t.studentName && t.studentName.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q));

      const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;

      const matchesTab = 
        activeTab === "all" ||
        (activeTab === "open" && t.status !== "Resolved" && t.status !== "RESOLVED") ||
        (activeTab === "resolved" && (t.status === "Resolved" || t.status === "RESOLVED"));

      return matchesSearch && matchesPriority && matchesTab;
    });
  }, [tickets, searchQuery, priorityFilter, activeTab]);

  const handleSendReply = async () => {
    const ticketId = selectedTicket?.id || selectedTicket?.ticketId;
    if (!ticketId || !replyText.trim()) return;
    try {
      setSendingReply(true);
      await replyAdminSupportTicket(ticketId, replyText);
      alert("Reply sent to learner!");
      loadTickets(true);
    } catch {
      alert("Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  const handleResolve = async () => {
    const ticketId = selectedTicket?.id || selectedTicket?.ticketId;
    if (!ticketId || !selectedTicket) return;
    try {
      setResolving(true);
      await resolveAdminSupportTicket(ticketId);
      alert("Ticket resolved successfully!");
      setSelectedTicket({ ...selectedTicket, status: "Resolved" });
      loadTickets(true);
    } catch {
      alert("Failed to resolve ticket");
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <AdminHeader
          title="Support & Escalations Center"
          subtitle="Real-time learner inquiries, technical issues and mentor escalation tickets from MongoDB."
          onOpenMobile={() => setMobileOpen(true)}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => loadTickets(true)}
                title="Refresh support tickets"
                className="p-2 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 rounded-xl transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#FF5500]" : ""}`} />
              </button>
            </div>
          }
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            {[
              { id: "all", label: `All Tickets (${tickets.length})` },
              { id: "open", label: `Open Tickets (${tickets.filter(t => t.status !== "Resolved" && t.status !== "RESOLVED").length})` },
              { id: "resolved", label: `Resolved (${tickets.filter(t => t.status === "Resolved" || t.status === "RESOLVED").length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as "all" | "open" | "resolved")}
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

          {/* Search & Filters */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder="Search ticket ID, student name or issue..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] outline-none focus:border-[#FF5500]"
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
                className="px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#475569] outline-none"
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
            <div className="py-20 text-center text-xs text-slate-400">Loading live support tickets from MongoDB Atlas...</div>
          ) : tickets.length === 0 ? (
            <div className="p-16 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm text-center space-y-3">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h4 className="text-base font-extrabold text-[#0F172A]">No Support Tickets</h4>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                Student and mentor inquiries submitted from the learning platform will appear in this queue in real-time.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Ticket Queue */}
              <div className="space-y-4">
                <div className="p-5 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">Ticket Queue</h3>
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                      {filteredTickets.length} tickets
                    </span>
                  </div>

                  <div className="space-y-2 text-xs pt-1">
                    {filteredTickets.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedTicket(t);
                          setReplyText(t.reply || "");
                        }}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          selectedTicket?.id === t.id
                            ? "bg-[#FFF4ED] border-[#FF5500] shadow-sm"
                            : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-slate-300"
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
                          <span>{t.studentName}</span>
                          <span className="font-mono text-[10px]">{t.ticketId}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 2 Cols: Ticket Details & Action */}
              <div className="lg:col-span-2 space-y-6">
                {selectedTicket ? (
                  <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-base font-extrabold text-[#0F172A]">{selectedTicket.subject}</h3>
                        <p className="text-xs text-[#64748B] mt-0.5 font-mono">
                          Ticket ID: {selectedTicket.ticketId} · Requester: {selectedTicket.studentName}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          selectedTicket.priority === "HIGH" ? "bg-red-100 text-red-700" :
                          selectedTicket.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                          "bg-slate-100 text-slate-700"
                        }`}>
                          ● {selectedTicket.priority} Priority
                        </span>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-blue-100 text-blue-700"
                        }`}>
                          ● {selectedTicket.status}
                        </span>
                      </div>
                    </div>

                    {/* Inquiry Description */}
                    <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                          {selectedTicket.studentName ? selectedTicket.studentName.charAt(0) : "S"}
                        </div>
                        <span className="font-bold text-[#0F172A]">{selectedTicket.studentName}</span>
                      </div>
                      <p className="text-[#334155] leading-relaxed pl-8">
                        {selectedTicket.description}
                      </p>
                    </div>

                    {/* Reply Section */}
                    <div className="space-y-3 pt-2">
                      <label className="block text-xs font-bold text-[#0F172A]">
                        Send Official Response
                      </label>
                      <textarea
                        rows={4}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type an official resolution or reply for this learner..."
                        className="w-full p-3 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                      />

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          onClick={handleResolve}
                          disabled={resolving || selectedTicket.status === "Resolved"}
                          className="px-4 py-2 border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors disabled:opacity-50"
                        >
                          {resolving ? "Resolving..." : selectedTicket.status === "Resolved" ? "Already Resolved" : "Mark as Resolved"}
                        </button>
                        <button
                          onClick={handleSendReply}
                          disabled={sendingReply || !replyText.trim()}
                          className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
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
  );
}
