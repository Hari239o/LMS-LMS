import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button, Card, Badge } from "@/components/ui";
import { Video, Users, Bookmark, Cpu } from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-['Outfit',sans-serif]">
      {/* Navbar */}
      <nav className="h-20 border-b border-border flex items-center justify-between px-6 md:px-12 bg-surface sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2 py-1">
          <Image 
            src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
            alt="GEONIXA" 
            width={160}
            height={34}
            className="h-8 md:h-9 w-auto object-contain transition-transform duration-200" 
            priority
          />
        </Link>

        <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-[#64748B]">
          <Link href="/courses" className="hover:text-[#FF5500] transition-colors">Explore Courses</Link>
          <Link href="/enterprise" className="hover:text-[#FF5500] transition-colors">Enterprise</Link>
          <Link href="/about" className="hover:text-[#FF5500] transition-colors">About Us</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="outline" className="hidden sm:inline-flex">Sign In</Button>
          </Link>
          <Link href="/signup">
            <Button variant="primary">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center pt-16 md:pt-24 pb-16 px-6 md:px-12">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="flex flex-col space-y-8 items-start max-w-xl">
            <Badge variant="neutral" className="px-3 py-1.5 font-medium tracking-wide rounded-full text-xs bg-gray-100 text-gray-800 border-none">
              ✨ INTRODUCING GEONIXA 2.0
            </Badge>

            <h1 className="text-5xl md:text-6xl font-extrabold text-text-primary leading-[1.1] tracking-tight">
              Learn Without Limits
            </h1>
            
            <p className="text-lg text-text-secondary leading-relaxed">
              Access immersive pathways designed to guide your career forward. GEONIXA blends adaptive neural pathways with industry-expert mentorship to power your potential.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto pt-2">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button variant="primary" className="w-full sm:w-auto py-6 text-base font-semibold">Get Started Free</Button>
              </Link>
              <Button variant="outline" className="w-full sm:w-auto py-6 text-base font-semibold">Watch Platform Tour</Button>
            </div>
          </div>

          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-border">
            <Image 
              src="/images/digital_helix.jpg" 
              alt="Geonixa Digital Helix" 
              fill
              className="object-cover"
              priority
            />
          </div>

        </div>

        {/* Features Row */}
        <div className="w-full max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-24 md:mt-32">
          
          <Card className="p-6 hover:shadow-lg transition-shadow border-gray-200">
            <div className="h-12 w-12 bg-orange-50 text-primary rounded-xl flex items-center justify-center mb-6">
              <Video className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-text-primary">Live Classes</h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              Interactive global cohorts led by top active engineers.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow border-gray-200">
            <div className="h-12 w-12 bg-orange-50 text-primary rounded-xl flex items-center justify-center mb-6">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-text-primary">Expert Mentors</h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              1-on-1 weekly syncs for tailored guidance.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow border-gray-200">
            <div className="h-12 w-12 bg-orange-50 text-primary rounded-xl flex items-center justify-center mb-6">
              <Bookmark className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-text-primary">Verifiable Certifications</h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              Shareable credentials that hiring teams trust.
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow border-gray-200">
            <div className="h-12 w-12 bg-orange-50 text-primary rounded-xl flex items-center justify-center mb-6">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-text-primary">AI-Powered Adaptive Learning</h3>
            <p className="text-text-secondary text-sm leading-relaxed">
              Dynamic materials that adjust to your speed.
            </p>
          </Card>

        </div>

        {/* Trust Badges */}
        <div className="mt-24 mb-12 text-center w-full">
          <p className="text-sm font-bold tracking-widest text-text-secondary uppercase mb-8">
            Empowering learners at top forward-thinking companies
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-8 opacity-60 grayscale font-bold text-xl text-gray-800">
            <span>Microsoft</span>
            <span>Stripe</span>
            <span>Airbnb</span>
            <span>Vercel</span>
            <span>Duolingo</span>
          </div>
        </div>
      </main>
    </div>
  );
}
