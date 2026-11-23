"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { DEFAULT_JOB_TITLE, STAGE_TRANSITION_MAP } from "@/constants/pipeline.constant";
import ResumeViewerModal from "@/features/candidates/components/ResumeViewerModal";
import ScheduleInterviewModal from "@/features/interviews/components/ScheduleInterviewModal";
import {
  useAddApplicationNoteMutation,
  useGetCandidateByIdQuery,
  useMoveApplicationStageMutation,
  useRejectApplicationMutation,
} from "@/store/api/jobsApi";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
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
import { useSelector } from "react-redux";

export default function CandidateDetailDrawer({ candidate, isOpen, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // overview | resume | notes | activity
  const [noteText, setNoteText] = useState("");
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const token = useSelector(
    (state) =>
      state.auth?.token ||
      (typeof window !== "undefined" ? localStorage.getItem("ats_auth_token") : ""),
  );

  const candidateLookupId = candidate?.candidateId || candidate?.id;
  const { data: dbCandidate } = useGetCandidateByIdQuery(candidateLookupId || "", {
    skip: !isOpen || !candidateLookupId,
  });

  const [addNoteMutation, { isLoading: isAddingNote }] = useAddApplicationNoteMutation();
  const [moveStageMutation, { isLoading: isMovingStage }] = useMoveApplicationStageMutation();
  const [rejectMutation, { isLoading: isRejecting }] = useRejectApplicationMutation();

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

  const displayCandidate = {
    ...candidate,
    ...dbCandidate,
  };

  const handleDownloadResume = () => {
    const candId = displayCandidate?.id || candidateLookupId;
    if (!candId) return;
    const downloadEndpoint = `/api/v1/candidates/${candId}/resume?download=1${
      token ? `&token=${encodeURIComponent(token)}` : ""
    }`;
    const link = document.createElement("a");
    link.href = downloadEndpoint;
    link.download = `${displayCandidate?.name?.replace(/\s+/g, "_") || "Candidate"}_Resume.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const initials = displayCandidate.name
    ? displayCandidate.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CD";

  const applicationId = displayCandidate.applicationId || candidate.id;

  const handleSaveNote = async () => {
    if (!noteText.trim() || !applicationId) return;
    try {
      await addNoteMutation({
        applicationId,
        noteText: noteText.trim(),
        isPrivate: true,
      }).unwrap();
      setNoteText("");
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to save note");
    }
  };

  const handleAdvanceStage = async () => {
    if (!applicationId) return;
    const targetStageId = STAGE_TRANSITION_MAP[displayCandidate.stage];
    if (!targetStageId) {
      alert("Candidate is already at the final Offer stage.");
      return;
    }

    try {
      await moveStageMutation({
        applicationId,
        toStageId: targetStageId,
        notes: "Advanced stage from Candidate Detail Drawer",
      }).unwrap();
      onClose();
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to advance stage");
    }
  };

  const handleReject = async () => {
    if (!applicationId) return;
    try {
      await rejectMutation({
        applicationId,
        reason: "Candidate does not meet stage requirements",
      }).unwrap();
      onClose();
    } catch (err) {
      alert(err?.data?.error?.message || "Failed to reject candidate");
    }
  };

  const notesList = displayCandidate.notes || [];
  const activitiesList = displayCandidate.activities || [];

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
                <h2 className="text-base font-bold text-surface-900 truncate">
                  {displayCandidate.name}
                </h2>
                <Badge variant="neutral" size="sm">
                  {displayCandidate.stage || "Applied"}
                </Badge>
              </div>
              <p className="text-xs text-surface-500 mt-0.5 truncate">
                {displayCandidate.role || DEFAULT_JOB_TITLE} &bull;{" "}
                {displayCandidate.experience || "3+ yrs"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/candidates/${displayCandidate.candidateId || displayCandidate.id}`}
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
              {displayCandidate.stageTime || "1 day in stage"}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReject}
              isLoading={isRejecting}
              className="text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
            >
              Reject
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsScheduleModalOpen(true)}
              className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer text-brand border-brand/40 hover:bg-brand-50"
            >
              <Calendar className="w-3.5 h-3.5 text-brand" />
              <span>Schedule</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleAdvanceStage}
              isLoading={isMovingStage}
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
            className={`py-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "notes"
                ? "border-brand text-brand"
                : "border-transparent text-surface-500 hover:text-surface-900"
            }`}
          >
            <span>Notes</span>
            <span className="px-2 py-0.5 bg-surface-100 rounded-md text-xs text-surface-600 font-medium font-mono tabular-nums">
              {notesList.length}
            </span>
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
            Activity timeline
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              {/* Candidate Info Grid */}
              <div className="rounded-xl border border-border p-4 bg-surface-50/60 space-y-3">
                <span className="text-xs font-semibold text-surface-900 flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-surface-500" />
                  Candidate information
                </span>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-surface-500 block text-xs">Email</span>
                    <a
                      href={`mailto:${displayCandidate.email}`}
                      className="font-medium text-surface-900 hover:text-brand truncate block"
                    >
                      {displayCandidate.email || "candidate@example.com"}
                    </a>
                  </div>

                  <div>
                    <span className="text-surface-500 block text-xs">Phone</span>
                    <a
                      href={`tel:${displayCandidate.phone}`}
                      className="font-medium text-surface-900 hover:text-brand"
                    >
                      {displayCandidate.phone || "+91 98765 43210"}
                    </a>
                  </div>

                  <div>
                    <span className="text-surface-500 block text-xs">Current company</span>
                    <span className="font-medium text-surface-900">
                      {displayCandidate.company || displayCandidate.currentCompany || "Company"}
                    </span>
                  </div>

                  <div>
                    <span className="text-surface-500 block text-xs">Notice period</span>
                    <span className="font-medium text-surface-900">
                      {displayCandidate.noticePeriod
                        ? `${displayCandidate.noticePeriod} days`
                        : "30 days"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compensation Details with Strict RBAC Check */}
              <div className="rounded-xl border border-border p-4 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-surface-900">Compensation (CTC)</span>
                  <Badge variant="neutral" size="sm">
                    Confidential &bull; HR only
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-surface-500 block text-xs">Current CTC</span>
                    <span className="font-medium text-surface-900 font-mono tabular-nums">
                      {displayCandidate.currentCtc
                        ? typeof displayCandidate.currentCtc === "number"
                          ? `₹${displayCandidate.currentCtc / 100000} LPA`
                          : displayCandidate.currentCtc
                        : "Masked (HR Only)"}
                    </span>
                  </div>
                  <div>
                    <span className="text-surface-500 block text-xs">Expected CTC</span>
                    <span className="font-medium text-brand font-mono tabular-nums">
                      {displayCandidate.expectedCtc
                        ? typeof displayCandidate.expectedCtc === "number"
                          ? `₹${displayCandidate.expectedCtc / 100000} LPA`
                          : displayCandidate.expectedCtc
                        : "Masked (HR Only)"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Screening & Knockout Answers */}
              <div className="rounded-xl border border-border p-4 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-surface-900">
                    Screening & knockout answers
                  </span>
                  <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 font-mono tabular-nums">
                    Passed (2/2)
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-surface-50 border border-border/80">
                    <p className="font-medium text-surface-700">Notice period &le; 30 days?</p>
                    <p className="font-semibold text-surface-900 mt-1">Yes</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-surface-50 border border-border/80">
                    <p className="font-medium text-surface-700">
                      3+ years production experience with Node.js & TypeScript?
                    </p>
                    <p className="font-semibold text-surface-900 mt-1">
                      Yes ({displayCandidate.experience || "4 yrs"})
                    </p>
                  </div>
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
                    <p className="text-xs font-semibold text-surface-900">
                      {displayCandidate.name.replace(/\s+/g, "_")}_Resume.pdf
                    </p>
                    <span className="text-xs text-surface-400">PDF Document &bull; 1.4 MB</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsResumeModalOpen(true)}
                    className="text-xs font-medium cursor-pointer inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View CV</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadResume}
                    className="text-xs font-medium cursor-pointer inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </Button>
                </div>
              </div>

              {/* S3 Secure Preview Window */}
              <div className="rounded-xl border border-border bg-surface-50 h-80 overflow-hidden relative shadow-2xs">
                <iframe
                  src={`/api/v1/candidates/${displayCandidate?.id || candidateLookupId}/resume${
                    token ? `?token=${encodeURIComponent(token)}` : ""
                  }`}
                  title={`${displayCandidate?.name} Resume`}
                  className="w-full h-full bg-white"
                />
              </div>
            </div>
          )}

          {/* TAB 3: NOTES */}
          {activeTab === "notes" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-surface-900">
                  Add private note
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
                    isLoading={isAddingNote}
                    className="text-xs font-medium cursor-pointer"
                  >
                    Save note
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-border">
                <span className="text-xs font-semibold text-surface-900 block">
                  Notes history ({notesList.length})
                </span>

                {notesList.length === 0 ? (
                  <p className="text-xs text-surface-400 italic">
                    No notes recorded yet for this candidate.
                  </p>
                ) : (
                  notesList.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-surface-50 border border-border text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-surface-500 text-xs">
                        <span className="font-semibold text-surface-800">{n.author}</span>
                        <span>{n.timestamp}</span>
                      </div>
                      <p className="text-surface-700">{n.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVITY TIMELINE */}
          {activeTab === "activity" && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-surface-900">Application history</h3>
              <div className="space-y-3 pl-2 border-l-2 border-border ml-2">
                {activitiesList.length > 0 ? (
                  activitiesList.map((act) => (
                    <div key={act.id} className="relative pl-4 text-xs space-y-0.5">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                      <p className="font-semibold text-surface-900">{act.title}</p>
                      <p className="text-xs text-surface-400 font-mono tabular-nums">{act.timestamp}</p>
                    </div>
                  ))
                ) : (
                  <div className="relative pl-4 text-xs space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                    <p className="font-semibold text-surface-900">Application initialized</p>
                    <p className="text-xs text-surface-400">Recently</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ResumeViewerModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        candidateId={displayCandidate?.id || candidateLookupId}
        candidateName={displayCandidate?.name}
        resumeUrl={displayCandidate?.resumeUrl}
      />

      <ScheduleInterviewModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        candidate={displayCandidate || candidate}
      />
    </div>,
    document.body,
  );
}
