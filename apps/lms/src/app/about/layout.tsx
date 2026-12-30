import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About GeoNixa Learning",
  description:
    "Learn how GeoNixa LMS delivers practical, mentor-built technical training, live sessions, code reviews, and verified certifications.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About GeoNixa Learning — GeoNixa LMS",
    description:
      "How learning works on GeoNixa: structured modules, industry mentorship, progress tracking, and verified certifications.",
    url: "https://learn.geonixa.in/about",
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
