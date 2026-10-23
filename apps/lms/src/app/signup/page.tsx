"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailLower = email.toLowerCase().trim();
    const passTrim = password.trim();
    
    // Geonixa recording section shortcut
    if (emailLower === "geonixa@rcrd.com" && (passTrim === "9908" || passTrim === "2026" || !passTrim)) {
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "mock-geonixa-record-token");
        localStorage.setItem("user", JSON.stringify({
          id: "GX-RCRD-001",
          name: fullName || "Geonixa Studio",
          email: "geonixa@rcrd.com",
          role: "ADMIN"
        }));
      }
      const loomUrl = process.env.NEXT_PUBLIC_LOOM_URL || "http://localhost:3001";
      if (typeof window !== "undefined") {
        window.location.assign(`${loomUrl}/record`);
      }
    } else if (
      emailLower === "student@rcrd.com" ||
      (emailLower === "student@geonixa.com" && (passTrim === "2026" || passTrim === "9908"))
    ) {
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "mock-student-token");
        localStorage.setItem("user", JSON.stringify({
          id: "GX-STU-001",
          name: fullName || "Alex Morgan",
          email: emailLower,
          role: "STUDENT"
        }));
      }
      router.push("/student");
    } else if (
      emailLower === "mentor@rcrd.com" ||
      (emailLower === "mentor@geonixa.com" && (passTrim === "2026" || passTrim === "9908"))
    ) {
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "mock-mentor-token");
        localStorage.setItem("user", JSON.stringify({
          id: "GX-MNT-001",
          name: fullName || "Dr. Sarah Chen",
          email: emailLower,
          role: "MENTOR"
        }));
      }
      router.push("/mentor");
    } else if (
      emailLower === "admin@rcrd.com" ||
      (emailLower === "admin@geonixa.com" && (passTrim === "2026" || passTrim === "9908"))
    ) {
      if (typeof window !== "undefined") {
        localStorage.setItem("token", "mock-admin-token");
        localStorage.setItem("user", JSON.stringify({
          id: "GX-ADM-001",
          name: fullName || "Marcus Vance",
          email: emailLower,
          role: "ADMIN"
        }));
      }
      router.push("/admin");
    } else if (emailLower === "admin@loom.com" && passTrim === "LOOM@2026") {
      router.push("/");
    } else {
      alert("Invalid credentials. Use geonixa@rcrd.com with password 9908 for recording, or student@rcrd.com, mentor@rcrd.com, admin@rcrd.com.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-background font-sans">
      {/* Left Brand Panel */}
      <div className="w-full lg:w-[480px] bg-primary p-12 lg:p-12 flex flex-col justify-between text-white flex-shrink-0 min-h-[400px]">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-2 mb-10">
            <Link href="/" className="inline-block bg-white/95 px-5 py-2.5 rounded-2xl shadow-md hover:bg-white transition-all">
              <Image 
                src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
                alt="GEONIXA" 
                width={220}
                height={44}
                className="h-12 w-auto object-contain" 
                priority
              />
            </Link>
          </div>

          <h1 className="text-4xl md:text-[40px] font-extrabold leading-[1.1] mb-4 text-white">
            Embark on your learning journey.
          </h1>
          <p className="text-white/90 text-[15px] leading-relaxed mb-8 pr-4">
            Access curated digital masterclasses taught by top-tier industry practitioners. Real projects, verified rewards.
          </p>

          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl mb-8 border border-white/10">
            <Image
              src="/images/glowing_digital_helix.jpg"
              alt="Digital Helix"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* Testimonial */}
        <div className="mt-8">
          <p className="text-white/95 text-[15px] font-medium leading-relaxed mb-6 pr-4">
            &quot;GEONIXA completely reshaped our technical onboarding. The skill tracking interface is incredibly intuitive.&quot;
          </p>
          <div className="flex items-center gap-4">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/20">
              <Image
                src="/images/sarah_jenkins.jpg"
                alt="Sarah Jenkins"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">Sarah Jenkins</p>
              <p className="text-[13px] text-white/70 leading-tight">
                Engineering Director, Vayner
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 lg:p-16 overflow-y-auto">
        <div className="w-full max-w-[480px] pt-8 pb-12">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-[32px] font-extrabold text-text-primary leading-tight">Get Started</h2>
              <p className="text-text-secondary text-[15px]">Create your global student account</p>
            </div>
            <div className="flex flex-col items-end gap-2 pt-2">
              <span className="text-sm font-bold text-text-primary">Step 1 of 3</span>
              <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden flex">
                <div className="h-full bg-primary w-1/3 rounded-full"></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <Button variant="outline" className="w-full flex items-center justify-center gap-2 h-11 border-gray-200 text-text-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </Button>
            <Button variant="outline" className="w-full flex items-center justify-center gap-2 h-11 border-gray-200 text-text-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM15.394 17.202C14.773 17.472 13.916 17.653 12.898 17.653C10.745 17.653 9.176 16.326 9.176 13.884V10.155H7.728V8.653H9.176V6.529H11.082V8.653H13.627V10.155H11.082V13.784C11.082 14.945 11.536 15.419 12.441 15.419C12.981 15.419 13.385 15.267 13.627 15.115V17.021L15.394 17.202Z" fill="black"/>
              </svg>
              Apple
            </Button>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-border"></div>
            <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">Or register with email</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input 
              label="Full Name" 
              placeholder="Alex Carter" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input 
              label="Email Address" 
              placeholder="alex@geonixaschool.edu" 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input 
              label="Mobile Number" 
              placeholder="+1 (555) 019-2834" 
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
            />
            
            <div className="space-y-2">
              <div className="relative">
                <Input 
                  label="Password" 
                  placeholder="••••••••••••" 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  type="button" 
                  className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {showPassword ? (
                      <>
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    ) : (
                      <>
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              
              {/* Password Strength */}
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs font-medium text-text-secondary">Password Strength:</span>
                <span className="text-xs font-bold text-text-primary">Strong</span>
              </div>
              <div className="flex gap-1 h-1 w-full mt-1">
                <div className="flex-1 bg-primary rounded-full"></div>
                <div className="flex-1 bg-primary rounded-full"></div>
                <div className="flex-1 bg-primary rounded-full"></div>
                <div className="flex-1 bg-primary rounded-full"></div>
              </div>
            </div>

            <div className="relative">
              <Input 
                label="Confirm Password" 
                placeholder="••••••••••••" 
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <button 
                type="button" 
                className="absolute right-3 top-[38px] text-gray-400 hover:text-gray-600"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {showConfirmPassword ? (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  ) : (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </>
                  )}
                </svg>
              </button>
            </div>

            <p className="text-[13px] text-text-secondary leading-relaxed pt-2 pb-2">
              By creating an account, you agree to GEONIXA&apos;s Terms of Service and Privacy Guidelines.
            </p>

            <Button type="submit" variant="primary" className="w-full h-12 text-base font-bold">
              Create Account
            </Button>

            <div className="text-center pt-4">
              <span className="text-[14px] text-text-secondary">Already have an account? </span>
              <Link href="/login" className="text-[14px] font-bold text-text-primary hover:text-primary transition-colors">
                Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
