"use client";
import React, { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu, Bell, Paperclip, Send, Download, FileCode } from "lucide-react";

export default function StudentMessages() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const conversations = [
    {
      name: "Dr. Sarah Jenkins",
      message: "Try constraining the generic to your shape.",
      time: "10:42 AM",
      unread: 2,
      active: true
    },
    {
      name: "Prof. Angela Voight",
      message: "Your evaluation approach looks good.",
      time: "Yesterday"
    },
    {
      name: "UI Design Study Group",
      message: "Let's compare our typography audits.",
      time: "Yesterday",
      unread: 3
    },
    {
      name: "GEONIXA Learner Support",
      message: "Your certificate is ready to download.",
      time: "Mon"
    },
    {
      name: "Course announcements",
      message: "New lab notebook has been added.",
      time: "Mon"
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
              className="lg:hidden p-2.5 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">
                Messages
              </h1>
            </div>
          </div>
          <div className="flex gap-3 sm:gap-4 items-center">
            <button className="bg-[#FF5A26] hover:bg-[#E5481B] text-white text-xs sm:text-sm font-bold py-2.5 px-3.5 sm:px-5 rounded-lg transition-colors min-h-[44px]">
              New message
            </button>
            <button 
              className="w-11 h-11 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600 hover:text-gray-900 transition-colors"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 pt-4 lg:pt-0 flex flex-col gap-6 w-full max-w-[1400px] mx-auto h-full min-h-0 flex-1">
          
          <div className="flex flex-col xl:flex-row gap-6 h-full">
            
            {/* Left Inbox Sidebar */}
            <div className="w-full xl:w-[350px] bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col shrink-0 overflow-hidden h-[800px] xl:h-auto">
              
              <div className="p-6 pb-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-1">Inbox</h2>
                <p className="text-xs text-gray-500 mb-5">Sample conversations</p>
                
                <div className="bg-gray-50 rounded-xl border border-gray-100 p-3">
                  <p className="text-[11px] font-bold text-gray-900 mb-2">Search messages</p>
                  <input 
                    type="text" 
                    placeholder="Search a person or course..." 
                    className="w-full bg-transparent text-sm focus:outline-none placeholder-gray-400"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {conversations.map((conv, index) => (
                  <div 
                    key={index} 
                    className={`p-6 border-b border-gray-50 cursor-pointer transition-colors ${conv.active ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-[13px] font-bold text-gray-900">{conv.name}</h3>
                      <div className="flex items-center gap-2">
                        {conv.unread && (
                          <div className="w-4 h-4 bg-gray-900 rounded-full flex items-center justify-center">
                            <span className="text-[10px] font-bold text-white">{conv.unread}</span>
                          </div>
                        )}
                        <span className="text-[11px] text-gray-400">{conv.time}</span>
                      </div>
                    </div>
                    <p className={`text-[13px] line-clamp-1 ${conv.unread ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                      {conv.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Chat Area */}
            <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col min-w-0 h-[800px] xl:h-auto">
              
              {/* Chat Header */}
              <div className="p-4 lg:p-6 border-b border-gray-100 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden shrink-0">
                    <img 
                      src="/avatar_sarah_jenkins.jpg" 
                      alt="Dr. Sarah Jenkins" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiNFMkU4RjAiLz48L3N2Zz4=';
                      }}
                    />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-bold text-gray-900 mb-1">Dr. Sarah Jenkins</h2>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-gray-900"></div>
                      Available · Lead Mentor
                    </div>
                  </div>
                </div>
                <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                  View profile
                </button>
              </div>

              {/* Chat History */}
              <div className="flex-1 overflow-y-auto p-4 lg:p-8 flex flex-col gap-6">
                
                <div className="flex justify-center my-2">
                  <span className="text-[11px] text-gray-400">Sample thread · Today, October 14</span>
                </div>

                {/* Right Bubble (Student) */}
                <div className="flex justify-end">
                  <div className="bg-gray-50 rounded-2xl rounded-tr-none p-5 max-w-[80%] xl:max-w-[70%] border border-gray-100">
                    <p className="text-[13px] text-gray-900 leading-relaxed mb-4">
                      Hi Dr. Jenkins! I&apos;m working on the TypeScript utility exercise. How do I make the generic accept only objects with an ID?
                    </p>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400">10:34 AM · Read</span>
                    </div>
                  </div>
                </div>

                {/* Left Bubble (Mentor) */}
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-none p-5 max-w-[80%] xl:max-w-[70%] border border-gray-100 shadow-sm">
                    <p className="text-[13px] text-gray-900 leading-relaxed mb-4">
                      Great question, Alex. Add a constraint like T extends {'{'} id: string {'}'}. Then your function can safely access the ID while preserving the rest of the object&apos;s type.
                    </p>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400">10:38 AM</span>
                    </div>
                  </div>
                </div>

                {/* Right Bubble (Student) */}
                <div className="flex justify-end">
                  <div className="bg-gray-50 rounded-2xl rounded-tr-none p-5 max-w-[80%] xl:max-w-[70%] border border-gray-100">
                    <p className="text-[13px] text-gray-900 leading-relaxed mb-4">
                      That helps! Should the utility return T rather than the constrained shape?
                    </p>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400">10:40 AM · Read</span>
                    </div>
                  </div>
                </div>

                {/* Left Bubble (Mentor) */}
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-none p-5 max-w-[80%] xl:max-w-[70%] border border-gray-100 shadow-sm">
                    <p className="text-[13px] text-gray-900 leading-relaxed mb-4">
                      Exactly. Returning T keeps the specific properties of your input. Try it with two different object shapes and include those tests in your submission.
                    </p>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400">10:42 AM</span>
                    </div>
                  </div>
                </div>

                {/* Left Bubble (Attachment) */}
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl rounded-tl-none p-4 max-w-[80%] xl:max-w-[70%] border border-gray-100 shadow-sm flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors w-[400px]">
                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                      <FileCode size={20} className="text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-gray-900 truncate">generic-constraints-example.ts</p>
                      <p className="text-[11px] text-gray-500">TypeScript · 2.4 KB · Sample attachment</p>
                    </div>
                    <Download size={18} className="text-gray-400 shrink-0" />
                  </div>
                </div>

              </div>

              {/* Chat Input */}
              <div className="p-4 lg:p-6 border-t border-gray-100 shrink-0 bg-white rounded-b-2xl">
                <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-bold text-gray-900">Reply to Dr. Sarah Jenkins</span>
                    <input 
                      type="text"
                      className="w-full text-sm focus:outline-none placeholder-gray-400"
                      value="Thanks! I'll add the tests and share my updated solution."
                      readOnly
                    />
                  </div>
                  
                  <div className="flex flex-wrap justify-between items-center gap-3 border-t border-gray-100 pt-4 mt-2">
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors min-h-[44px]">
                      <Paperclip size={16} /> Attach file
                    </button>
                    
                    <div className="flex items-center gap-4">
                      <span className="text-[11px] text-gray-400 hidden sm:inline-block">Enter to send · Shift + Enter for a new line</span>
                      <button className="px-5 py-2.5 bg-[#FF5A26] hover:bg-[#E5481B] text-white rounded-lg text-sm font-bold transition-colors flex items-center gap-2 min-h-[44px]">
                        <Send size={16} /> Send message
                      </button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-2 mb-4">
            <p className="text-[11px] text-gray-400">
              Illustrative workspace · New records and analytics are sample data; existing summary totals are retained.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
