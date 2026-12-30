import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FaviconSync } from "@/components/FaviconSync";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FF5500",
  viewportFit: "cover",
};

const SITE_URL = "https://learn.geonixa.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GeoNixa — Geonixa LMS | Mentor-Built Online Courses & Portal",
    template: "%s — GeoNixa",
  },
  description:
    "GeoNixa LMS (learn.geonixa.in) — Practical, mentor-built online courses from GeoNixa. Structured video lessons, live masterclasses, progress tracking, and verified certificates.",
  applicationName: "GeoNixa",
  keywords: [
    "GeoNixa",
    "Geonixa",
    "GeoNixa LMS",
    "Geonixa LMS",
    "GeoNixa Academy",
    "GeoNixa Learning",
    "GeoNixa Courses",
    "GeoNixa Login",
    "learn.geonixa.in",
    "online coding courses",
    "mentor-led engineering courses",
    "AI ML training",
    "Full Stack Web Development",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "GeoNixa",
    title: "Geonixa LMS — Practical Mentor-Built Online Courses",
    description:
      "Practical, mentor-built online courses from GeoNixa. Structured video lessons, progress tracking, live masterclasses, and certificates of completion.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Geonixa LMS — Practical Mentor-Built Online Courses",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Geonixa LMS — Practical Mentor-Built Online Courses",
    description:
      "Practical, mentor-built online courses from GeoNixa. Structured video lessons, progress tracking, and certificates of completion.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/geonixa-icon.png?v=4", type: "image/png", sizes: "256x256" },
    ],
    shortcut: "/geonixa-icon.png?v=4",
    apple: "/geonixa-icon.png?v=4",
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "GeoNixa",
      alternateName: ["Geonixa LMS", "GeoNixa Academy"],
      description:
        "Practical, mentor-built online courses from GeoNixa. Structured video lessons, progress tracking, and certificates of completion.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/courses?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: "GeoNixa",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/geonixa-icon.png?v=4`,
        width: 256,
        height: 256,
      },
      sameAs: ["https://www.geonixa.com", "https://learn.geonixa.in"],
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#sitelinks`,
      name: "GeoNixa Navigation",
      itemListElement: [
        { "@type": "SiteNavigationElement", position: 1, name: "Explore Our Courses", url: `${SITE_URL}/courses` },
        { "@type": "SiteNavigationElement", position: 2, name: "Log in", url: `${SITE_URL}/login` },
        { "@type": "SiteNavigationElement", position: 3, name: "Sign up", url: `${SITE_URL}/signup` },
        { "@type": "SiteNavigationElement", position: 4, name: "About", url: `${SITE_URL}/about` },
        { "@type": "SiteNavigationElement", position: 5, name: "Enterprise", url: `${SITE_URL}/enterprise` },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased font-outfit" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full min-h-full flex flex-col font-['n8n_Baumer_Uniwidth','Geist','Outfit',sans-serif] bg-[#F8FAFC]" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <FaviconSync />
        {children}
      </body>
    </html>
  );
}
