import type { Metadata, Viewport } from "next";
import "./globals.css";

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
    icon: "/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png",
    shortcut: "/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png",
    apple: "/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png",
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
      <body className="h-full min-h-full flex flex-col font-['n8n_Baumer_Uniwidth','Geist','Outfit',sans-serif] bg-[#F8FAFC] bg-dot-grid" suppressHydrationWarning>{children}</body>
    </html>
  );
}
