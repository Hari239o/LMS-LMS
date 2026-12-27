"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { 
  getStudentSupportTickets, 
  createStudentSupportTicket, 
  replyStudentSupportTicket,
  fetchWithAuth
} from "@/lib/api";
import { 
  Menu, 
  Bell, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  Send, 
  MessageSquare 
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
  reply?: string;
  replies?: TicketReply[];
}

export default function StudentSupport() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "open" | "resolved">("all");
  
  // Real tickets state
  const [tickets, setTickets] = useState<StudentTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<StudentTicket | null>(null);

  // New Ticket Form State
  const [enrolledCourseOptions, setEnrolledCourseOptions] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [courseName, setCourseName] = useState("General LMS Platform");
  const [category, setCategory] = useState("Video playback");
  const [priority, setPriority] = useState("MEDIUM");
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Follow-up reply state
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadTickets = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      const data = await getStudentSupportTickets();
      const list = Array.isArray(data) ? (data as StudentTicket[]) : [];
      setTickets(list);
      if (list.length > 0) {
        setSelectedTicket((prev) => {
          if (!prev) return list[0];
          const updated = list.find((t) => t.id === prev.id || t.ticketId === prev.ticketId);
          return updated || list[0];
        });
      } else {
        setSelectedTicket(null);
      }
    } catch (err) {
      console.error("Failed to load student tickets:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const fetchAll = () => {
      getStudentSupportTickets()
        .then((data) => {
          if (!ignore) {
            const list = Array.isArray(data) ? (data as StudentTicket[]) : [];
            setTickets(list);
            if (list.length > 0) {
              setSelectedTicket((prev) => {
                if (!prev) return list[0];
                const updated = list.find((t) => t.id === prev.id || t.ticketId === prev.ticketId);
                return updated || list[0];
              });
            }
          }
        })
        .catch((err) => console.error(err))
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    };

    fetchAll();
    fetchWithAuth("/student/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((dash) => {
        if (ignore || !dash || !Array.isArray(dash.enrolledCourses)) return;
        const titles = dash.enrolledCourses
          .map((c: { title?: string }) => (c.title || "").trim())
          .filter(Boolean);
        setEnrolledCourseOptions(titles);
        if (titles.length > 0) {
          setCourseName((prev) => (prev === "General LMS Platform" ? titles[0] : prev));
        }
      })
      .catch(() => {});

    const interval = setInterval(fetchAll, 15000);
    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, []);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      alert("Please enter both a subject and problem description.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await createStudentSupportTicket({
        subject: subject.trim(),
        description: description.trim(),
        courseName,
        category,
        priority,
      });

      setToastMessage(`Ticket ${res.ticket?.ticketId || 'created'} submitted successfully!`);
      setTimeout(() => setToastMessage(null), 4000);

      // Reset form
      setSubject("");
      setDescription("");

      // Reload tickets and select new one
      await loadTickets(true);
      if (res.ticket) {
        setSelectedTicket(res.ticket);
      }
    } catch (err) {
      console.error("Failed to submit ticket:", err);
      alert("Failed to submit support ticket. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendFollowUpReply = async () => {
    if (!selectedTicket || !replyText.trim()) return;
    try {
      setSendingReply(true);
      await replyStudentSupportTicket(selectedTicket.id || selectedTicket.ticketId, replyText.trim());
      setReplyText("");
      setToastMessage("Your message was sent to GEONIXA Support!");
      setTimeout(() => setToastMessage(null), 4000);
      await loadTickets(true);
    } catch (err) {
      console.error("Failed to send reply:", err);
      alert("Failed to send follow-up reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    if (activeTab === "open") return t.status !== "Resolved" && t.status !== "RESOLVED";
    if (activeTab === "resolved") return t.status === "Resolved" || t.status === "RESOLVED";
    return true;
  });

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F8FAFC] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 custom-scrollbar">
        {/* Top Header aligned to h-20 */}
        <header className="px-4 lg:px-8 h-20 shrink-0 flex justify-between items-center bg-white/90 backdrop-blur-md sticky top-0 z-20 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl lg:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Live Support & Ticket Center
              </h1>
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <button
              onClick={() => loadTickets(true)}
              title="Refresh tickets"
              className="p-2.5 bg-white rounded-xl flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin text-[#FF5500]" : ""} />
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-[#E2E8F0] shadow-xs text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 flex items-center gap-2 bg-[#0F172A] text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        <div className="p-4 lg:p-8 flex flex-col gap-6 w-full max-w-[1500px] mx-auto">
          {/* Tabs */}
          <div className="flex gap-4 sm:gap-8 border-b border-[#E2E8F0] overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab("all")}
              className={`py-2 px-1 border-b-2 text-sm font-bold transition-colors ${
                activeTab === "all" ? "border-[#FF5500] text-[#FF5500]" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              My tickets ({tickets.length})
            </button>
            <button
              onClick={() => setActiveTab("open")}
              className={`py-2 px-1 border-b-2 text-sm font-bold transition-colors ${
                activeTab === "open" ? "border-[#FF5500] text-[#FF5500]" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Open ({tickets.filter((t) => t.status !== "Resolved" && t.status !== "RESOLVED").length})
            </button>
            <button
              onClick={() => setActiveTab("resolved")}
              className={`py-2 px-1 border-b-2 text-sm font-bold transition-colors ${
                activeTab === "resolved" ? "border-[#FF5500] text-[#FF5500]" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              Resolved ({tickets.filter((t) => t.status === "Resolved" || t.status === "RESOLVED").length})
            </button>
          </div>

          <div className="flex flex-col xl:flex-row gap-6">
            {/* Left Content - Dynamic History and Selected Ticket Thread */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
              {/* Ticket History Table */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Ticket history</h2>
                    <p className="text-xs text-[#64748B]">Real-time student inquiries recorded in MongoDB Atlas</p>
                  </div>
                  <span className="text-xs font-bold text-[#FF5500] bg-[#FFF4ED] px-2.5 py-1 rounded-lg">
                    {filteredTickets.length} {filteredTickets.length === 1 ? 'ticket' : 'tickets'}
                  </span>
                </div>

                {loading ? (
                  <div className="py-12 text-center text-xs text-slate-400">Loading your live tickets...</div>
                ) : filteredTickets.length === 0 ? (
                  <div className="py-12 text-center space-y-2 border border-dashed border-[#E2E8F0] rounded-xl">
                    <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-xs font-bold text-slate-600">No tickets found</p>
                    <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                      Fill out the form on the right to submit an inquiry to the admin and support team.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-[300px] overflow-y-auto custom-scrollbar">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#F8FAFC] text-[11px] text-[#64748B] font-bold border-b border-[#E2E8F0] uppercase tracking-wider sticky top-0 z-10">
                        <tr>
                          <th className="py-2.5 px-3 rounded-tl-lg">Ticket ID / Subject</th>
                          <th className="py-2.5 px-3">Course</th>
                          <th className="py-2.5 px-3">Priority</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 rounded-tr-lg">Created</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredTickets.map((t) => {
                          const isSelected = selectedTicket?.id === t.id || selectedTicket?.ticketId === t.ticketId;
                          const isResolved = t.status === "Resolved" || t.status === "RESOLVED";
                          return (
                            <tr
                              key={t.id || t.ticketId}
                              onClick={() => setSelectedTicket(t)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? "bg-[#FFF4ED]" : "hover:bg-slate-50"
                              }`}
                            >
                              <td className="py-3 px-3">
                                <p className="font-bold text-[#0F172A] truncate max-w-[200px]">{t.subject}</p>
                                <span className="text-[10px] font-mono text-[#64748B]">{t.ticketId}</span>
                              </td>
                              <td className="py-3 px-3 text-xs text-[#475569] truncate max-w-[150px]">
                                {t.courseName || "General Platform"}
                              </td>
                              <td className="py-3 px-3">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                  t.priority === "HIGH" ? "bg-red-100 text-red-700" :
                                  t.priority === "LOW" ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
                                }`}>
                                  {t.priority}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                  isResolved 
                                    ? "bg-emerald-100 text-emerald-700" 
                                    : "bg-blue-100 text-blue-700"
                                }`}>
                                  ● {isResolved ? "Resolved" : "Open"}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-xs text-slate-400 whitespace-nowrap">
                                {new Date(t.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Dynamic Conversation Detail Card */}
              {selectedTicket && (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                        {selectedTicket.subject}
                      </h2>
                      <p className="text-xs text-[#64748B] mt-1 font-mono">
                        {selectedTicket.ticketId} · Category: {selectedTicket.category || 'General Support'} · Created: {new Date(selectedTicket.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md ${
                        selectedTicket.priority === "HIGH" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"
                      }`}>
                        {selectedTicket.priority} Priority
                      </span>
                      <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
                        selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                          : "bg-blue-100 text-blue-700 border border-blue-200"
                      }`}>
                        ● {selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED" ? "Resolved by Admin" : "Awaiting Review"}
                      </span>
                    </div>
                  </div>

                  {/* Thread messages list */}
                  <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                    {/* Student Initial Query */}
                    <div className="border border-slate-200 rounded-xl p-4 bg-[#F8FAFC]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#0F172A]">{selectedTicket.studentName || 'You (Student)'}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(selectedTicket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {selectedTicket.description}
                      </p>
                    </div>

                    {/* Any subsequent replies / admin answers */}
                    {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
                      selectedTicket.replies.slice(1).map((r, idx) => {
                        const isAdmin = r.sender === 'admin' || (r.senderName && r.senderName.toLowerCase().includes('admin'));
                        return (
                          <div
                            key={r.id || idx}
                            className={`border rounded-xl p-4 ${
                              isAdmin
                                ? "border-emerald-200 bg-emerald-50/50"
                                : "border-slate-200 bg-[#F8FAFC]"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className={`text-xs font-bold ${isAdmin ? "text-emerald-800" : "text-[#0F172A]"}`}>
                                {r.senderName || (isAdmin ? "GEONIXA Support / Admin" : "Student")}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                              </span>
                            </div>
                            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                              {r.text}
                            </p>
                          </div>
                        );
                      })
                    ) : selectedTicket.reply ? (
                      <div className="border border-emerald-200 bg-emerald-50/50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-emerald-800">Alexander Mercer (Super Admin)</span>
                          <span className="text-[10px] text-slate-400 font-mono">Official Response</span>
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                          {selectedTicket.reply}
                        </p>
                      </div>
                    ) : null}

                    {/* Status notification if resolved */}
                    {(selectedTicket.status === "Resolved" || selectedTicket.status === "RESOLVED") && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-medium">
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>This support ticket has been resolved. If you have another issue, please open a new ticket.</span>
                      </div>
                    )}
                  </div>

                  {/* Send Follow-up reply if not resolved */}
                  {selectedTicket.status !== "Resolved" && selectedTicket.status !== "RESOLVED" && (
                    <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                      <label className="block text-xs font-bold text-[#0F172A]">
                        Reply to Support / Add Details
                      </label>
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Add additional context, follow-up clarification, or error details..."
                        className="w-full p-3 bg-white border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={handleSendFollowUpReply}
                          disabled={sendingReply || !replyText.trim()}
                          className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{sendingReply ? "Sending..." : "Send follow-up"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Sidebar - Fully Dynamic Create Ticket Form */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0">
              <form onSubmit={handleSubmitTicket} className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-[#0F172A]">Create a new ticket</h3>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                    Direct to Admin
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Assigned Course Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1">
                      Assigned course
                    </label>
                    <select
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                    >
                      {enrolledCourseOptions.map((title) => (
                        <option key={title} value={title}>
                          {title}
                        </option>
                      ))}
                      <option value="General LMS Platform">General LMS Platform</option>
                    </select>
                  </div>

                  {/* Category Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                    >
                      <option value="Video playback">Video playback error</option>
                      <option value="Curriculum & Notes">Curriculum & Notes access</option>
                      <option value="Assignment Submission">Assignment submission failure</option>
                      <option value="Live Class Access">Live class or meeting link</option>
                      <option value="Account & Permissions">Account permissions / Login</option>
                      <option value="Other Technical Issue">Other technical problem</option>
                    </select>
                  </div>

                  {/* Priority Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1">
                      Priority level
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                    >
                      <option value="LOW">Low priority</option>
                      <option value="MEDIUM">Medium priority</option>
                      <option value="HIGH">High priority</option>
                    </select>
                  </div>

                  {/* Subject Input */}
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Video player stops at 06:12"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                    />
                  </div>

                  {/* Describe Problem Textarea */}
                  <div>
                    <label className="block text-xs font-bold text-[#0F172A] mb-1">
                      Describe the problem <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Include the lesson name, error message, steps tried, and browser details..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] rounded-xl text-xs text-[#0F172A] outline-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !subject.trim() || !description.trim()}
                    className="w-full py-3 bg-[#FF5500] hover:bg-[#E64D00] text-white rounded-xl text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? "Submitting to MongoDB..." : "Submit help ticket"}</span>
                  </button>
                </div>
              </form>

              {/* Information Help Guide */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 space-y-2">
                <h4 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#FF5500]" />
                  <span>Real-time Ticket Resolution</span>
                </h4>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  When you submit a ticket, it connects directly to MongoDB Atlas and alerts LMS super administrators. Once resolved, the status badge updates to &ldquo;Resolved&rdquo; and official replies appear here immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

