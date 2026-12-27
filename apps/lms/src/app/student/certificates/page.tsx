"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, ChevronDown, Bell, Search, SlidersHorizontal, Download, Share2, Award, Circle } from "lucide-react";

export default function StudentCertificates() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [issuerName, setIssuerName] = useState("GEONIXA Learning Academy");
  const [autoIssueEnabled, setAutoIssueEnabled] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.certificateIssuer) setIssuerName(data.certificateIssuer);
        if (typeof data.autoIssueCertificates === "boolean") setAutoIssueEnabled(data.autoIssueCertificates);
      })
      .catch(() => {});
  }, []);

  const certificates = [
    {
      title: "Python Programming Foundations",
      issued: "Sep 28, 2026",
      id: "GEO-26-PY-0842"
    },
    {
      title: "User Experience Fundamentals",
      issued: "Aug 16, 2026",
      id: "GEO-26-UX-0641"
    },
    {
      title: "Data Analysis Essentials",
      issued: "Jul 24, 2026",
      id: "GEO-26-DA-0528"
    },
    {
      title: "Web Development Foundations",
      issued: "Jun 12, 2026",
      id: "GEO-26-WD-0397"
    },
    {
      title: "Git & Collaborative Workflows",
      issued: "May 20, 2026",
      id: "GEO-26-GT-0234"
    }
  ];

  return (
    <div className="h-screen h-[100dvh] w-full max-w-full overflow-hidden bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-full overflow-y-auto overflow-x-hidden custom-scrollbar w-full min-w-0">
        {/* Top Header */}
        <header className="px-4 lg:px-8 py-4 lg:py-6 flex justify-between items-center bg-[#F9FAFB] sticky top-0 z-10 border-b lg:border-none border-gray-200">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Certificates
              </h1>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 px-5 rounded-lg transition-colors">
              Download all
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto">
          
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400" />
              </div>
              <input 
                type="text" 
                placeholder="Search earned certificates..." 
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A26]/20 focus:border-[#FF5A26] transition-all"
              />
            </div>
            
            <div className="flex gap-3">
              <button className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                All topics <ChevronDown size={16} className="text-gray-400" />
              </button>
              <button className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Newest first <ChevronDown size={16} className="text-gray-400" />
              </button>
              <button className="flex items-center justify-center w-[46px] h-[46px] bg-white border border-gray-200 rounded-xl text-[#FF5A26] hover:bg-[#FF5A26]/5 transition-colors">
                <SlidersHorizontal size={18} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <Circle size={8} fill="currentColor" />
              5 Earned
            </div>
            <span className="text-xs text-gray-500">Sample certificate titles and issue details · Your earned count is unchanged.</span>
          </div>

          <div className="flex flex-col xl:flex-row gap-8 items-start">
            
            {/* Left Content (Grid) */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {certificates.map((cert, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4">
                  {/* Certificate Preview Image */}
                  <div className="bg-gray-50 rounded-xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center aspect-[4/3]">
                    <Award size={32} className="text-[#FF5A26] mb-4" />
                    <p className="text-[10px] font-bold text-gray-900 tracking-widest uppercase mb-4">{issuerName} · CERTIFICATE OF COMPLETION</p>
                    {!autoIssueEnabled && (
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded mb-2">
                        Auto-issue paused by admin
                      </span>
                    )}
                    <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Alex Carter</h2>
                    <p className="text-xs text-gray-500">{cert.title}</p>
                    <div className="w-12 h-[2px] bg-[#FF5A26]/20 mt-6"></div>
                  </div>

                  <div className="mt-2">
                    <h3 className="text-sm font-bold text-gray-900 mb-2">{cert.title}</h3>
                    <p className="text-[11px] text-gray-500 mb-5">Issued {cert.issued} · {cert.id}</p>
                    
                    <div className="flex gap-3">
                      <button className="flex-1 flex items-center justify-center gap-2 bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 rounded-lg transition-colors">
                        <Download size={16} /> Download
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-bold py-2.5 rounded-lg transition-colors">
                        <Share2 size={16} /> Share
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Sidebar */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0 sticky top-24">
              
              {/* Credential preview */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Credential preview</h3>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900 mb-5">
                  <Circle size={8} fill="currentColor" />
                  Verified credential
                </div>
                
                <h2 className="text-xl font-extrabold text-gray-900 mb-4">Python Programming Foundations</h2>
                <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                  Awarded to Alex Carter for completing all learning modules and the final assessment.
                </p>

                <div className="flex flex-col gap-4 mb-8">
                  <div className="text-sm">
                    <span className="text-gray-500">Credential ID</span> <span className="text-gray-300 mx-2">·</span> <span className="text-gray-900">{certificates[0].id}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Issued</span> <span className="text-gray-300 mx-2">·</span> <span className="font-bold text-gray-900">September 28, 2026</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Format</span> <span className="text-gray-300 mx-2">·</span> <span className="font-bold text-gray-900">PDF · Print-ready</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Visibility</span> <span className="text-gray-300 mx-2">·</span> <span className="font-bold text-gray-900">Public verification link</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors whitespace-nowrap">
                    Copy verification link
                  </button>
                  <button className="flex-1 px-4 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2">
                    <Share2 size={16} /> Share to LinkedIn
                  </button>
                </div>
              </div>

              {/* Build your professional story */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-3">Build your professional story</h3>
                <p className="text-sm text-gray-600 mb-5 leading-relaxed">
                  Add your certificates to a portfolio or résumé. Each certificate includes a unique verification link, your name and the skills you practiced.
                </p>
                <button className="px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                  Manage sharing preferences
                </button>
              </div>

            </div>
          </div>

          <div className="mt-8 mb-4">
            <p className="text-[11px] text-gray-400">
              Illustrative workspace · New records and analytics are sample data; existing summary totals are retained.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
