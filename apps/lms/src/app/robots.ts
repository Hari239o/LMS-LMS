import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/courses", "/about", "/enterprise", "/login", "/signup"],
        disallow: [
          "/admin/",
          "/mentor/",
          "/student/",
          "/api/",
          "/forgot-password",
          "/onboarding-complete",
          "/onboarding-interests",
          "/mentor-invitation-signup",
          "/id-cards",
          "/design-system",
        ],
      },
    ],
    sitemap: "https://learn.geonixa.in/sitemap.xml",
    host: "https://learn.geonixa.in",
  };
}
