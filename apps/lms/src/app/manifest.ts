import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Geonixa LMS",
    short_name: "GeoNixa",
    description:
      "Practical, mentor-built online courses from GeoNixa. Structured video lessons, progress tracking, and certificates of completion.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#FF5500",
    icons: [
      {
        src: "/geonixa-icon.png?v=4",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
