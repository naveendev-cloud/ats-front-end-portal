"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useSubmitFeedbackMutation } from "@/store/api/interviewsApi";
import { CheckCircle2, Star, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function ScorecardModal({ isOpen, onClose, interview, onSuccess }) {
  const [mounted, setMounted] = useState(false);
  const [submitFeedback, { isLoading: isSubmitting }] = useSubmitFeedbackMutation();

  const [rating, setRating] = useState(4);
  const [recommendation, setRecommendation] = useState("hire");
  const [comments, setComments] = useState("");
  const [rubric, setRubric] = useState({
    technicalKnowledge: 4,
    problemSolving: 4,
    communication: 4,
  });
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted || !interview) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!comments.trim()) {
      setErrorMessage("Please write your assessment feedback and remarks.");
      return;
    }

    try {
      await submitFeedback({
        id: interview.id,
        rating,
        recommendation,
        comments: comments.trim(),
        scorecard: rubric,
      }).unwrap();

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setErrorMessage(
        err?.data?.error?.message || err?.message || "Failed to submit scorecard feedback.",
      );
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Submit candidate scorecard</h2>
              <p className="text-xs text-slate-500">
                {interview.candidateName || "Candidate"} &middot;{" "}
                <strong className="text-slate-700">{interview.title}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {errorMessage}
            </div>
          )}

          {/* Overall Rating (1-5 Stars) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-900">
              Overall Candidate Rating (1 to 5)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-700 ml-2">{rating} / 5 Stars</span>
            </div>
          </div>

          {/* Recommendation */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-900">
              Hiring Recommendation <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: "strong_hire", label: "Strong Hire", color: "emerald" },
                { key: "hire", label: "Hire", color: "blue" },
                { key: "hold", label: "Hold / Neutral", color: "amber" },
                { key: "reject", label: "Reject", color: "rose" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRecommendation(opt.key)}
                  className={`p-2 rounded-lg border text-center font-medium text-xs cursor-pointer transition-colors ${
                    recommendation === opt.key
                      ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                      : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Competency Rubric */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <span className="block font-semibold text-slate-900 text-xs">
              Competency rubric scores
            </span>
            {[
              { key: "technicalKnowledge", label: "Technical Competence & Architecture" },
              { key: "problemSolving", label: "Problem Solving & Code Quality" },
              { key: "communication", label: "Communication & Cultural Fit" },
            ].map((comp) => (
              <div
                key={comp.key}
                className="flex items-center justify-between text-xs py-1 border-b border-slate-200/80/50 last:border-none"
              >
                <span className="text-slate-600">{comp.label}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      type="button"
                      onClick={() => setRubric({ ...rubric, [comp.key]: score })}
                      className={`w-6 h-6 rounded-md text-xs font-medium font-mono tabular-nums cursor-pointer transition-colors ${
                        rubric[comp.key] === score
                          ? "bg-blue-600 text-white"
                          : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Feedback Comments */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-900">
              Detailed Assessment Remarks <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Detail candidate's strengths, potential concerns, algorithm approach, code architecture, and questions asked..."
              className="w-full p-3 rounded-lg border border-slate-200/80 text-xs bg-white text-slate-900 focus:outline-brand focus:border-blue-600"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200/80">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              className="font-semibold"
            >
              {isSubmitting ? "Submitting..." : "Submit Scorecard"}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
