import React from "react";
import Image from "next/image";
import { ProgressBar } from "./ProgressBar";

interface CourseCardProps {
  title: string;
  imageSrc: string;
  progress?: number;
  nextLesson?: string;
  instructor?: string;
  duration?: string;
  className?: string;
  onClick?: () => void;
}

export function CourseCard({ 
  title, 
  imageSrc, 
  progress, 
  nextLesson,
  instructor,
  duration,
  className = "",
  onClick 
}: CourseCardProps) {
  return (
    <div 
      className={`bg-surface p-4 rounded-2xl border border-border shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-5 transition-colors ${onClick ? "cursor-pointer hover:border-primary/50" : ""} ${className}`}
      onClick={onClick}
    >
      <div className="w-full sm:w-[120px] h-[140px] sm:h-[120px] rounded-xl bg-gray-100 overflow-hidden relative shrink-0">
        <Image src={imageSrc} alt={title} fill sizes="(max-width: 640px) 100vw, 120px" className="object-cover" />
      </div>
      <div className="flex-1 w-full min-w-0">
        <h3 className="font-bold text-text-primary text-base mb-2 line-clamp-2">{title}</h3>
        
        {progress !== undefined && (
          <div className="mb-3">
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-text-secondary">Progress</span>
              <span className="text-text-primary">{progress}%</span>
            </div>
            <ProgressBar value={progress} />
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs text-text-secondary">
          {nextLesson && (
            <p><span className="font-bold text-text-primary">Next:</span> {nextLesson}</p>
          )}
          {instructor && (
            <p>{instructor}</p>
          )}
          {duration && (
            <p className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:block" />
              {duration}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
