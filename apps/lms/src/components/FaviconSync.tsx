"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const FAVICON_HREF = "/geonixa-icon.png?v=4";

function applyFavicon() {
  if (typeof document === "undefined") return;
  const existing = document.querySelectorAll('link[rel*="icon"]');
  existing.forEach((el) => {
    const link = el as HTMLLinkElement;
    if (!link.href.includes("geonixa-icon.png?v=4")) {
      link.href = FAVICON_HREF;
      link.type = "image/png";
    }
  });
  if (existing.length === 0) {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = FAVICON_HREF;
    document.head.appendChild(link);
  }
}

export function FaviconSync() {
  const pathname = usePathname();

  useEffect(() => {
    applyFavicon();
    const onFocus = () => applyFavicon();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [pathname]);

  return null;
}
