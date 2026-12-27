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
      <header className="sticky top-0 z-40 w-full px-3 sm:px-6 md:px-10 pt-3 sm:pt-4 pointer-events-none font-['Outfit',sans-serif]">
        <nav className="max-w-7xl mx-auto pointer-events-auto box-border h-16 sm:h-20 px-4 sm:px-7 md:px-9 rounded-2xl sm:rounded-3xl border-[1.5px] border-black bg-white/70 backdrop-blur-xl backdrop-saturate-150 ring-1 ring-inset ring-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.08)] flex items-center justify-between gap-4 transition-all duration-200">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 py-1 shrink-0">
            <Image 
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
              alt="GEONIXA" 
              width={220}
              height={48}
              style={{ width: "auto", height: "auto" }}
              className="h-8 sm:h-10 md:h-11 w-auto max-w-[180px] sm:max-w-[220px] object-contain transition-transform duration-200 hover:scale-[1.02]" 
              priority
            />
          </Link>

          {/* Desktop Nav Links - Rounded boxes with subtle light morphism & black border */}
          <div className="hidden lg:flex items-center gap-2.5 text-[15px] font-bold">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`box-border px-4 py-2 rounded-xl border transition-all duration-150 ${
                    isActive 
                      ? "bg-black text-white border-black font-extrabold shadow-xs" 
                      : "text-black/85 border-transparent bg-transparent hover:text-black hover:bg-white/80 hover:border-black/30"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Desktop & Tablet Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <Link href="/login">
              <button className="hidden sm:inline-flex box-border px-5 sm:px-6 py-2.5 text-sm sm:text-[15px] font-bold text-black bg-white/75 backdrop-blur-md border-[1.5px] border-black rounded-xl sm:rounded-2xl hover:bg-black hover:text-white transition-all shadow-xs cursor-pointer">
                Sign In
              </button>
            </Link>
            <Link href="/signup">
              <button className="box-border px-5 sm:px-6 py-2.5 text-sm sm:text-[15px] font-extrabold text-white bg-[#FF5500] hover:bg-[#E04604] border-[1.5px] border-black rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 hidden xs:inline" />
              </button>
            </Link>

            {/* Mobile Navigation Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden box-border p-2.5 min-h-[44px] min-w-[44px] rounded-xl border-[1.5px] border-black bg-white/75 text-black hover:bg-black hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Backdrop & Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden font-['Outfit',sans-serif]">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/35 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-over Menu Drawer */}
          <div className="fixed top-3 right-3 bottom-3 w-[280px] sm:w-[320px] max-w-[88vw] box-border rounded-3xl border-[1.5px] border-black bg-white/85 backdrop-blur-2xl backdrop-saturate-150 ring-1 ring-inset ring-white/80 shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-right duration-250">
            {/* Drawer Header */}
            <div className="h-16 px-4 border-b border-black/15 flex items-center justify-between">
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
                className="p-2 min-h-[40px] min-w-[40px] rounded-xl border border-black/30 bg-white/70 text-black hover:bg-black hover:text-white flex items-center justify-center transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-2">
              <p className="text-[11px] font-bold text-black/50 tracking-wider uppercase px-2 mb-3">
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
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                      isActive 
                        ? "bg-black text-white border-black shadow-xs" 
                        : "text-black/85 border-transparent hover:bg-white/80 hover:border-black/25"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-black/60"}`} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 pb-safe border-t border-black/15 bg-white/60 space-y-2.5">
              <Link 
                href="/login" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full block"
              >
                <button className="w-full py-2.5 px-4 text-xs font-bold text-black bg-white/80 border-[1.5px] border-black rounded-2xl hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-2">
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              </Link>
              <Link 
                href="/signup" 
                onClick={() => setMobileMenuOpen(false)}
                className="w-full block"
              >
                <button className="w-full py-2.5 px-4 text-xs font-bold text-white bg-[#FF5500] hover:bg-[#E04604] border-[1.5px] border-black rounded-2xl shadow-xs transition-colors flex items-center justify-center gap-2">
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
