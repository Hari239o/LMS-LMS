import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore Our Courses",
  description:
    "Explore mentor-led courses on GeoNixa LMS across Full-Stack Development, AI/ML, Cloud Computing, Data Science, and System Design.",
  alternates: {
    canonical: "/courses",
  },
  openGraph: {
    title: "Explore Our Courses — GeoNixa LMS",
    description:
      "Expert-led online cohorts and practical engineering programs with live masterclasses and verified certificates.",
    url: "https://learn.geonixa.in/courses",
  },
};

export default function CoursesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
