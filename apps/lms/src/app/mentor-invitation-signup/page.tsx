"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

export default function MentorInvitationSignupPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-12 py-8 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xl font-extrabold tracking-tighter text-primary">GEONIXA</span>
          </div>
          <p className="text-[13px] text-text-secondary uppercase tracking-wider font-medium">
            MENTOR ONBOARDING · INVITATION ONLY
          </p>
        </div>
        <Link href="/login">
          <Button variant="outline" className="text-[14px] font-semibold text-text-primary px-4 py-2 h-auto border-[#e6e6e6]">
            Already registered? Sign in
          </Button>
        </Link>
      </header>

      {/* Main Layout */}
      <main className="flex-1 flex flex-col lg:flex-row gap-12 px-12 pb-12 w-full max-w-[1440px] mx-auto">
        
        {/* Left Column */}
        <div className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0">
          <h1 className="text-[32px] font-semibold text-text-primary leading-tight">
            Your next chapter in teaching.
          </h1>
          <p className="text-[14px] text-text-secondary leading-relaxed">
            Create your mentor account with an admin-approved invitation, then submit your details for review.
          </p>

          <div className="bg-[#FFF0EA] rounded-[10px] p-4 text-[13px] text-text-secondary">
            <p className="font-semibold text-text-primary mb-1">Approved invitation · Sample data</p>
            <p>Invitation GNX-INV-S026 is valid for priya.sharma@example.com. Approved by Alexander Mercer on 06 Oct 2026. Expires 13 Oct 2026, 11:59 PM ET. Single-use sample metadata; not an active link.</p>
          </div>

          <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 flex flex-col gap-4">
            <h2 className="text-[20px] font-semibold text-text-primary">Your onboarding steps</h2>
            
            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3.5">
              <p className="text-[14px] font-semibold text-text-primary">1 · Admin grants invitation <span className="text-[12px] font-normal ml-1">· Complete</span></p>
              <p className="text-[12px] text-text-secondary mt-1">Approved · Required before signup</p>
            </div>
            
            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3.5">
              <p className="text-[14px] font-semibold text-text-primary">2 · Account & profile <span className="text-[12px] font-normal ml-1">· Current</span></p>
              <p className="text-[12px] text-text-secondary mt-1">Create credentials and teaching profile</p>
            </div>
            
            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3.5">
              <p className="text-[14px] font-semibold text-text-primary">3 · Documents & bank details <span className="text-[12px] font-normal ml-1">· Required</span></p>
              <p className="text-[12px] text-text-secondary mt-1">Private submission to admin</p>
            </div>
            
            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3.5">
              <p className="text-[14px] font-semibold text-text-primary">4 · Admin review <span className="text-[12px] font-normal ml-1">· Pending</span></p>
              <p className="text-[12px] text-text-secondary mt-1">Publishing and finance verification</p>
            </div>
          </div>

          <div className="bg-[#F5F5F5] rounded-[10px] p-4 text-[13px] text-text-secondary">
            <p className="font-semibold text-text-primary mb-1">Expired / unapproved invitation</p>
            <p>Separate blocked-state example: an expired, revoked or unapproved link cannot create or activate a mentor account. Ask admin for a new approved invitation.</p>
          </div>

          <div>
            <Button variant="outline" className="text-[14px] font-semibold text-text-primary border-[#e6e6e6] bg-white w-auto h-auto py-2.5">
              Request a new invitation
            </Button>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex-1 flex flex-col gap-6">
          {/* Create your mentor account Panel */}
          <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 flex flex-col gap-5">
            <h2 className="text-[20px] font-semibold text-text-primary">Create your mentor account</h2>
            <p className="text-[13px] text-text-secondary -mt-3">Sample invited mentor · Not an existing platform identity</p>
            
            <div className="flex gap-4 mb-1">
              <span className="bg-[#FFF0EA] text-[#1B1B1B] text-[12px] font-semibold px-2.5 py-1 rounded-md">Admin-approved email</span>
              <span className="bg-[#F5F5F5] text-[#1B1B1B] text-[12px] font-semibold px-2.5 py-1 rounded-md">Sample data</span>
            </div>

            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
              <span className="text-[12px] font-semibold text-text-primary">Invited email · locked</span>
              <span className="text-[14px] text-text-secondary mt-1">priya.sharma@example.com</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Full name</span>
                <span className="text-[14px] text-text-secondary mt-1">Priya Sharma · Sample</span>
              </div>
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Professional title</span>
                <span className="text-[14px] text-text-secondary mt-1">Data Science Mentor</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Password</span>
                <span className="text-[14px] text-text-secondary mt-1">••••••••••••</span>
              </div>
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Confirm password</span>
                <span className="text-[14px] text-text-secondary mt-1">••••••••••••</span>
              </div>
            </div>
            
            <p className="text-[12px] text-text-secondary -mt-1">Use at least 12 characters with a mix of letters, numbers and symbols.</p>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-[2] bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Expertise</span>
                <span className="text-[14px] text-text-secondary mt-1">Data science, Python, model evaluation</span>
              </div>
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Experience</span>
                <span className="text-[14px] text-text-secondary mt-1">6 years</span>
              </div>
            </div>

            <div className="bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[100px]">
              <span className="text-[12px] font-semibold text-text-primary mb-1">Teaching biography</span>
              <span className="text-[14px] text-text-secondary leading-relaxed">I help learners build reproducible data science projects through hands-on experiments and clear feedback.</span>
            </div>
          </div>

          {/* Complete private verification Panel */}
          <div className="bg-white rounded-xl border border-[#e6e6e6] p-6 flex flex-col gap-5">
            <h2 className="text-[20px] font-semibold text-text-primary">Complete private verification</h2>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 bg-[#F8F9FA] border border-dashed border-[#e6e6e6] rounded-xl p-6 flex flex-col items-center justify-center text-center gap-3">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <div>
                  <p className="text-[14px] font-semibold text-text-primary">Identity & teaching documents</p>
                  <p className="text-[13px] text-text-secondary mt-1">Photo ID, credentials · Sample files only</p>
                </div>
                <Button variant="outline" className="h-auto py-2.5 text-[14px] mt-2">Choose files</Button>
              </div>

              <div className="flex-1 bg-[#F8F9FA] border border-dashed border-[#e6e6e6] rounded-xl p-6 flex flex-col items-center justify-center text-center gap-3">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <div>
                  <p className="text-[14px] font-semibold text-text-primary">Bank supporting document</p>
                  <p className="text-[13px] text-text-secondary mt-1">Void cheque / bank letter · Private to admin</p>
                </div>
                <Button variant="outline" className="h-auto py-2.5 text-[14px] mt-2">Choose files</Button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Bank account holder</span>
                <span className="text-[14px] text-text-secondary mt-1">Priya Sharma · Sample</span>
              </div>
              <div className="flex-1 bg-[#F8F9FA] border border-[#e6e6e6] rounded-lg p-3 flex flex-col justify-center min-h-[72px]">
                <span className="text-[12px] font-semibold text-text-primary">Bank account · masked summary</span>
                <span className="text-[14px] text-text-secondary mt-1">•••• •••• 7261 · Sample</span>
              </div>
            </div>

            <div className="bg-[#F5F5F5] rounded-[10px] p-4 text-[13px] text-text-secondary mt-1">
              <p className="font-semibold text-text-primary mb-1">Review is required</p>
              <p className="leading-relaxed">Signup does not approve bank details, initiate payouts or grant access to unassigned courses. Admin separately verifies your profile, documents and bank submission; course assignment controls teaching scope.</p>
            </div>

            <div className="text-[13px] text-text-primary flex flex-col gap-2 my-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-primary focus:ring-primary border-[#e6e6e6]" />
                <span>I accept the mentor terms and consent to verification.</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-primary focus:ring-primary border-[#e6e6e6]" />
                <span>I understand that approval and course access require admin review.</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-4 mt-2">
              <Button variant="outline" className="h-auto py-2.5 text-[14px]">
                Save onboarding draft
              </Button>
              <Button variant="primary" className="h-auto py-2.5 text-[14px]">
                Create account & submit to admin
              </Button>
            </div>
            
            <p className="text-[12px] text-text-secondary mt-2">
              Illustrative form state · No account is created and no documents are actually uploaded.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}
