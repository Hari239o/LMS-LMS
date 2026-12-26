"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import { getAdminDriveLibrary } from "@/lib/api";
import { Search, RefreshCw, Play } from "lucide-react";
import { AuthorizeDriveFolderModal } from "@/components/admin/AdminModals";

export default function AdminDriveLibraryPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authorizeModalOpen, setAuthorizeModalOpen] = useState(false);

  // Selected videos for import
  const [selectedVideos, setSelectedVideos] = useState<string[]>(["drv-1", "drv-2"]);
  const [searchQuery, setSearchQuery] = useState("");

  const loadDriveData = useCallback(async () => {
    try {
      setLoading(true);
      await getAdminDriveLibrary();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    getAdminDriveLibrary()
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const toggleSelect = (id: string) => {
    if (selectedVideos.includes(id)) {
      setSelectedVideos(selectedVideos.filter(v => v !== id));
    } else {
      setSelectedVideos([...selectedVideos, id]);
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full max-w-full bg-[#F8FAFC] font-['Outfit',sans-serif] overflow-hidden">
      <AdminSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative bg-[#F8FAFC]">
        <AdminHeader
          title="Google Drive video library"
          subtitle="Authorize a limited folder scope, select source videos and import to monthly course folders."
          onOpenMobile={() => setMobileOpen(true)}
        />
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto min-w-0">
          {/* Breadcrumb */}
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <Link href="/admin" className="hover:underline">ADMIN WORKSPACE</Link>
            <span>/</span>
            <span className="font-bold text-[#0F172A]">Drive Library</span>
          </div>

          {/* Top 2 Cards: Disconnected State & Connected State */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Disconnected State */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Disconnected / authorization state</h3>
                  <span className="px-2 py-0.5 bg-slate-100 text-[#475569] font-bold text-[10px] rounded">
                    Not connected
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mb-4">
                  Authorize a Google Drive account and choose a dedicated course-upload folder before browsing source videos.
                </p>
              </div>

              <button
                onClick={() => setAuthorizeModalOpen(true)}
                className="w-full py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                Authorize Google Drive · Illustrative
              </button>
            </div>

            {/* Connected Library Preview */}
            <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Connected library preview</h3>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded">
                    Authorized scope preview
                  </span>
                </div>
                <p className="text-xs font-bold text-[#0F172A] mt-1">drive-admin@geonixa.com</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  /GEONIXA/course-uploads/TypeScript Folder-scoped access only · Active Google Drive integration
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={() => setAuthorizeModalOpen(true)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl transition-colors"
                >
                  Change folder scope
                </button>
                <button
                  onClick={() => alert("Drive disconnected")}
                  className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl transition-colors"
                >
                  Disconnect
                </button>
              </div>
            </div>
          </div>

          {/* Main 2-Col Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Browse & Sync Progress */}
            <div className="lg:col-span-2 space-y-6">
              {/* Browse Authorized Video Folder */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">Browse authorized video folder</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">Google Drive / GEONIXA / course-uploads / TypeScript</p>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                  <input
                    type="text"
                    placeholder="Search title or file name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#FF5500] focus:bg-white rounded-xl text-xs text-[#0F172A] outline-none"
                  />
                </div>

                <div className="overflow-x-auto w-full text-xs">
                  <table className="w-full text-left min-w-[550px]">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[#64748B] font-bold text-[11px] uppercase">
                        <th className="pb-3">Select / Video</th>
                        <th className="pb-3">Duration / Size</th>
                        <th className="pb-3">Source Updated</th>
                        <th className="pb-3 text-right">Import State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F8FAFC]">
                      {[
                        { id: "drv-1", name: "Advanced patterns.mp4", duration: "18:24 · 128 MB", updated: "14 Oct, 09:05", state: "Selected" },
                        { id: "drv-2", name: "API design intro.mp4", duration: "12:40 · 98 MB", updated: "13 Oct, 16:35", state: "Selected" },
                        { id: "drv-3", name: "Generics lab.mp4", duration: "24:10 · 210 MB", updated: "12 Oct, 11:30", state: "Ready" },
                        { id: "drv-4", name: "Rust overview.mov", duration: "16:20 · 180 MB", updated: "11 Oct, 14:12", state: "Permission error" }
                      ].map((v) => (
                        <tr key={v.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-3.5 font-bold text-[#0F172A] flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={selectedVideos.includes(v.id)}
                              onChange={() => toggleSelect(v.id)}
                              className="w-4 h-4 rounded text-[#FF5500] focus:ring-[#FF5500]"
                            />
                            <span>{v.name}</span>
                          </td>
                          <td className="py-3.5 text-[#475569]">{v.duration}</td>
                          <td className="py-3.5 text-[#64748B]">{v.updated}</td>
                          <td className="py-3.5 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              v.state === "Selected" ? "bg-[#FFF4ED] text-[#FF5500]" :
                              v.state === "Ready" ? "bg-slate-100 text-slate-700" :
                              "bg-red-100 text-red-700"
                            }`}>
                              {v.state}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    onClick={loadDriveData}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                    <span>{loading ? "Refreshing..." : "Refresh library"}</span>
                  </button>
                  <button
                    onClick={() => alert(`Importing ${selectedVideos.length} selected videos to course folder...`)}
                    className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Import {selectedVideos.length} selected videos
                  </button>
                </div>
              </div>

              {/* Synchronization & Import Progress */}
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Synchronization & import progress</h3>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <div className="flex justify-between font-bold text-[#0F172A] mb-1">
                      <span>advanced-patterns.mp4</span>
                      <span className="text-[#FF5500]">64%</span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mb-2">Importing to TypeScript / 2026 / October</p>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-[#FF5500] h-full rounded-full" style={{ width: "64%" }} />
                    </div>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[#0F172A]">api-design-intro.mp4</p>
                      <p className="text-[11px] text-[#64748B]">Waiting for source metadata</p>
                    </div>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-bold text-[10px] rounded">
                      Queued
                    </span>
                  </div>

                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800">
                    <p className="font-bold mb-0.5">Authorization expired · Illustrative error</p>
                    <p className="text-[11px] leading-relaxed">
                      A source file could not be read. Reconnect the authorized account or check its folder permissions. Existing published course files remain unaffected.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setAuthorizeModalOpen(true)}
                    className="px-4 py-2 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Reconnect
                  </button>
                  <button
                    onClick={() => alert("Retrying failed import...")}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-bold rounded-xl"
                  >
                    Retry failed import
                  </button>
                  <button
                    onClick={() => alert("Import cancelled")}
                    className="px-4 py-2 text-slate-500 hover:text-slate-800 text-xs font-medium"
                  >
                    Cancel import
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Import Destination & Preview */}
            <div className="space-y-6">
              <div className="p-6 bg-white border border-[#E2E8F0] rounded-2xl shadow-sm space-y-4">
                <h3 className="text-sm font-extrabold text-[#0F172A]">Import destination & preview</h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Course</label>
                    <select className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                      <option>Ultimate TypeScript 5 Bootcamp</option>
                      <option>Machine Learning Foundation</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Year</label>
                      <select className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                        <option>2026</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#64748B] font-bold mb-1">Month</label>
                      <select className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                        <option>October</option>
                      </select>
                    </div>
                  </div>

                  {/* Video preview frame */}
                  <div className="h-32 bg-slate-900 rounded-xl flex flex-col items-center justify-center text-white relative overflow-hidden group cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-[#FF5500] group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <p className="text-xs font-bold mt-2">Advanced patterns · 18:24</p>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Lesson title</label>
                    <input
                      type="text"
                      defaultValue="Advanced TypeScript patterns"
                      className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold text-[#0F172A]"
                    />
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Captions</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">English · captions-en.vtt</p>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                    <p className="text-[11px] text-[#64748B]">Transcript metadata</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">English transcript · 2,140 words</p>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-bold mb-1">Imported visibility</label>
                    <select className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-semibold">
                      <option>Draft · Assigned mentor review</option>
                      <option>Published immediately</option>
                    </select>
                  </div>

                  <button
                    onClick={() => alert("Import details preview modal opened")}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-[#475569] font-bold rounded-xl transition-colors"
                  >
                    Preview import details
                  </button>
                </div>
              </div>

              {/* Callouts */}
              <div className="p-5 bg-[#FFF4ED] border border-[#FFE2D5] rounded-2xl text-xs text-[#9A3412] space-y-1">
                <p className="font-bold text-[#C2410C]">Access-permission warning</p>
                <p className="text-[11px] leading-relaxed">
                  Choose course media folders only. Never authorize personal, bank or identity-document folders. Importing does not publish a video or change learner course access.
                </p>
              </div>

              <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-xs space-y-1">
                <p className="font-bold text-[#0F172A]">Admin ownership</p>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Admin authorizes Drive and imports videos. Mentors select from the authorized library for their assigned courses. Students see only published permitted lessons.
                </p>
              </div>
            </div>
          </div>
        </main>
        </div>
      </div>

      <AuthorizeDriveFolderModal
        isOpen={authorizeModalOpen}
        onClose={() => setAuthorizeModalOpen(false)}
        onSuccess={() => { alert("Drive folder scope authorized!"); loadDriveData(); }}
      />
    </div>
  );
}
