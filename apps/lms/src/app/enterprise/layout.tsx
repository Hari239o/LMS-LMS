import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise & Cohort Training",
  description:
    "Scale technical upskilling for engineering teams and universities with dedicated GeoNixa LMS cohorts, mentor analytics, and admin controls.",
  alternates: {
    canonical: "/enterprise",
  },
  openGraph: {
    title: "Enterprise Training — GeoNixa LMS",
    description:
      "Enterprise and campus learning solutions powered by GeoNixa LMS.",
    url: "https://learn.geonixa.in/enterprise",
  },
};

export default function EnterpriseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
