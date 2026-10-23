"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui";

const interests = [
  { id: "web-dev", title: "Web Development", icon: "laptop" },
  { id: "data-science", title: "Data Science", icon: "chart" },
  { id: "ui-ux", title: "UI/UX Design", icon: "figma" },
  { id: "ml", title: "Machine Learning", icon: "brain" },
  { id: "mobile-dev", title: "Mobile Development", icon: "app-window" },
  { id: "cloud", title: "Cloud Architecture", icon: "database" },
  { id: "growth", title: "Growth Marketing", icon: "megaphone" },
  { id: "cybersecurity", title: "Cybersecurity", icon: "shield" }
];

export default function OnboardingInterestsPage() {
  const [selected, setSelected] = useState<string[]>(["web-dev", "ui-ux", "ml"]);

  const toggleInterest = (id: string) => {
    setSelected(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const renderIcon = (icon: string, isSelected: boolean) => {
    const stroke = isSelected ? "white" : "#1B1B1B";
    switch (icon) {
      case "laptop":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="2" y1="20" x2="22" y2="20"></line>
          </svg>
        );
      case "chart":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
        );
      case "figma":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"></path>
            <path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"></path>
            <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"></path>
            <path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"></path>
            <path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"></path>
          </svg>
        );
      case "brain":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"></path>
            <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"></path>
          </svg>
        );
      case "app-window":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect>
            <path d="M10 4v4"></path>
            <path d="M2 8h20"></path>
            <path d="M6 4v4"></path>
          </svg>
        );
      case "database":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
          </svg>
        );
      case "megaphone":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 11 18-5v12L3 14v-3z"></path>
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>
          </svg>
        );
      case "shield":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <path d="m9 12 2 2 4-4"></path>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] font-sans p-4">
      <div className="w-full max-w-[760px] bg-white rounded-2xl shadow-[0px_10px_12px_rgba(15,23,42,0.05)] border border-[#e9e9e9] p-8 md:p-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-1">What do you want to learn?</h1>
            <p className="text-[14px] text-text-secondary">Choose your study fields to curate your catalog.</p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2">
            <span className="text-[13px] font-semibold text-text-primary">Step 3 of 5</span>
            <div className="w-[120px] h-1.5 bg-[#e9e9e9] rounded-full overflow-hidden flex">
              <div className="h-full bg-primary w-[60%] rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {interests.map((interest) => {
            const isSelected = selected.includes(interest.id);
            return (
              <button
                key={interest.id}
                onClick={() => toggleInterest(interest.id)}
                className={`flex items-center p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? "border-primary bg-[#F9FAFB]"
                    : "border-[#e9e9e9] bg-white hover:border-gray-300"
                }`}
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${
                  isSelected ? "bg-primary" : "bg-[#F8FAFC]"
                }`}>
                  {renderIcon(interest.icon, isSelected)}
                </div>
                <span className="ml-4 font-semibold text-[15px] text-text-primary text-left flex-1">
                  {interest.title}
                </span>
                {isSelected && (
                  <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center shrink-0">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <Link href="/signup" className="flex items-center justify-center h-12 px-6 rounded-lg border border-[#e9e9e9] font-semibold text-[15px] text-text-secondary hover:bg-gray-50 transition-colors">
            Back
          </Link>
          <Link href="/onboarding-complete" className="flex-1">
            <Button variant="primary" className="w-full h-12 text-[15px] font-semibold">
              Continue roadmap setup
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
