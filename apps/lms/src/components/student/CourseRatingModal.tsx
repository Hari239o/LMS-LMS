"use client";

import React, { useState, useEffect } from "react";
import { Star, X, CheckCircle2, MessageSquareQuote, Sparkles, GraduationCap, FolderDown, FileText } from "lucide-react";

interface CourseRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  courseTitle: string;
  folderId?: string;
  mentorName?: string;
  onRatingSubmitted?: (rating: number, review: string) => void;
}

export default function CourseRatingModal({
  isOpen,
  onClose,
  courseId,
  courseTitle,
  folderId,
  mentorName,
  onRatingSubmitted,
}: CourseRatingModalProps) {
  const [teachingRating, setTeachingRating] = useState<number>(5);
  const [resourcesRating, setResourcesRating] = useState<number>(5);
  const [notesRating, setNotesRating] = useState<number>(5);
  const [review, setReview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Overall calculated score
  const overallScore = Number(((teachingRating + resourcesRating + notesRating) / 3).toFixed(1));

  useEffect(() => {
    if (!isOpen || !courseId) return;
    setSuccess(false);
    setError(null);

    // Fetch existing rating if available
    let isMounted = true;
    fetch(`/api/student/courses/${encodeURIComponent(courseId)}/rating`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted || !data) return;
        if (data.myRating) {
          if (typeof data.myRating.teachingRating === "number") setTeachingRating(data.myRating.teachingRating);
          else if (typeof data.myRating.rating === "number") setTeachingRating(data.myRating.rating);

          if (typeof data.myRating.resourcesRating === "number") setResourcesRating(data.myRating.resourcesRating);
          else if (typeof data.myRating.rating === "number") setResourcesRating(data.myRating.rating);

          if (typeof data.myRating.notesRating === "number") setNotesRating(data.myRating.notesRating);
          else if (typeof data.myRating.rating === "number") setNotesRating(data.myRating.rating);

          if (data.myRating.review) setReview(data.myRating.review);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen, courseId]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token") || "";
      const res = await fetch(`/api/student/courses/${encodeURIComponent(courseId)}/rating`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          teachingRating,
          resourcesRating,
          notesRating,
          rating: overallScore,
          review,
          folderId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit rating");
      }

      setSuccess(true);
      if (onRatingSubmitted) {
        onRatingSubmitted(overallScore, review);
      }
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error submitting rating");
    } finally {
      setLoading(false);
    }
  };

  const renderStarPicker = (
    label: string,
    description: string,
    currentValue: number,
    onChange: (val: number) => void,
    icon: React.ReactNode
  ) => {
    return (
      <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-orange-50 text-[#FF5500] shrink-0 mt-0.5">
            {icon}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">{label}</p>
            <p className="text-[11px] text-slate-500">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              className="p-1 focus:outline-none transition-transform hover:scale-125"
              aria-label={`${star} star`}
            >
              <Star
                className={`w-5 h-5 transition-colors ${
                  star <= currentValue
                    ? "fill-amber-400 text-amber-400 drop-shadow-xs"
                    : "text-slate-300 hover:text-slate-400"
                }`}
              />
            </button>
          ))}
          <span className="text-xs font-bold text-slate-700 min-w-[28px] text-right ml-1">
            {currentValue}.0
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs font-['Outfit',sans-serif] animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all">
        {/* Header with decorative gradient bar */}
        <div className="h-2 w-full bg-linear-to-r from-[#FF5500] via-amber-500 to-emerald-500" />
        
        <div className="p-4 sm:p-7 max-h-[92dvh] overflow-y-auto custom-scrollbar">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF4ED] text-[#FF5500] mb-1.5">
                <Sparkles className="w-3 h-3" />
                <span>Mentor & Teaching Evaluation</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Rate Mentor & Class Materials
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 font-medium">
                {courseTitle} {mentorName ? `• Mentor: ${mentorName}` : ""}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {success ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-slate-900">Review Submitted!</h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Thank you! Your ratings on teaching, resources, and notes will directly update the mentor analytics and admin audit.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              {/* 3 Rating Dimensions */}
              <div className="space-y-2.5">
                {renderStarPicker(
                  "1. Class Teaching Quality",
                  "Concept explanation, live pacing & clarity",
                  teachingRating,
                  setTeachingRating,
                  <GraduationCap className="w-4 h-4" />
                )}

                {renderStarPicker(
                  "2. Resources Provided",
                  "PDFs, PPT slides, recorded videos & links",
                  resourcesRating,
                  setResourcesRating,
                  <FolderDown className="w-4 h-4" />
                )}

                {renderStarPicker(
                  "3. Notes & Study Materials",
                  "Code notes, cheat sheets & lecture summaries",
                  notesRating,
                  setNotesRating,
                  <FileText className="w-4 h-4" />
                )}
              </div>

              {/* Overall Score Badge */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                    Calculated Overall Rating
                  </span>
                  <p className="text-xs text-amber-900/80 mt-0.5">
                    Average of Teaching, Resources & Notes
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-white border border-amber-300 rounded-lg shadow-xs">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-extrabold text-slate-900">{overallScore.toFixed(1)}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">/ 5.0</span>
                </div>
              </div>

              {/* Written Review */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <MessageSquareQuote className="w-3.5 h-3.5 text-slate-400" />
                  <span>Student Feedback & Suggestions for Mentor</span>
                </label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Share details regarding what the mentor did great or how they can improve teaching clarity, resources, or notes..."
                  rows={3}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF5500] focus:border-transparent transition-all resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>Submit Review</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
