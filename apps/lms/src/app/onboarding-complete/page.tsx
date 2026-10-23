"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function OnboardingCompletePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] font-sans relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="h-[80px] bg-white border-b border-[#e9e9e9] flex items-center justify-between px-6 md:px-12 relative z-10 shrink-0">
        <div className="flex items-center gap-2">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-xl font-extrabold tracking-tighter text-primary">GEONIXA</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[14px] font-semibold text-text-primary hidden sm:block">Alex Carter</span>
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#e9e9e9]">
            {/* Using a placeholder avatar or the one copied from figma */}
            <Image src="/images/sarah_jenkins.jpg" alt="Profile" width={40} height={40} className="object-cover w-full h-full" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 relative z-10">
        <div className="max-w-[800px] w-full flex flex-col items-center">
          
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-[48px] font-extrabold text-text-primary mb-4 leading-tight">
              🎉 Welcome aboard, Alex!
            </h1>
            <p className="text-[16px] text-text-secondary max-w-2xl mx-auto">
              Your smart pathway profile is set. We&apos;ve compiled optimized learning resources tailored precisely to your targets.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 w-full max-w-[1000px] mb-12">
            {/* Left Card: Profile Completion */}
            <div className="flex-1 bg-white rounded-2xl shadow-[0px_8px_12px_rgba(15,23,42,0.05)] border border-[#e9e9e9] p-8 flex flex-col items-center text-center">
              <h2 className="text-[18px] font-bold text-text-primary mb-6">Profile Completion</h2>
              
              <div className="relative w-[140px] h-[140px] mb-6 flex items-center justify-center">
                {/* Background Ring */}
                <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r="60" fill="none" stroke="#e9e9e9" strokeWidth="12" />
                  {/* Progress Ring */}
                  <circle 
                    cx="70" cy="70" r="60" fill="none" stroke="var(--primary)" strokeWidth="12" 
                    strokeDasharray="377" strokeDashoffset="75.4" strokeLinecap="round" 
                  />
                </svg>
                <div className="flex flex-col items-center justify-center relative z-10">
                  <span className="text-[28px] font-extrabold text-text-primary leading-none">80%</span>
                  <span className="text-[11px] font-semibold text-text-secondary mt-1">Complete</span>
                </div>
              </div>

              <p className="text-[14px] text-text-primary mb-6 px-4">
                Excellent start! Verify your mobile number to unlock 1-on-1 expert mentor matching.
              </p>
              
              <Button variant="outline" className="w-full font-semibold border-2">
                Verify Number (+10%)
              </Button>
            </div>

            {/* Right Panel: Actions */}
            <div className="flex-1 flex flex-col gap-4">
              <div className="bg-white rounded-2xl shadow-[0px_4px_6px_rgba(15,23,42,0.04)] border border-[#e9e9e9] p-5 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-[#F8FAFC] rounded-xl flex items-center justify-center shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-[16px] font-bold text-text-primary">Browse Courses</h3>
                  <p className="text-[13px] text-text-secondary leading-tight mt-1">Start exploring our extensive library of custom pathways.</p>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </div>

              <div className="bg-white rounded-2xl shadow-[0px_4px_6px_rgba(15,23,42,0.04)] border border-[#e9e9e9] p-5 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-[#F8FAFC] rounded-xl flex items-center justify-center shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-[16px] font-bold text-text-primary">Set Learning Goals</h3>
                  <p className="text-[13px] text-text-secondary leading-tight mt-1">Establish targeted achievements to track weekly.</p>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </div>

              <div className="bg-white rounded-2xl shadow-[0px_4px_6px_rgba(15,23,42,0.04)] border border-[#e9e9e9] p-5 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-[#F8FAFC] rounded-xl flex items-center justify-center shrink-0">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-[16px] font-bold text-text-primary">Explore Mentors</h3>
                  <p className="text-[13px] text-text-secondary leading-tight mt-1">Connect with matched tech leads based on your topics.</p>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </div>
            </div>
          </div>

          <Link href="/student">
            <Button variant="primary" className="h-14 px-8 text-[16px] font-bold shadow-lg shadow-primary/20 hover:shadow-primary/30">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
