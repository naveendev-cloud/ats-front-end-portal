"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Calendar, CheckCircle2, Clock, Star, Video } from "lucide-react";
import { useState } from "react";

export default function StaffInterviewsPage() {
  const [activeScorecard, setActiveScorecard] = useState(null);
  const [recommendation, setRecommendation] = useState("yes");
  const [comment, setComment] = useState("");

  const interviews = [
    {
      id: "int-1",
      candidate: "Aman Sharma",
      role: "Senior Full Stack Engineer",
      time: "Today, 2:30 PM",
      round: "Technical Round 1",
      mode: "Google Meet",
      status: "Upcoming",
    },
    {
      id: "int-2",
      candidate: "Rohan Verma",
      role: "Lead Frontend Developer",
      time: "Today, 4:00 PM",
      round: "Architecture & Design",
      mode: "Google Meet",
      status: "Feedback Due",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">
            Interviews & Scorecards
          </h1>
          <p className="text-xs text-surface-500 mt-1">
            Conduct scheduled candidate assessments, evaluate competencies, and submit feedback.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interviews List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-bold text-surface-900">Today's Schedule</h2>
          {interviews.map((item) => (
            <Card
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="brand">{item.round}</Badge>
                  <Badge variant={item.status === "Feedback Due" ? "warning" : "neutral"}>
                    {item.status}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-surface-900">{item.candidate}</h3>
                <p className="text-xs text-surface-500">{item.role}</p>
                <div className="flex items-center gap-4 text-xs text-surface-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-surface-400" />
                    {item.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-surface-400" />
                    {item.mode}
                  </span>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 shrink-0">
                <Button variant="primary" size="sm" onClick={() => setActiveScorecard(item)}>
                  <Star className="w-3.5 h-3.5 mr-1" />
                  Scorecard
                </Button>
                <Button variant="outline" size="sm">
                  Join Meeting
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Scorecard Quick Submission Panel */}
        <div>
          <Card className="p-5 space-y-4 sticky top-24">
            <h2 className="text-sm font-bold text-surface-900 flex items-center gap-2 border-b border-border pb-3">
              <Calendar className="w-4 h-4 text-brand" />
              <span>
                {activeScorecard
                  ? `Scorecard: ${activeScorecard.candidate}`
                  : "Select an Interview"}
              </span>
            </h2>

            {activeScorecard ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  alert("Scorecard submitted successfully.");
                  setActiveScorecard(null);
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="font-semibold text-surface-700 block mb-1.5">
                    Recommendation *
                  </label>
                  <select
                    value={recommendation}
                    onChange={(e) => setRecommendation(e.target.value)}
                    className="w-full rounded-lg border border-border p-2 bg-white text-surface-900"
                  >
                    <option value="strong_yes">Strong Yes (Advance Immediately)</option>
                    <option value="yes">Yes (Meets Bar)</option>
                    <option value="no">No (Does Not Meet Bar)</option>
                    <option value="strong_no">Strong No</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-surface-700 block mb-1.5">
                    Technical Assessment Notes *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Provide specific notes on code quality, architecture knowledge, and problem-solving..."
                    className="w-full rounded-lg border border-border p-2.5 bg-white text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-1 focus:ring-brand"
                  />
                </div>

                <Button type="submit" variant="primary" size="md" className="w-full">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Submit Feedback
                </Button>
              </form>
            ) : (
              <p className="text-xs text-surface-500 py-6 text-center">
                Click "Scorecard" on any scheduled interview to record your evaluation.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
