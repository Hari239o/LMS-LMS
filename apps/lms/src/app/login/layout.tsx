import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to your GeoNixa LMS student, mentor, or administrator portal to access assigned courses, live classes, and certificates.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: "Log in — GeoNixa LMS",
    description: "Access your GeoNixa Learning Management System portal.",
    url: "https://learn.geonixa.in/login",
  },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
