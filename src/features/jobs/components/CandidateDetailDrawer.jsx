"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  ShieldAlert,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function CandidateDetailDrawer({ candidate, isOpen, onClose, onStageChange }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // overview | resume | notes | activity
  const [noteText, setNoteText] = useState("");
  const [notesList, setNotesList] = useState([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !candidate || !mounted) return null;

  const initials = candidate.name
    ? candidate.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CD";

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    setNotesList([
      {
        id: Date.now(),
        author: "You (Admin)",
        text: noteText.trim(),
        timestamp: "Just now",
      },
      ...notesList,
    ]);
    setNoteText("");
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex justify-end overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity border-none cursor-default z-0"
        aria-label="Close candidate details drawer"
      />

      {/* Slide-over Content Drawer */}
      <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10 border-l border-border animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-border bg-surface-50/50 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-full bg-brand-50 text-brand font-bold flex items-center justify-center text-sm shrink-0 border border-brand-200">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-surface-900 truncate">{candidate.name}</h2>
                <Badge variant="neutral" size="sm">
                  {candidate.stage || "Applied"}
                </Badge>
              </div>
              <p className="text-xs text-surface-500 mt-0.5 truncate">
                {candidate.role || "Senior Node.js developer"} &bull;{" "}
                {candidate.experience || "3+ yrs"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/candidates/${candidate.id}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-surface-700 hover:bg-surface-100 hover:text-brand transition-colors"
              title="Open full page view"
            >
              <span>Full page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Action Bar (Move Stage / Reject) */}
        <div className="px-5 py-3 border-b border-border bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-surface-500">
            <Clock className="w-3.5 h-3.5 text-surface-400" />
            <span>Time in stage:</span>
            <strong className="text-surface-900 font-semibold">
              {candidate.stageTime || "1 day"}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                alert(`Candidate ${candidate.name} rejected.`);
                onClose();
              }}
              className="text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
            >
              Reject
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onStageChange?.(candidate.id, "screening");
                alert(`Moved ${candidate.name} to Screening.`);
              }}
              className="text-xs cursor-pointer font-semibold"
            >
              Advance Stage
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-6 px-5 border-b border-border bg-white text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`py-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "overview"
                ? "border-brand text-brand"
                : "border-transparent text-surface-500 hover:text-surface-900"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("resume")}
            className={`py-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "resume"
                ? "border-brand text-brand"
                : "border-transparent text-surface-500 hover:text-surface-900"
            }`}
          >
            Resume
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("notes")}
            className={`py-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "notes"
                ? "border-brand text-brand"
                : "border-transparent text-surface-500 hover:text-surface-900"
            }`}
          >
            Notes {notesList.length > 0 && `(${notesList.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`py-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "activity"
                ? "border-brand text-brand"
                : "border-transparent text-surface-500 hover:text-surface-900"
            }`}
          >
            Activity Timeline
          </button>
        </div>

        {/* Drawer Body Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Profile Details Card */}
              <div className="rounded-xl border border-border p-4 bg-white space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold text-surface-900 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-brand" />
                  Candidate Information
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-surface-500 block text-[11px]">Email</span>
                    <span className="font-semibold text-surface-900 flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3 text-surface-400" />
                      {candidate.email || "rohan.mehta@example.com"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Phone</span>
                    <span className="font-semibold text-surface-900 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-surface-400" />
                      {candidate.phone || "+91 98765 43210"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Current Company</span>
                    <span className="font-semibold text-surface-900 mt-0.5 block">
                      {candidate.currentCompany || "Accenture"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Notice Period</span>
                    <span className="font-semibold text-surface-900 mt-0.5 block">
                      {candidate.noticePeriod || "30 days"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Candidate Source</span>
                    <span className="font-semibold text-surface-900 mt-0.5 block">
                      {candidate.source || "LinkedIn"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Total Experience</span>
                    <span className="font-semibold text-surface-900 mt-0.5 block">
                      {candidate.experience || "4 yrs"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compensation Card (Confidential per ATS Guardrail) */}
              <div className="rounded-xl border border-border p-4 bg-surface-50/60 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-surface-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    Compensation Details
                  </h3>
                  <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                    HR & Admin Only
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-surface-500 block text-[11px]">Current CTC</span>
                    <span className="font-bold text-surface-900 mt-0.5 block text-sm">
                      {candidate.currentCtc || "₹14.5 LPA"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-[11px]">Expected CTC</span>
                    <span className="font-bold text-brand mt-0.5 block text-sm">
                      {candidate.expectedCtc || "₹22 LPA"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Screening Answers */}
              <div className="rounded-xl border border-border p-4 bg-white space-y-3 shadow-2xs">
                <h3 className="text-xs font-bold text-surface-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Screening Questions & Answers
                </h3>
                <div className="space-y-3 pt-1">
                  {candidate.screeningAnswers && candidate.screeningAnswers.length > 0 ? (
                    candidate.screeningAnswers.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-surface-50 border border-border/60 text-xs"
                      >
                        <p className="text-surface-600 font-medium">{item.question}</p>
                        <p className="font-bold text-surface-900 mt-1">{item.answer}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-2.5 rounded-lg bg-surface-50 text-xs">
                      <p className="text-surface-600 font-medium">Notice period &le; 30 days?</p>
                      <p className="font-bold text-surface-900 mt-1">Yes</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RESUME */}
          {activeTab === "resume" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-border bg-white flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-surface-900">
                      {candidate.resumeFileName || "Candidate_Resume.pdf"}
                    </p>
                    <span className="text-[11px] text-surface-400">PDF Document &bull; 1.4 MB</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    alert("Downloading candidate resume from secure S3 presigned URL...")
                  }
                  className="text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Download
                </Button>
              </div>

              {/* S3 Secure Preview Window */}
              <div className="rounded-xl border border-border bg-surface-50 h-72 flex flex-col items-center justify-center p-6 text-center">
                <FileText className="w-10 h-10 text-surface-300 mb-2" />
                <p className="text-xs font-semibold text-surface-700">Resume Preview</p>
                <p className="text-[11px] text-surface-400 max-w-xs mt-1">
                  Private S3 file loaded with short-lived presigned URL per ATS security guardrail
                  #3.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: NOTES */}
          {activeTab === "notes" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-surface-900">
                  Add Private Candidate Note
                </label>
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Type an internal note visible to HR and Hiring Managers only..."
                  className="w-full text-xs rounded-xl border border-border p-3 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveNote}
                    className="text-xs font-semibold"
                  >
                    Save Note
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-border">
                <span className="text-xs font-bold text-surface-900 block">
                  Notes History ({notesList.length + 1})
                </span>
                <div className="p-3 rounded-xl bg-surface-50 border border-border text-xs space-y-1">
                  <div className="flex items-center justify-between text-surface-500 text-[11px]">
                    <span className="font-semibold text-surface-800">HR Team Lead</span>
                    <span>18 Nov 2026, 4:30 pm</span>
                  </div>
                  <p className="text-surface-700">
                    Strong profile with relevant Node.js production experience. Scheduled for
                    technical screening.
                  </p>
                </div>

                {notesList.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-surface-50 border border-border text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-surface-500 text-[11px]">
                      <span className="font-semibold text-surface-800">{n.author}</span>
                      <span>{n.timestamp}</span>
                    </div>
                    <p className="text-surface-700">{n.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVITY TIMELINE */}
          {activeTab === "activity" && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-surface-900">Application History</h3>
              <div className="space-y-3 pl-2 border-l-2 border-border ml-2">
                {candidate.activities && candidate.activities.length > 0 ? (
                  candidate.activities.map((act, idx) => (
                    <div key={idx} className="relative pl-4 text-xs space-y-0.5">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                      <p className="font-semibold text-surface-900">{act.title}</p>
                      <p className="text-[11px] text-surface-400">{act.timestamp}</p>
                    </div>
                  ))
                ) : (
                  <div className="relative pl-4 text-xs space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                    <p className="font-semibold text-surface-900">Application received</p>
                    <p className="text-[11px] text-surface-400">18 Nov 2026, 4:12 pm</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
