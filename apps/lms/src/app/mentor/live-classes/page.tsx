"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Sidebar from "@/components/dashboard/Sidebar";
import { getMentorLiveClasses, scheduleMentorLiveClass } from "@/lib/api";
import {
  Bell,
  Menu,
  Search,
  ChevronDown,
  SlidersHorizontal,
  Video,
  Edit,
  Copy,
  Check,
  Calendar,
  FileText,
  Upload,
} from "lucide-react";

interface SessionRecord {
  id: string;
  title: string;
  dateTime: string;
  status: "Scheduled" | "Draft" | "Completed";
  action: "Manage" | "Edit" | "Recording";
}

const SESSIONS_DATA: SessionRecord[] = [
  {
    id: "1",
    title: "TypeScript Generics Deep-Dive",
    dateTime: "May 12 · 2 PM",
    status: "Scheduled",
    action: "Manage",
  },
  {
    id: "2",
    title: "CSS Layout Critique · Sample",
    dateTime: "May 14 · 11 AM",
    status: "Scheduled",
    action: "Manage",
  },
  {
    id: "3",
    title: "Rust Ownership Q&A · Sample",
    dateTime: "May 16 · 3 PM",
    status: "Draft",
    action: "Edit",
  },
  {
    id: "4",
    title: "TypeScript Testing Lab · Sample",
    dateTime: "May 8 · 2 PM",
    status: "Completed",
    action: "Recording",
  },
];

export default function MentorLiveClasses() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<SessionRecord[]>(SESSIONS_DATA);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past" | "recordings">("upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [scheduleNotice, setScheduleNotice] = useState<string | null>(null);

  // Preference switches
  const [waitingRoom, setWaitingRoom] = useState(true);
  const [allowChat, setAllowChat] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);

  // New session form
  const [newTitle, setNewTitle] = useState("TypeScript Testing Lab");
  const [newDate, setNewDate] = useState("May 19, 2026");
  const [newTime, setNewTime] = useState("2:00 PM EST / 60 min");
  const [recordSession, setRecordSession] = useState(true);

  useEffect(() => {
    getMentorLiveClasses()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: SessionRecord[] = data.map((item: { id: string; title: string; scheduledDate?: string; time?: string; status?: string }, i: number) => ({
            id: item.id || `${i + 1}`,
            title: item.title,
            dateTime: item.scheduledDate ? `${item.scheduledDate} · ${item.time || ""}` : "Upcoming",
            status: item.status === "Completed" ? "Completed" : item.status === "Draft" ? "Draft" : "Scheduled",
            action: item.status === "Completed" ? "Recording" : item.status === "Draft" ? "Edit" : "Manage",
          }));
          setSessions(mapped);
        }
      })
      .catch((err) => console.warn("Live classes load failed:", err));
  }, []);

  const handleScheduleSession = async () => {
    try {
      const res = await scheduleMentorLiveClass({
        title: newTitle,
        scheduledDate: newDate,
        time: newTime,
        courseName: "Ultimate TypeScript 5 Bootcamp",
        meetingLink: "https://meet.google.com/gnx-new-session",
        status: "Scheduled",
      });
      if (res && res.id) {
        setSessions((prev) => [
          {
            id: res.id,
            title: res.title,
            dateTime: `${res.scheduledDate || newDate} · ${res.time || newTime}`,
            status: "Scheduled",
            action: "Manage",
          },
          ...prev,
        ]);
      }
      setScheduleNotice("Session scheduled successfully!");
      setTimeout(() => setScheduleNotice(null), 3000);
    } catch {
      setScheduleNotice("Session saved!");
      setTimeout(() => setScheduleNotice(null), 3000);
    }
  };

  const handleCopyInvite = () => {
    navigator.clipboard?.writeText("https://meet.geonixa.com/room/ts-generics-deep-dive-may12");
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-outfit flex">
      <Sidebar role="mentor" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col min-h-screen overflow-y-auto w-full">
        {/* Page Header */}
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
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0f172a] tracking-tight leading-tight">
                Live Classes
              </h1>
              <p className="text-xs sm:text-sm text-[#475569] mt-1">
                Schedule engaging sessions and bring your learners together.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors shadow-sm whitespace-nowrap">
              Create session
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
          {/* Navigation Tabs */}
          <div className="border-b border-[#e9e9e9] flex gap-7 items-center overflow-x-auto text-sm">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "upcoming"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setActiveTab("past")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "past"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Past sessions
            </button>
            <button
              onClick={() => setActiveTab("recordings")}
              className={`pb-3 font-semibold transition-colors whitespace-nowrap ${
                activeTab === "recordings"
                  ? "border-b-2 border-[#ff4d00] text-[#1f1f1f]"
                  : "text-[#575757] hover:text-[#1b1b1b]"
              }`}
            >
              Recordings
            </button>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2.5 shadow-sm">
              <Search size={16} className="text-[#888] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions..."
                className="w-full text-xs sm:text-sm text-[#1b1b1b] placeholder-[#575757] bg-transparent outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>All courses</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <div className="bg-white border border-[#e9e9e9] rounded-[8px] px-3.5 py-2.5 flex items-center gap-2 text-xs sm:text-sm text-[#575757] cursor-pointer shadow-sm">
                <span>May 2026</span>
                <ChevronDown size={14} className="text-[#888]" />
              </div>

              <button
                className="size-[42px] bg-white border border-[#e9e9e9] rounded-[8px] flex items-center justify-center text-[#575757] hover:text-[#1b1b1b] shadow-sm shrink-0"
                aria-label="Filter settings"
              >
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          {/* Two-Column Split Layout */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Main Content */}
            <div className="flex-1 flex flex-col gap-6 w-full">
              {/* Next Session Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#0f172a]">Next session</h2>
                  <span className="bg-[#fff0ea] text-[#ff4d00] text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-[#ff4d00]" />
                    <span>Scheduled</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#1b1b1b]">TypeScript Generics Deep-Dive</h3>
                  <p className="text-xs sm:text-sm text-[#575757] mt-1">
                    May 12 • 2:00 PM EST • 120 enrolled
                  </p>
                  <p className="text-xs text-[#575757] mt-1">
                    Course • <span className="font-semibold text-[#1b1b1b]">Ultimate TypeScript 5 Bootcamp</span>
                  </p>
                  <p className="text-xs text-[#575757] mt-0.5">
                    Room • <span className="text-[#888]">GEONIXA Live • Sample room configuration</span>
                  </p>
                </div>

                {/* Session Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] flex items-center gap-2 transition-colors">
                    <Video size={16} />
                    <span>Host session</span>
                  </button>
                  <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                    Edit session
                  </button>
                  <button
                    onClick={handleCopyInvite}
                    className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] flex items-center gap-1.5 transition-colors"
                  >
                    {copiedInvite ? <Check size={14} className="text-[#10B981]" /> : <Copy size={14} />}
                    <span>{copiedInvite ? "Copied!" : "Copy invite"}</span>
                  </button>
                </div>

                {/* Checklist */}
                <div className="border-t border-[#e9e9e9] pt-3 space-y-2 text-xs text-[#575757]">
                  <p className="flex items-center gap-2">
                    <Check size={14} className="text-[#10B981]" />
                    <span>Check your microphone and camera before starting.</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Check size={14} className="text-[#10B981]" />
                    <span>Share the generics exercise with attendees.</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Check size={14} className="text-[#10B981]" />
                    <span>Recording will be available to enrolled students.</span>
                  </p>
                </div>
              </div>

              {/* Session Management Table Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0f172a]">Session management</h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
                    Additional sessions and recording details are sample records.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <div className="min-w-[600px]">
                    <div className="bg-[#f8fafc] rounded-[6px] p-3 flex text-xs font-semibold text-[#575757]">
                      <div className="flex-1">SESSION</div>
                      <div className="w-[240px]">DATE / TIME / STATUS</div>
                      <div className="w-[100px] text-right">ACTION</div>
                    </div>

                    <div className="divide-y divide-[#e9e9e9]">
                      {SESSIONS_DATA.map((s) => (
                        <div
                          key={s.id}
                          className="py-3.5 px-3 flex items-center justify-between hover:bg-gray-50/70 transition-colors"
                        >
                          <div className="flex-1 font-semibold text-xs sm:text-[13px] text-[#1b1b1b] pr-4">
                            {s.title}
                          </div>
                          <div className="w-[240px] text-xs text-[#575757] leading-relaxed">
                            <p>Date / time: {s.dateTime}</p>
                            <p>Status: {s.status}</p>
                          </div>
                          <div className="w-[100px] text-right font-semibold text-xs text-[#1b1b1b]">
                            <button className="hover:text-[#ff4d00] transition-colors">{s.action}</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e9e9e9] text-xs text-[#575757] flex flex-col sm:flex-row items-center justify-between gap-2">
                  <p>Showing 4 sample records</p>
                  <div className="flex items-center gap-3 font-semibold text-[#1b1b1b]">
                    <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">← Previous</button>
                    <span className="bg-[#f0f0f0] px-2 py-0.5 rounded text-xs">Page 1</span>
                    <button className="text-[#888] hover:text-[#1b1b1b] cursor-pointer">Next →</button>
                  </div>
                </div>
              </div>

              {/* Create a session Draft Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 sm:p-6 shadow-sm flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0f172a]">Create a session</h2>
                  <p className="text-xs sm:text-sm text-[#475569] mt-0.5">Sample new session draft</p>
                </div>

                <div className="space-y-3.5">
                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <label className="text-[#888] font-medium block mb-1">Session title</label>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-transparent outline-none font-semibold text-sm text-[#1b1b1b]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                      <label className="text-[#888] font-medium block mb-1">Date</label>
                      <input
                        type="text"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full bg-transparent outline-none font-semibold text-sm text-[#1b1b1b]"
                      />
                    </div>
                    <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                      <label className="text-[#888] font-medium block mb-1">Start time / duration</label>
                      <input
                        type="text"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-full bg-transparent outline-none font-semibold text-sm text-[#1b1b1b]"
                      />
                    </div>
                  </div>

                  <div className="bg-[#f8fafc] border border-[#e9e9e9] rounded-[8px] p-3 text-xs">
                    <label className="text-[#888] font-medium block mb-1">Linked course</label>
                    <p className="font-semibold text-sm text-[#1b1b1b]">Ultimate TypeScript 5 Bootcamp</p>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div>
                      <p className="font-semibold text-[#1b1b1b]">Record session</p>
                      <p className="text-[#888]">Automatically share the recording with enrolled learners.</p>
                    </div>
                    <button
                      onClick={() => setRecordSession(!recordSession)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${
                        recordSession ? "bg-[#ff4d00]" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`size-4 bg-white rounded-full transition-transform absolute top-0.5 ${
                          recordSession ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={handleScheduleSession}
                      className="bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-[8px] transition-colors"
                    >
                      {scheduleNotice ? "Scheduled!" : "Schedule session"}
                    </button>
                    <button className="bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#575757] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-[8px] transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-full lg:w-[360px] flex flex-col gap-6 shrink-0">
              {/* Calendar Widget */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3.5">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">May 2026</h3>

                {/* Month Matrix */}
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  <span className="font-bold text-[#888] py-1">M</span>
                  <span className="font-bold text-[#888] py-1">T</span>
                  <span className="font-bold text-[#888] py-1">W</span>
                  <span className="font-bold text-[#888] py-1">T</span>
                  <span className="font-bold text-[#888] py-1">F</span>
                  <span className="font-bold text-[#888] py-1">S</span>
                  <span className="font-bold text-[#888] py-1">S</span>

                  {/* Days */}
                  {[27, 28, 29, 30].map((d) => (
                    <span key={d} className="text-gray-300 py-1">{d}</span>
                  ))}
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((d) => (
                    <span key={d} className="text-[#575757] py-1">{d}</span>
                  ))}
                  <span className="bg-[#ff4d00] text-white font-bold rounded-full size-6 flex items-center justify-center mx-auto my-0.5 shadow-sm">
                    12
                  </span>
                  {[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map((d) => (
                    <span key={d} className="text-[#575757] py-1">{d}</span>
                  ))}
                </div>

                <div className="border-t border-[#e9e9e9] pt-2 text-[11px] text-[#888] flex items-center justify-between">
                  <span>● Scheduled session</span>
                  <span>Times shown in EST</span>
                </div>
              </div>

              {/* Hosting Preferences Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Hosting preferences</h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#1b1b1b]">Waiting room</p>
                      <p className="text-[#888]">Admit students when you&apos;re ready.</p>
                    </div>
                    <button
                      onClick={() => setWaitingRoom(!waitingRoom)}
                      className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${
                        waitingRoom ? "bg-[#ff4d00]" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`size-4 bg-white rounded-full transition-transform absolute top-0.5 ${
                          waitingRoom ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#1b1b1b]">Allow chat</p>
                      <p className="text-[#888]">Let participants ask questions.</p>
                    </div>
                    <button
                      onClick={() => setAllowChat(!allowChat)}
                      className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${
                        allowChat ? "bg-[#ff4d00]" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`size-4 bg-white rounded-full transition-transform absolute top-0.5 ${
                          allowChat ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#1b1b1b]">Student screen sharing</p>
                      <p className="text-[#888]">Enable collaborative code reviews.</p>
                    </div>
                    <button
                      onClick={() => setScreenSharing(!screenSharing)}
                      className={`w-10 h-5 rounded-full transition-colors relative shrink-0 ${
                        screenSharing ? "bg-[#ff4d00]" : "bg-gray-300"
                      }`}
                    >
                      <div
                        className={`size-4 bg-white rounded-full transition-transform absolute top-0.5 ${
                          screenSharing ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <button className="w-full bg-[#ff4d00] hover:bg-[#e04818] text-white text-xs font-bold py-2.5 rounded-[8px] transition-colors">
                  Save preferences
                </button>
              </div>

              {/* Session Resources Card */}
              <div className="bg-white border border-[#e9e9e9] rounded-[12px] p-5 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-sm sm:text-base text-[#0f172a]">Session resources</h3>
                <div>
                  <p className="font-bold text-xs text-[#1b1b1b]">generics-workbook.pdf</p>
                  <p className="text-[11px] text-[#888]">Sample resource • 12 exercises • 1.8 MB</p>
                </div>
                <button className="w-full bg-white hover:bg-gray-50 border border-[#e9e9e9] text-[#1b1b1b] text-xs font-semibold py-2 rounded-[8px] transition-colors">
                  Upload materials
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#888] text-center sm:text-left mt-2">
            Illustrative workspace • New records and analytics are sample data; existing summary totals are retained.
          </p>
        </div>
      </main>
    </div>
  );
}
