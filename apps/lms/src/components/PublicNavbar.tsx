"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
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
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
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
      <header className="fixed top-0 inset-x-0 z-40 w-full px-2.5 sm:px-6 md:px-10 pt-[max(0.5rem,env(safe-area-inset-top))] sm:pt-4 pointer-events-none font-['Outfit',sans-serif]">
        <nav className="max-w-7xl mx-auto pointer-events-auto box-border h-12 sm:h-[68px] md:h-[72px] px-2.5 sm:px-6 md:px-8 rounded-xl sm:rounded-2xl md:rounded-3xl border-[1.5px] border-black bg-white/85 backdrop-blur-xl backdrop-saturate-150 ring-1 ring-inset ring-white/80 shadow-[0_6px_24px_rgba(0,0,0,0.08)] flex items-center justify-between gap-2 sm:gap-4 transition-all duration-200 overflow-hidden">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center py-0.5 min-w-0 shrink">
            <Image
              src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png"
              alt="GEONIXA"
              width={220}
              height={48}
              className="h-5 sm:h-8 md:h-9 w-auto max-w-[105px] sm:max-w-[175px] md:max-w-[205px] object-contain transition-transform duration-200 hover:scale-[1.02]"
              priority
            />
          </Link>

          {/* Desktop Nav Links - Rounded boxes with subtle light morphism & black border */}
          <div className="hidden lg:flex items-center gap-2 text-[14px] font-bold">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`box-border px-3.5 py-1.5 rounded-xl border transition-all duration-150 whitespace-nowrap ${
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

          {/* Desktop & Mobile Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex box-border px-4 sm:px-5 py-2 text-sm font-bold text-black bg-white/75 backdrop-blur-md border-[1.5px] border-black rounded-xl hover:bg-black hover:text-white transition-all shadow-xs cursor-pointer whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="box-border px-2.5 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-sm font-extrabold text-white bg-[#FF5500] hover:bg-[#E04604] border-[1.5px] border-black rounded-lg sm:rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 hidden sm:inline" />
            </Link>

            {/* Mobile Navigation Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden box-border h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl border-[1.5px] border-black bg-white/80 text-black hover:bg-black hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </nav>
      </header>
      <div className="h-[58px] sm:h-[88px] md:h-[92px] shrink-0" aria-hidden="true" />

      {/* Mobile Navigation Backdrop & Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden font-['Outfit',sans-serif]">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide-over Menu Drawer */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 w-[260px] sm:w-[300px] max-w-[82vw] box-border rounded-l-2xl border-l-[1.5px] border-black bg-white/95 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl flex flex-col overflow-hidden z-50"
              aria-label="Mobile navigation"
            >
              {/* Drawer Header */}
              <div className="h-12 sm:h-14 px-4 pt-[env(safe-area-inset-top)] border-b border-black/10 flex items-center justify-between gap-2 shrink-0">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="min-w-0 shrink flex items-center">
                  <Image
                    src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png"
                    alt="GEONIXA"
                    width={140}
                    height={30}
                    className="h-5 w-auto max-w-[110px] object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="h-8 w-8 rounded-lg border border-black/25 bg-white text-black hover:bg-black hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5">
                <p className="text-[10px] font-bold text-black/45 tracking-wider uppercase px-2.5 mb-2">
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
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-[13px] font-semibold transition-all ${
                        isActive
                          ? "bg-black text-white border-black shadow-xs"
                          : "text-black/85 border-transparent hover:bg-slate-100/80 hover:border-black/20"
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-black/60"}`} />
                      <span className="truncate">{link.name}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-black/10 bg-slate-50/90 space-y-2.5 shrink-0">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 text-xs font-bold text-black bg-white border-[1.5px] border-black rounded-xl hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 text-xs font-extrabold text-white bg-[#FF5500] hover:bg-[#E04604] border-[1.5px] border-black rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
