import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FaviconSync } from "@/components/FaviconSync";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FF5A1F",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "GEONIXA - Learning Management System",
  description: "GEONIXA LMS - Adaptive neural pathways, industry mentorship and interactive labs.",
  icons: {
    icon: [
      { url: "/geonixa-icon.png?v=4", type: "image/png", sizes: "256x256" },
    ],
    shortcut: "/geonixa-icon.png?v=4",
    apple: "/geonixa-icon.png?v=4",
  },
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
        <FaviconSync />
        {children}
      </body>
    </html>
  );
}
