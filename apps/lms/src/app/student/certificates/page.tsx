"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, Search, Award, Circle, Share2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { fetchWithAuth } from "@/lib/api";

interface EarnedCertificate {
  id: string;
  courseId: string;
  title: string;
  recipientName: string;
  issued: string;
}

export default function StudentCertificates() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [issuerName, setIssuerName] = useState("GEONIXA Learning Academy");
  const [autoIssueEnabled, setAutoIssueEnabled] = useState(true);
  const [certificates, setCertificates] = useState<EarnedCertificate[]>([]);
  const [selectedCert, setSelectedCert] = useState<EarnedCertificate | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadCertificates = React.useCallback(async () => {
    try {
      setLoading(true);
      const [settingsRes, dashRes] = await Promise.allSettled([
        fetch("/api/settings", { cache: "no-store" }),
        fetchWithAuth("/student/dashboard"),
      ]);

      let resolvedAutoIssue = true;
      if (settingsRes.status === "fulfilled" && settingsRes.value.ok) {
        const data = await settingsRes.value.json();
        if (data?.certificateIssuer) setIssuerName(data.certificateIssuer);
        if (typeof data?.autoIssueCertificates === "boolean") {
          resolvedAutoIssue = data.autoIssueCertificates;
          setAutoIssueEnabled(data.autoIssueCertificates);
        }
      }

      if (dashRes.status === "fulfilled" && dashRes.value.ok) {
        const dash = await dashRes.value.json();
        const studentName = dash?.studentName || "Student";
        const enrolled: Array<{ id: string; title: string; progress: number }> = Array.isArray(dash?.enrolledCourses)
          ? dash.enrolledCourses
          : [];

        const completed = resolvedAutoIssue
          ? enrolled
              .filter((c) => (c.progress || 0) >= 100)
              .map((c, idx) => {
                const rawCourseKey = c.id.split("?")[0].slice(-6).toUpperCase();
                return {
                  id: `GEO-${new Date().getFullYear()}-${rawCourseKey}-${String(idx + 1).padStart(2, "0")}`,
                  courseId: c.id,
                  title: c.title,
                  recipientName: studentName,
                  issued: new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }),
                };
              })
          : [];

        setCertificates(completed);
        setSelectedCert(completed[0] || null);
      }
    } catch (err) {
      console.error("Failed to load live certificates:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const filteredCertificates = certificates.filter((c) =>
    !searchQuery.trim() || c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activePreview = selectedCert || filteredCertificates[0] || null;

  const handleCopyVerification = (cert: EarnedCertificate) => {
    const link = `${window.location.origin}/student/certificates?verify=${encodeURIComponent(cert.id)}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopiedId(cert.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0 pb-24 lg:pb-8">
        <header className="px-3 sm:px-6 lg:px-8 py-3.5 lg:py-6 flex justify-between items-center gap-2 bg-[#F9FAFB] sticky top-0 z-10 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              className="lg:hidden p-2 -ml-1.5 text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-lg sm:text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
              Certificates
            </h1>
          </div>
          <button
            onClick={loadCertificates}
            disabled={loading}
            className="px-3 py-2 min-h-[40px] bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search earned certificates..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF5A26] transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <Circle size={8} fill="currentColor" />
              {filteredCertificates.length} Earned
            </div>
            {!autoIssueEnabled && (
              <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg">
                Automated certificate issuance is currently paused by administrator
              </span>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-xs text-gray-500 font-semibold">
              Loading certificates...
            </div>
          ) : filteredCertificates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center space-y-3">
              <Award size={32} className="text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-gray-900">No Completed Course Certificates Yet</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                {autoIssueEnabled
                  ? "Certificates are automatically issued here once you complete 100% of classes in an enrolled course."
                  : "Certificate auto-issuance is currently paused by your administrator."}
              </p>
              <Link
                href="/student/courses"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs font-bold rounded-xl transition-colors"
              >
                Go to My Courses
              </Link>
            </div>
          ) : (
            <div className="flex flex-col xl:flex-row gap-8 items-start">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full min-w-0">
                {filteredCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    onClick={() => setSelectedCert(cert)}
                    className={`bg-white rounded-2xl border shadow-xs p-4 sm:p-6 flex flex-col gap-3 sm:gap-4 cursor-pointer transition-all min-w-0 ${
                      activePreview?.id === cert.id ? "border-[#FF5A26]" : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 sm:p-6 flex flex-col items-center justify-center text-center min-h-[180px] sm:aspect-[4/3]">
                      <Award size={28} className="text-[#FF5A26] mb-2 sm:mb-3 shrink-0" />
                      <p className="text-[10px] font-bold text-gray-900 tracking-widest uppercase mb-2 sm:mb-3 break-words">
                        {issuerName} · CERTIFICATE OF COMPLETION
                      </p>
                      <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-1 break-words max-w-full">{cert.recipientName}</h2>
                      <p className="text-xs text-gray-500 break-words max-w-full">{cert.title}</p>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-900 mb-1 break-words">{cert.title}</h3>
                      <p className="text-[11px] text-gray-500 break-all">Issued {cert.issued} · {cert.id}</p>
                    </div>
                  </div>
                ))}
              </div>

              {activePreview && (
                <div className="w-full xl:w-[360px] bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-6 shrink-0 space-y-4">
                  <h3 className="text-base font-bold text-gray-900">Credential Preview</h3>
                  <h2 className="text-lg font-extrabold text-gray-900 break-words">{activePreview.title}</h2>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Awarded to <strong>{activePreview.recipientName}</strong> by {issuerName} for completing 100% of curriculum modules.
                  </p>
                  <div className="text-xs space-y-2 border-t border-gray-100 pt-3">
                    <div className="break-all">
                      <span className="text-gray-500">Credential ID:</span>{" "}
                      <strong className="text-gray-900">{activePreview.id}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Issued:</span>{" "}
                      <strong className="text-gray-900">{activePreview.issued}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyVerification(activePreview)}
                    className="w-full px-4 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Share2 size={14} />
                    <span>{copiedId === activePreview.id ? "Verification Link Copied!" : "Copy Verification Link"}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
