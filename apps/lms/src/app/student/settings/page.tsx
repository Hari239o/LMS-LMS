"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, Bell, Download } from "lucide-react";

export default function StudentSettings() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-outfit flex">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 lg:ml-[260px] flex flex-col h-screen overflow-y-auto w-full">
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
                Settings
              </h1>
              <p className="text-xs lg:text-sm text-gray-500 mt-1">
                Make GEONIXA work for you. Manage your profile and learning preferences.
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-sm font-bold py-2.5 px-5 rounded-lg transition-colors">
              Save changes
            </button>
            <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors">
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto">
          
          {/* Tabs */}
          <div className="flex gap-8 border-b border-gray-200">
            <button className="py-3 px-1 border-b-2 border-[#FF5A26] text-sm font-bold text-gray-900">
              Profile
            </button>
            <button className="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700">
              Notifications
            </button>
            <button className="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700">
              Preferences
            </button>
            <button className="py-3 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700">
              Security
            </button>
          </div>

          <div className="flex flex-col xl:flex-row gap-8 mt-2">
            
            {/* Left Content */}
            <div className="flex-1 flex flex-col gap-8">
              
              {/* Personal profile */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
                <h2 className="text-xl font-extrabold text-gray-900 mb-2">Personal profile</h2>
                <p className="text-sm text-gray-500 mb-8">Your name appears on your certificates and mentor conversations.</p>
                
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-full overflow-hidden shrink-0 border-2 border-gray-100">
                    <img 
                      src="/avatar_sarah_jenkins.jpg" 
                      alt="Alex Carter" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNFMkU4RjAiLz48L3N2Zz4=';
                      }}
                    />
                  </div>
                  <div className="flex flex-col items-center sm:items-start gap-2">
                    <span className="text-lg font-bold text-gray-900">Alex Carter</span>
                    <div className="flex items-center gap-4">
                      <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                        Change photo
                      </button>
                      <span className="text-xs text-gray-500">JPG or PNG · Max 5 MB</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Full name</label>
                    <input 
                      type="text" 
                      defaultValue="Alex Carter" 
                      className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none"
                    />
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Email address</label>
                    <input 
                      type="email" 
                      defaultValue="alex.carter@example.com" 
                      className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none"
                    />
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Location</label>
                    <input 
                      type="text" 
                      defaultValue="New York, United States" 
                      className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none"
                    />
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Learning goal</label>
                    <input 
                      type="text" 
                      defaultValue="Build production-ready AI applications" 
                      className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-6">
                  <label className="block text-[11px] font-bold text-gray-900 mb-1">About you</label>
                  <textarea 
                    defaultValue="Curious learner exploring machine learning and thoughtful interface design." 
                    className="w-full bg-transparent text-[13px] text-gray-600 focus:outline-none resize-none h-10"
                  />
                </div>

                <p className="text-[11px] text-gray-400">Contact details and biography shown here are sample profile data.</p>
              </div>

              {/* Notifications */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
                <h2 className="text-xl font-extrabold text-gray-900 mb-6">Notifications</h2>
                
                <div className="flex flex-col gap-6">
                  <div className="flex justify-between items-center pb-6 border-b border-gray-100">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-1">Course updates</h3>
                      <p className="text-xs text-gray-500">New lessons, resources and mentor announcements.</p>
                    </div>
                    {/* Custom Toggle Switch (On) */}
                    <div className="w-11 h-6 bg-[#FF5A26] rounded-full relative cursor-pointer">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pb-6 border-b border-gray-100">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-1">Assignment reminders</h3>
                      <p className="text-xs text-gray-500">Email me 24 hours before a submission is due.</p>
                    </div>
                    <div className="w-11 h-6 bg-[#FF5A26] rounded-full relative cursor-pointer">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pb-6 border-b border-gray-100">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-1">Live class reminders</h3>
                      <p className="text-xs text-gray-500">Notify me 15 minutes before a class starts.</p>
                    </div>
                    <div className="w-11 h-6 bg-[#FF5A26] rounded-full relative cursor-pointer">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 mb-1">Product news</h3>
                      <p className="text-xs text-gray-500">Occasional platform news and learning inspiration.</p>
                    </div>
                    {/* Custom Toggle Switch (Off) */}
                    <div className="w-11 h-6 bg-gray-200 rounded-full relative cursor-pointer">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:p-8">
                <h2 className="text-xl font-extrabold text-gray-900 mb-6">Security</h2>
                
                <div className="flex justify-between items-center pb-6 border-b border-gray-100 mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1">Password</h3>
                    <p className="text-[11px] text-gray-500">Last changed 30 days ago · Sample security history</p>
                  </div>
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    Change password
                  </button>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1">Two-factor authentication</h3>
                    <p className="text-xs text-gray-500">Use an authenticator app for extra protection.</p>
                  </div>
                  <div className="w-11 h-6 bg-[#FF5A26] rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></div>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="text-xs text-gray-500 mb-4">Current session · <span className="font-bold text-gray-900">Chrome · New York</span></p>
                  <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    Sign out other sessions
                  </button>
                </div>
              </div>

            </div>

            {/* Right Sidebar */}
            <div className="w-full xl:w-[380px] flex flex-col gap-6 shrink-0">
              
              {/* STUDENT IDENTITY CARD */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                <div className="bg-[#FF5A26] h-14 flex items-center justify-center">
                  <p className="text-[10px] font-bold text-white tracking-[0.2em] uppercase opacity-90">Student Identity Card</p>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FF5A26] p-[2px]">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <img 
                          src="/avatar_sarah_jenkins.jpg" 
                          alt="Alex Carter" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNFMkU4RjAiLz48L3N2Zz4=';
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold text-gray-900 mb-1">Alex Carter</h2>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-[#FF5A26]/10 text-[#FF5A26] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Student</span>
                      </div>
                      <p className="text-[11px] text-gray-500">GEONIXA Premium Scholar</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Student ID</span>
                      <span className="text-[13px] font-bold text-gray-900">GNX-2026-0847</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Cohort</span>
                      <span className="text-[13px] font-bold text-gray-900">Oct 2026 — Cohort B</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Enrolled Courses</span>
                      <span className="text-[13px] font-bold text-gray-900">12 Active</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Primary Track</span>
                      <span className="text-[13px] font-bold text-gray-900">AI & ML Engineering</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-6">
                    <div className="text-center">
                      <p className="text-xl font-extrabold text-gray-900 mb-1">148</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Hours</p>
                    </div>
                    <div className="text-center border-l border-r border-gray-100">
                      <p className="text-xl font-extrabold text-gray-900 mb-1">5</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Certificates</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl font-extrabold text-gray-900 mb-1">23</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Day Streak</p>
                    </div>
                  </div>

                  <p className="text-[9px] text-gray-400 text-center mt-6">Sample data · ID card for illustrative purposes only</p>
                </div>
              </div>

              {/* Learning preferences */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Learning preferences</h3>
                
                <div className="flex flex-col gap-3">
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Language</label>
                    <p className="text-[13px] text-gray-600">English (United States)</p>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Time zone</label>
                    <p className="text-[13px] text-gray-600">Eastern Time (EST)</p>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 mb-2">
                    <label className="block text-[11px] font-bold text-gray-900 mb-1">Weekly learning goal</label>
                    <p className="text-[13px] text-gray-600">5 hours per week</p>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <div>
                      <p className="text-[13px] font-bold text-gray-900">Closed captions</p>
                      <p className="text-[11px] text-gray-500">Show captions by default on video lessons.</p>
                    </div>
                    <div className="w-9 h-5 bg-[#FF5A26] rounded-full relative cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <div>
                      <p className="text-[13px] font-bold text-gray-900">Reduce motion</p>
                      <p className="text-[11px] text-gray-500">Keep animations to a minimum.</p>
                    </div>
                    <div className="w-9 h-5 bg-gray-200 rounded-full relative cursor-pointer">
                      <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Your membership */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Your membership</h3>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900 mb-6">
                  <div className="w-2 h-2 rounded-full bg-gray-900"></div>
                  GEONIXA Premium Scholar
                </div>
                
                <div className="flex flex-col gap-3 mb-6">
                  <p className="text-[13px] text-gray-500">Enrolled courses · <span className="font-bold text-gray-900">12</span></p>
                  <p className="text-[13px] text-gray-500">Learning hours · <span className="font-bold text-gray-900">148</span></p>
                  <p className="text-[13px] text-gray-500">Certificates · <span className="font-bold text-gray-900">5</span></p>
                </div>
                
                <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                  Manage subscription
                </button>
              </div>

              {/* Privacy & data */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Privacy & data</h3>
                
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="text-[13px] font-bold text-gray-900 mb-1">Public certificates</p>
                    <p className="text-[11px] text-gray-500 leading-relaxed pr-4">Allow anyone with your link to verify credentials.</p>
                  </div>
                  <div className="w-9 h-5 bg-[#FF5A26] rounded-full relative cursor-pointer shrink-0 mt-1">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>

                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors mb-6">
                  <Download size={16} /> Download my data
                </button>
                
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  You control your profile visibility and shared learning activity.
                </p>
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
