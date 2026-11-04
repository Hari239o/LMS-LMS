"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert("Password reset link has been dispatched to your email address.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F9FAFB] font-sans p-4">
      <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-xl p-6 sm:p-8 md:p-12">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary mb-3 tracking-tight">Recover Password</h1>
          <p className="text-xs sm:text-[15px] text-text-secondary leading-relaxed px-2 sm:px-4">
            Enter the email address registered with your GEONIXA account. We will dispatch a validation security link shortly.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="Email Address" 
            placeholder="you@geonixaschool.edu" 
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold min-h-[44px]">
            Send Reset Link
          </Button>

          <div className="flex justify-center pt-2">
            <Link href="/login" className="flex items-center gap-2 text-[14px] font-bold text-text-secondary hover:text-primary transition-colors min-h-[44px] px-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              Back to login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
