"use client";
import React, { useState } from "react";
import { Search, ChevronDown, Filter, Video, Play, Download, Settings2 } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Menu } from "lucide-react";

export default function StudentLiveClasses() {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#fafafa] font-outfit overflow-hidden">
      <Sidebar role="student" isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className="flex-1 overflow-y-auto min-w-0 lg:ml-[260px]">
        <div className="max-w-[1200px] mx-auto p-8 lg:p-10 flex flex-col gap-8 h-full">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 shrink-0">
            <div className="flex items-start gap-4">
              <button
                className="lg:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg mt-1"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <div>
              <h1 className="text-[32px] font-bold text-[#0f172a] leading-[1.35] mb-1">Live Classes</h1>
              <p className="text-[14px] text-[#475569] leading-[1.45]">
                Learn together. Your upcoming sessions, resources and recordings.
              </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-[#ff4d00] hover:bg-[#e64600] text-[#1f1f1f] px-6 py-2.5 rounded-lg text-[14px] font-semibold transition-colors shadow-sm leading-[1.45]">
                Add to calendar
              </button>
              <button className="bg-white border border-[#e9e9e9] text-[#575757] hover:text-[#0f172a] p-2.5 rounded-lg transition-colors">
                <Settings2 size={18} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-8 border-b border-[#e9e9e9] shrink-0">
            {["Upcoming", "Recordings", "My calendar"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[14px] font-semibold border-b-2 transition-colors leading-[1.45] ${
                  activeTab === tab
                    ? "border-[#ff4d00] text-[#1f1f1f]"
                    : "border-transparent text-[#575757] hover:text-[#1f1f1f]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 shrink-0">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search sessions or instructors..."
                className="w-full bg-white border border-[#e9e9e9] rounded-lg pl-11 pr-4 py-3 text-[14px] text-[#575757] leading-[1.45] outline-none focus:border-[#ff4d00] transition-colors"
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-white border border-[#e9e9e9] px-4 py-3 rounded-lg text-[14px] font-normal text-[#575757] leading-[1.45] flex items-center justify-between min-w-[140px] hover:border-[#cfcfcf] transition-colors">
                All courses
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] px-4 py-3 rounded-lg text-[14px] font-normal text-[#575757] leading-[1.45] flex items-center justify-between min-w-[140px] hover:border-[#cfcfcf] transition-colors">
                October 2026
                <ChevronDown size={16} className="ml-2" />
              </button>
              <button className="bg-white border border-[#e9e9e9] p-3 rounded-lg text-[#ff4d00] hover:bg-gray-50 transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>

          {/* Content Grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-y-auto">
            
            {/* Left Column - Schedule & Recordings */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Your Schedule */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl overflow-hidden flex flex-col">
                <div className="p-6 border-b border-[#e9e9e9]">
                  <h2 className="text-[20px] font-bold text-[#0f172a] leading-[1.45] mb-1">Your schedule</h2>
                  <p className="text-[13px] text-[#475569] leading-[1.45]">Wednesday, October 14 • All times in EST</p>
                </div>
                
                <div className="flex flex-col">
                  {/* Class 1 */}
                  <div className="p-6 border-b border-[#e9e9e9] flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[17px] font-semibold text-[#1b1b1b] leading-[1.45] mb-1">Live Lab: LLM Evaluation Techniques</h3>
                        <p className="text-[14px] font-normal text-[#575757] leading-[1.45] mb-1">Oct 14 • 10:00–11:00 AM EST</p>
                        <p className="text-[12px] font-normal text-[#575757] leading-[1.45]">Prof. Angela Voight • Machine Learning</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold leading-[1.6]">
                        ● Join available
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="bg-[#ff4d00] hover:bg-[#e64600] text-[#1f1f1f] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] transition-colors flex items-center gap-2">
                        <Video size={16} />
                        Join class
                      </button>
                      <button className="bg-white border border-[#e9e9e9] text-[#575757] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors">
                        Session details
                      </button>
                    </div>
                  </div>
                  
                  {/* Class 2 */}
                  <div className="p-6 border-b border-[#e9e9e9] flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[17px] font-semibold text-[#1b1b1b] leading-[1.45] mb-1">Office Hours: UI Design Audits</h3>
                        <p className="text-[14px] font-normal text-[#575757] leading-[1.45] mb-1">Oct 14 • 2:30–3:30 PM EST</p>
                        <p className="text-[12px] font-normal text-[#575757] leading-[1.45]">Portfolio and roadmap project review</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold leading-[1.6]">
                        ● Scheduled
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="bg-white border border-[#e9e9e9] text-[#575757] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors">
                        Set reminder
                      </button>
                      <button className="bg-white border border-[#e9e9e9] text-[#575757] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors">
                        Session details
                      </button>
                    </div>
                  </div>

                  {/* Class 3 */}
                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-[17px] font-semibold text-[#1b1b1b] leading-[1.45] mb-1">Model Deployment Workshop</h3>
                        <p className="text-[14px] font-normal text-[#575757] leading-[1.45] mb-1">Oct 16 • 11:00 AM–12:30 PM EST</p>
                        <p className="text-[12px] font-normal text-[#575757] leading-[1.45]">Prof. Angela Voight • Sample session</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold leading-[1.6]">
                        ● Scheduled
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="bg-white border border-[#e9e9e9] text-[#575757] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors">
                        View details
                      </button>
                      <button className="bg-white border border-[#e9e9e9] text-[#575757] px-5 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors">
                        Session details
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Recordings */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl overflow-hidden flex flex-col mb-10">
                <div className="p-6 border-b border-[#e9e9e9]">
                  <h2 className="text-[20px] font-bold text-[#0f172a] leading-[1.45] mb-1">Recent recordings</h2>
                  <p className="text-[13px] text-[#475569] leading-[1.45]">Sample recording library</p>
                </div>
                
                <div className="flex flex-col">
                  {/* Recording 1 */}
                  <div className="p-6 border-b border-[#e9e9e9] flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1b1b1b] leading-[1.45] mb-1">Prompt Evaluation in Practice</h3>
                      <p className="text-[12px] font-normal text-[#575757] leading-[1.45]">Oct 7 • 58 min • Captions available</p>
                    </div>
                    <button className="bg-white border border-[#e9e9e9] text-[#575757] px-4 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors flex items-center gap-2">
                      <Play size={16} />
                      Watch recording
                    </button>
                  </div>
                  
                  {/* Recording 2 */}
                  <div className="p-6 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#1b1b1b] leading-[1.45] mb-1">Building a Type Scale</h3>
                      <p className="text-[12px] font-normal text-[#575757] leading-[1.45]">Oct 5 • 42 min • Slides included</p>
                    </div>
                    <button className="bg-white border border-[#e9e9e9] text-[#575757] px-4 py-2.5 rounded-lg text-[14px] font-semibold leading-[1.45] hover:bg-gray-50 transition-colors flex items-center gap-2">
                      <Play size={16} />
                      Watch recording
                    </button>
                  </div>
                </div>
              </div>

            </div>
            
            {/* Right Column - Calendar & Details */}
            <div className="flex flex-col gap-6">
              
              {/* Calendar Widget */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6">
                <h2 className="text-[16px] font-bold text-[#0f172a] mb-6">October 2026</h2>
                
                <div className="grid grid-cols-7 gap-y-4 text-center text-[13px]">
                  {/* Days header */}
                  {['M','T','W','T','F','S','S'].map((d,i) => (
                    <div key={i} className="font-semibold text-[#575757] text-[12px]">{d}</div>
                  ))}
                  
                  {/* Row 1 */}
                  {['28','29','30','1','2','3','4'].map((d,i) => (
                    <div key={'r1'+i} className={parseInt(d) > 10 ? "text-[#a3a3a3]" : "text-[#1b1b1b]"}>{d}</div>
                  ))}
                  
                  {/* Row 2 */}
                  {['5','6','7','8','9','10','11'].map((d,i) => (
                    <div key={'r2'+i} className="text-[#1b1b1b]">{d}</div>
                  ))}
                  
                  {/* Row 3 */}
                  <div className="text-[#1b1b1b]">12</div>
                  <div className="text-[#1b1b1b]">13</div>
                  <div className="text-[#0070f3] font-bold bg-[#f0f9ff] w-7 h-7 mx-auto rounded-full flex items-center justify-center -mt-1 -mb-1">14</div>
                  <div className="text-[#1b1b1b]">15</div>
                  <div className="text-[#1b1b1b]">16</div>
                  <div className="text-[#1b1b1b]">17</div>
                  <div className="text-[#1b1b1b]">18</div>
                  
                  {/* Row 4 */}
                  {['19','20','21','22','23','24','25'].map((d,i) => (
                    <div key={'r4'+i} className="text-[#1b1b1b]">{d}</div>
                  ))}
                  
                  {/* Row 5 */}
                  {['26','27','28','29','30','31','1'].map((d,i) => (
                    <div key={'r5'+i} className={d === '1' ? "text-[#a3a3a3]" : "text-[#1b1b1b]"}>{d}</div>
                  ))}
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-2 text-[12px] text-[#575757]">
                  <span className="w-1.5 h-1.5 bg-[#1f1f1f] rounded-full inline-block"></span>
                  Scheduled session <span className="mx-1">•</span> Times shown in EST
                </div>
              </div>

              {/* Session Details */}
              <div className="bg-white border border-[#e9e9e9] rounded-xl p-6 flex flex-col">
                <h2 className="text-[18px] font-bold text-[#0f172a] mb-4">Session details</h2>
                
                <div className="flex items-center gap-1.5 text-[#1f1f1f] text-[12px] font-semibold mb-3 leading-[1.6]">
                  ● Join available
                </div>
                
                <h3 className="text-[18px] font-semibold text-[#1b1b1b] mb-5 leading-snug">Live Lab: LLM Evaluation Techniques</h3>
                
                <div className="flex flex-col gap-3 text-[13px] text-[#575757] mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-20 shrink-0">Instructor</span>
                    <span>•</span>
                    <span className="font-semibold text-[#1b1b1b]">Angela Voight</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-20 shrink-0">Duration</span>
                    <span>•</span>
                    <span className="font-semibold text-[#1b1b1b]">60 minutes</span>
                  </div>
                </div>
                
                <ul className="flex flex-col gap-2.5 text-[13px] text-[#575757] mb-6">
                  <li className="flex items-start gap-2">
                    <span className="text-[#1b1b1b] font-normal mt-0.5">✓</span>
                    Compare model outputs with an evaluation rubric.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#1b1b1b] font-normal mt-0.5">✓</span>
                    Bring your notebook and a sample prompt.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#1b1b1b] font-normal mt-0.5">✓</span>
                    Recording available after the session.
                  </li>
                </ul>
                
                <div className="flex flex-col gap-3">
                  <button className="w-full bg-[#ff4d00] hover:bg-[#e64600] text-white py-3 rounded-lg text-[14px] font-bold transition-colors flex items-center justify-center gap-2 shadow-sm">
                    <Video size={16} />
                    Join class
                  </button>
                  <button className="w-full bg-white border border-[#e9e9e9] hover:bg-gray-50 text-[#575757] py-3 rounded-lg text-[14px] font-semibold transition-colors flex items-center justify-center gap-2">
                    <Download size={16} />
                    Download lab notebook
                  </button>
                </div>
              </div>

            </div>
          </div>
          
          <div className="text-[12px] text-[#8f8f8f] mt-4 pb-8">
            Illustrative workspace • New records and analytics are sample data; existing summary totals are retained.
          </div>
          
        </div>
      </main>
    </div>
  );
}
