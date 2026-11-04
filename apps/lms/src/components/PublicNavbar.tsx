"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, BookOpen, Building2, Users, LogIn } from "lucide-react";

interface PublicNavbarProps {
  currentPath?: string;
}

export default function PublicNavbar({ currentPath }: PublicNavbarProps) {
  const pathname = usePathname() || currentPath || "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on route change or Escape
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: "Explore Courses", href: "/courses", icon: BookOpen },
    { name: "Enterprise", href: "/enterprise", icon: Building2 },
    { name: "About Us", href: "/about", icon: Users },
  ];

  return (
    <>
      <nav className="h-20 sm:h-24 border-b border-[#E2E8F0] flex items-center justify-between px-4 sm:px-8 md:px-14 bg-white/95 backdrop-blur-md sticky top-0 z-40 transition-all font-['Outfit',sans-serif]">
        {/* Brand Logo - Enlarged for crystal-clear visibility */}
        <Link href="/" className="flex items-center gap-2 py-1 shrink-0">
          <Image 
            src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
            alt="GEONIXA" 
            width={220}
            height={48}
            style={{ width: "auto", height: "auto" }}
            className="h-9 sm:h-11 md:h-12 w-auto max-w-[190px] sm:max-w-[240px] object-contain transition-transform duration-200 hover:scale-[1.02]" 
            priority
          />
        </Link>

        {/* Desktop Nav Links - Larger, bolder text */}
        <div className="hidden lg:flex items-center gap-10 text-[15px] sm:text-base font-bold text-[#334155]">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link 
                key={link.name} 
                href={link.href}
                className={`transition-colors py-1 relative ${
                  isActive 
                    ? "text-[#FF5500] font-extrabold" 
                    : "hover:text-[#FF5500]"
                }`}
              >
                {link.name}
                {isActive && (
                  <span className="absolute -bottom-2 left-0 right-0 h-0.5 bg-[#FF5500] rounded-full" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop & Tablet Actions - Larger buttons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/login">
            <button className="hidden sm:inline-flex px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-bold text-[#0F172A] border border-[#CBD5E1] rounded-2xl hover:border-[#94A3B8] hover:bg-slate-50 transition-all shadow-xs cursor-pointer">
              Sign In
            </button>
          </Link>
          <Link href="/signup">
            <button className="px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-extrabold text-white bg-[#FF5500] hover:bg-[#E04604] rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 hidden xs:inline" />
            </button>
          </Link>

          {/* Mobile Navigation Drawer Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 min-h-[48px] min-w-[48px] rounded-2xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Backdrop & Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden font-['Outfit',sans-serif]">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-over Menu Drawer */}
          <div className="fixed top-0 right-0 bottom-0 w-[280px] sm:w-[320px] max-w-[85vw] bg-white shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-250">
            {/* Drawer Header */}
            <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <Image 
                  src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
                  alt="GEONIXA" 
                  width={140}
                  height={30}
                  style={{ width: "auto", height: "auto" }}
                  className="h-7 w-auto object-contain" 
                />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:text-slate-900 flex items-center justify-center"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
              <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase px-2 mb-3">
                Navigation
              </p>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive 
                        ? "bg-[#FFF4ED] text-[#FF5500]" 
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#FF5500]" : "text-slate-400"}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 pb-safe border-t border-[#E2E8F0] bg-slate-50 space-y-2.5">
              <Link 
                href="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <button className="w-full py-2.5 px-4 text-xs font-bold text-slate-800 bg-white border border-[#CBD5E1] rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
                  <LogIn className="w-4 h-4 text-slate-500" />
                  <span>Sign In</span>
                </button>
              </Link>
              <Link 
                href="/signup" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full"
              >
                <button className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#FF5500] hover:bg-[#E04604] rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2">
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
