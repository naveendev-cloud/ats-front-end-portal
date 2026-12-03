"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import ScheduleInterviewModal from "@/features/interviews/components/ScheduleInterviewModal";
import {
  useGetGoogleCalendarStatusQuery,
  useGetInterviewsQuery,
  useSubmitFeedbackMutation,
} from "@/store/api/interviewsApi";
import { Calendar, CheckCircle2, Clock, Plus, Star, Users, Video } from "lucide-react";
import { useState } from "react";

export default function StaffInterviewsPage() {
  const { data: interviews = [], isLoading, refetch } = useGetInterviewsQuery();
  const { data: calendarStatus } = useGetGoogleCalendarStatusQuery();
  const [submitFeedbackMutation, { isLoading: isSubmitting }] = useSubmitFeedbackMutation();

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [activeScorecard, setActiveScorecard] = useState(null);
  const [rating, setRating] = useState(4);
  const [recommendation, setRecommendation] = useState("hire");
  const [comment, setComment] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmitScorecard = async (e) => {
    e.preventDefault();
    if (!activeScorecard || !comment.trim()) return;
    setErrorMessage("");

    try {
      await submitFeedbackMutation({
        id: activeScorecard.id,
        rating,
        recommendation,
        comments: comment.trim(),
      }).unwrap();

      setSubmitSuccess(true);
      setComment("");
      refetch();
      setTimeout(() => {
        setSubmitSuccess(false);
        setActiveScorecard(null);
      }, 2000);
    } catch (err) {
      setErrorMessage(
        err?.data?.error?.message || err?.message || "Failed to submit scorecard feedback.",
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Interviews &amp; Scorecards
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Conduct scheduled candidate assessments, evaluate competencies, and submit feedback.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {calendarStatus?.connected ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Google Calendar Active</span>
            </div>
          ) : calendarStatus?.authUrl ? (
            <a
              href={calendarStatus.authUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-blue-600 hover:border-blue-300 text-xs font-medium transition-colors"
              title="Connect corporate Google Calendar for automated meeting generation & attendee invites"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Connect Google Calendar</span>
            </a>
          ) : null}

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsScheduleModalOpen(true)}
            className="font-semibold cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Interview</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scheduled Interviews List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Scheduled Assessment Sessions ({interviews.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Loading scheduled interviews...
            </div>
          ) : interviews.length > 0 ? (
            interviews.map((item) => {
              const formattedDate = new Date(item.scheduledAt).toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              const isSelected = activeScorecard?.id === item.id;

              return (
                <Card
                  key={item.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-150 border border-slate-200 bg-white shadow-xs ${
                    isSelected ? "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/20" : ""
                  }`}
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="brand">{item.title}</Badge>
                      <Badge
                        variant={
                          item.status === "completed"
                            ? "success"
                            : item.status === "cancelled"
                              ? "neutral"
                              : "brand"
                        }
                      >
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      </Badge>
                      <CopyIdBadge id={item.id} label="Int" />
                      {item.applicationId && <CopyIdBadge id={item.applicationId} label="App" />}
                      {item.feedbackCount > 0 && (
                        <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 font-mono tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Feedback submitted ({item.feedbackCount})
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      {item.candidateName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Position: <strong className="text-slate-900">{item.jobTitle}</strong>
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-mono">{formattedDate}</span> ({item.durationMinutes}m)
                      </span>
                      <span className="flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-slate-500" />
                        {item.mode}
                      </span>
                      {item.panelMembers?.length > 0 && (
                        <span className="flex items-center gap-1 text-slate-600">
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                          Panel: {item.panelMembers.map((p) => p.name).join(", ")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <Button
                      variant={isSelected ? "primary" : "outline"}
                      size="sm"
                      onClick={() => {
                        setActiveScorecard(item);
                        setSubmitSuccess(false);
                      }}
                      className="shadow-2xs"
                    >
                      <Star className="w-3.5 h-3.5 mr-1" />
                      Scorecard
                    </Button>
                    {item.meetingLink && (
                      <a
                        href={item.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 font-semibold transition-all shadow-2xs"
                      >
                        <Video className="w-3.5 h-3.5 text-blue-600" />
                        Join Meeting
                      </a>
                    )}
                  </div>
                </Card>
              );
            })
          ) : (
            <Card className="p-10 text-center space-y-3 border-dashed">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">No Scheduled Interviews Today</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Schedule a technical, coding, or HR interview round with auto-generated meeting
                rooms and panel members.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsScheduleModalOpen(true)}
                className="mt-2 font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule First Interview</span>
              </Button>
            </Card>
          )}
        </div>

        {/* Scorecard Quick Submission Panel */}
        <div>
          <Card className="p-5 space-y-4 sticky top-24 border border-slate-200 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>
                {activeScorecard
                  ? `Scorecard: ${activeScorecard.candidateName}`
                  : "Select an Interview for Evaluation"}
              </span>
            </h2>

            {submitSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Scorecard feedback saved successfully</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {errorMessage}
              </div>
            )}

            {activeScorecard ? (
              <form onSubmit={handleSubmitScorecard} className="space-y-4 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
                  <div className="font-bold text-slate-900">{activeScorecard.title}</div>
                  <div className="text-xs text-slate-500">Position: {activeScorecard.jobTitle}</div>
                </div>

                {/* Rating (1-5) */}
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 block">
                    Overall Rating (1 to 5 Stars) *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-800 ml-1 font-mono">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                {/* Recommendation */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">
                    Recommendation *
                  </label>
                  <select
                    value={recommendation}
                    onChange={(e) => setRecommendation(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 font-medium cursor-pointer"
                  >
                    <option value="strong_hire">Strong Hire (High Priority)</option>
                    <option value="hire">Hire (Meets Hiring Bar)</option>
                    <option value="hold">Hold / Needs Second Opinion</option>
                    <option value="reject">Reject (Does Not Meet Bar)</option>
                  </select>
                </div>

                {/* Assessment Remarks */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1.5">
                    Technical Assessment Notes *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Provide specific notes on code quality, architecture knowledge, problem-solving, and communication..."
                    className="w-full rounded-lg border border-slate-200 p-2.5 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-xs"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full font-semibold cursor-pointer"
                  disabled={isSubmitting}
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  {isSubmitting ? "Submitting..." : "Submit Feedback Scorecard"}
                </Button>
              </form>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                Click &quot;Scorecard&quot; on any scheduled interview to record your evaluation
                remarks.
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Schedule Interview Modal */}
      <ScheduleInterviewModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
