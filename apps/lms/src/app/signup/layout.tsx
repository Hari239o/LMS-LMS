import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create your student account on GeoNixa LMS to join live engineering cohorts, track progress, and earn verified certificates.",
  alternates: {
    canonical: "/signup",
  },
  openGraph: {
    title: "Sign up — GeoNixa LMS",
    description: "Register your GeoNixa LMS student account.",
    url: "https://learn.geonixa.in/signup",
  },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
