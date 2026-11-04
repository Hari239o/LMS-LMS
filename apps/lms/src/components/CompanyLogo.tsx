import React from 'react';
import Image from 'next/image';

export function CompanyLogo({ className = "", width = 160, height = 34 }: { className?: string; width?: number; height?: number }) {
  return (
    <Image 
      src="/WhatsApp_Image_2026-10-21_at_1.17.39_PM-removebg-preview.png" 
      alt="GEONIXA" 
      width={width}
      height={height}
      style={{ width: "auto", height: "auto" }}
      className={`h-8 md:h-9 w-auto object-contain ${className}`} 
      priority
    />
  );
}
