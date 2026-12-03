"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { DEFAULT_JOB_TITLE, STAGE_TRANSITION_MAP } from "@/constants/pipeline.constant";
import { ROUTES } from "@/constants/routes.constant";
import CTCMaskView from "@/features/candidates/components/CTCMaskView";
import ResumeViewerModal from "@/features/candidates/components/ResumeViewerModal";
import ScheduleInterviewModal from "@/features/interviews/components/ScheduleInterviewModal";
import {
  useAddApplicationNoteMutation,
  useGetCandidateByIdQuery,
  useMoveApplicationStageMutation,
  useRejectApplicationMutation,
} from "@/store/api/jobsApi";
import { downloadResumeFile, useResumePreviewUrl } from "@/utils/resumeBlob";
import {
  BadgeIndianRupee,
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

export default function CandidateDetailDrawer({ candidate, stages = [], isOpen, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // overview | resume | notes | activity
  const [noteText, setNoteText] = useState("");
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  const token = useSelector(
    (state) =>
      state.auth?.token ||
      (typeof window !== "undefined" ? localStorage.getItem("ats_auth_token") : ""),
  );

  const candidateLookupId = candidate?.candidateId || candidate?.id;
  const scopedApplicationId = candidate?.candidateId ? candidate?.id : candidate?.applicationId;
  const { data: dbCandidate } = useGetCandidateByIdQuery(
    {
      id: candidateLookupId || "",
      ...(scopedApplicationId ? { applicationId: scopedApplicationId } : {}),
    },
    {
      skip: !isOpen || !candidateLookupId,
    },
  );

  const [addNoteMutation, { isLoading: isAddingNote }] = useAddApplicationNoteMutation();
  const [moveStageMutation, { isLoading: isMovingStage }] = useMoveApplicationStageMutation();
  const [rejectMutation, { isLoading: isRejecting }] = useRejectApplicationMutation();
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const previewCandidateId = dbCandidate?.id || candidateLookupId;
  const {
    previewUrl: resumePreviewUrl,
    isLoading: isResumePreviewLoading,
    error: resumePreviewError,
  } = useResumePreviewUrl(
    previewCandidateId,
    Boolean(isOpen && activeTab === "resume" && previewCandidateId),
    token,
  );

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

  if (!mounted || !isOpen || !candidate) return null;

  // Use rich database data if available, fallback to Kanban card props
  const displayCandidate = {
    ...candidate,
    ...dbCandidate,
  };

  const handleDownloadResume = () => {
    const targetId = displayCandidate?.id || candidateLookupId;
    if (targetId) {
      void downloadResumeFile(targetId, displayCandidate?.name, token);
    }
  };

  const initials = displayCandidate.name
    ? displayCandidate.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "CD";

  const applicationId = scopedApplicationId || displayCandidate.applicationId || candidate.id;

  const handleSaveNote = async () => {
    if (!noteText.trim() || !applicationId) return;
    setActionError("");
    try {
      await addNoteMutation({
        applicationId,
        noteText: noteText.trim(),
        isPrivate: true,
      }).unwrap();
      setNoteText("");
    } catch (err) {
      setActionError(err?.data?.error?.message || "Failed to save note");
    }
  };

  const handleAdvanceStage = async () => {
    if (!applicationId) return;
    setActionError("");

    let targetStageId = null;
    if (stages.length > 0) {
      const currentIdx = stages.findIndex(
        (s) =>
          s.id === displayCandidate.stageId ||
          (s.title || s.name || "").toLowerCase() === (displayCandidate.stage || "").toLowerCase(),
      );
      if (currentIdx !== -1 && currentIdx < stages.length - 1) {
        targetStageId = stages[currentIdx + 1].id;
      }
    } else {
      targetStageId = STAGE_TRANSITION_MAP[displayCandidate.stage];
    }

    if (!targetStageId) {
      setActionError("Candidate is already at the final Offer stage.");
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
      setActionError(err?.data?.error?.message || "Failed to advance stage");
    }
  };

  const handleReject = async () => {
    if (!applicationId) return;
    setActionError("");
    try {
      await rejectMutation({
        applicationId,
        reason: rejectionReason.trim() || "Candidate does not meet stage requirements",
      }).unwrap();
      setShowRejectConfirm(false);
      setRejectionReason("");
      onClose();
    } catch (err) {
      setActionError(err?.data?.error?.message || "Failed to reject candidate");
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
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity border-none cursor-default z-0"
        aria-label="Close candidate details drawer"
      />

      {/* Slide-over Content Drawer */}
      <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-200 animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-sm shrink-0 border border-blue-200">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 truncate tracking-tight">
                  {displayCandidate.name}
                </h2>
                <Badge variant="brand" size="sm">
                  {displayCandidate.stage || "Applied"}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate font-medium">
                {displayCandidate.role || DEFAULT_JOB_TITLE} &bull;{" "}
                {displayCandidate.experience || "3+ yrs"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/candidates/${displayCandidate.candidateId || displayCandidate.id}${
                applicationId ? `?applicationId=${applicationId}` : ""
              }`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-blue-600 transition-colors"
              title="Open full page view"
            >
              <span>Full page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Action Bar (Move Stage / Reject) */}
        <div className="px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Time in stage:</span>
            <strong className="text-slate-900 font-semibold font-mono">
              {displayCandidate.stageTime || "1 day in stage"}
            </strong>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRejectConfirm((prev) => !prev)}
              disabled={isRejecting}
              className="text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200"
            >
              Reject
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsScheduleModalOpen(true)}
              className="text-xs font-semibold inline-flex items-center gap-1 text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Schedule</span>
            </Button>
            {applicationId && (
              <Link href={`${ROUTES.OFFERS}?applicationId=${applicationId}`}>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs font-semibold inline-flex items-center gap-1 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                >
                  <BadgeIndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Offer</span>
                </Button>
              </Link>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={handleAdvanceStage}
              isLoading={isMovingStage}
              className="text-xs font-semibold"
            >
              Advance Stage
            </Button>
          </div>
          {actionError && <p className="mt-2 text-xs text-rose-600 font-medium">{actionError}</p>}
        </div>

        {/* Navigation Tabs */}
        {showRejectConfirm && (
          <div className="px-5 py-3 border-b border-rose-200 bg-rose-50/70 space-y-2">
            <p className="text-xs font-semibold text-rose-900">
              Confirm rejection for {displayCandidate.name}
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Optional rejection reason..."
                className="flex-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowRejectConfirm(false);
                  setRejectionReason("");
                }}
                disabled={isRejecting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleReject}
                isLoading={isRejecting}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                Confirm Reject
              </Button>
            </div>
          </div>
        )}
        <div className="flex items-center gap-6 px-5 border-b border-slate-200 bg-white text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`py-3 font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === "overview"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("resume")}
            className={`py-3 font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === "resume"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Resume
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("notes")}
            className={`py-3 font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "notes"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <span>Notes</span>
            <span className="px-2 py-0.5 bg-slate-100 rounded-md text-xs text-slate-600 font-semibold font-mono tabular-nums">
              {notesList.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`py-3 font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === "activity"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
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
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
                <span className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  Candidate Information
                </span>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block text-xs">Email</span>
                    <a
                      href={`mailto:${displayCandidate.email}`}
                      className="font-medium text-slate-900 hover:text-blue-600 truncate block font-mono"
                    >
                      {displayCandidate.email || "candidate@example.com"}
                    </a>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-xs">Phone</span>
                    <a
                      href={`tel:${displayCandidate.phone}`}
                      className="font-medium text-slate-900 hover:text-blue-600 font-mono"
                    >
                      {displayCandidate.phone || "+91 98765 43210"}
                    </a>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-xs">Current company</span>
                    <span className="font-semibold text-slate-900">
                      {displayCandidate.company || displayCandidate.currentCompany || "Company"}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-xs">Notice period</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {displayCandidate.noticePeriod
                        ? `${displayCandidate.noticePeriod} days`
                        : "30 days"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compensation Details with Strict RBAC Check */}
              <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">Compensation (CTC)</span>
                  <Badge variant="neutral" size="sm">
                    Confidential &bull; HR only
                  </Badge>
                </div>

                <CTCMaskView
                  currentCtc={displayCandidate.currentCtc}
                  expectedCtc={displayCandidate.expectedCtc}
                />
              </div>

              {/* Screening & Knockout Answers */}
              <div className="rounded-xl border border-slate-200 p-4 bg-white space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Screening &amp; knockout answers
                  </span>
                  {Array.isArray(displayCandidate.screeningAnswers) &&
                    displayCandidate.screeningAnswers.length > 0 && (
                      <span className="text-xs text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 font-mono tabular-nums">
                        {displayCandidate.screeningAnswers.length} answered
                      </span>
                    )}
                </div>

                {Array.isArray(displayCandidate.screeningAnswers) &&
                displayCandidate.screeningAnswers.length > 0 ? (
                  <div className="space-y-2 text-xs">
                    {displayCandidate.screeningAnswers.map((ans, idx) => (
                      <div
                        key={ans.id || idx}
                        className={`p-2.5 rounded-lg border ${
                          ans.isKnockoutTriggered
                            ? "bg-amber-50 border-amber-200"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-slate-600">
                            {ans.question || ans.questionText || "Question"}
                          </p>
                          {ans.isKnockoutTriggered && (
                            <span className="shrink-0 text-[11px] font-medium px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              Knockout flagged
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-slate-900 mt-1">{String(ans.answer ?? "—")}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No screening answers recorded for this application.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: RESUME */}
          {activeTab === "resume" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 font-mono">
                      {displayCandidate.name.replace(/\s+/g, "_")}_Resume.pdf
                    </p>
                    <span className="text-[11px] text-slate-400 font-medium">
                      PDF Document &bull; S3 Signed
                    </span>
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
              <div className="rounded-xl border border-slate-200 bg-slate-50 h-80 overflow-hidden relative shadow-2xs">
                {isResumePreviewLoading ? (
                  <div className="flex items-center justify-center h-full text-xs text-slate-500">
                    Loading resume preview...
                  </div>
                ) : resumePreviewError ? (
                  <div className="flex items-center justify-center h-full text-xs text-rose-600">
                    {resumePreviewError}
                  </div>
                ) : resumePreviewUrl ? (
                  <iframe
                    src={resumePreviewUrl}
                    title={`${displayCandidate?.name} Resume`}
                    className="w-full h-full bg-white"
                  />
                ) : null}
              </div>
            </div>
          )}

          {/* TAB 3: NOTES */}
          {activeTab === "notes" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-900">Add private note</label>
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Type an internal note visible to HR and Interviewers only..."
                  className="w-full text-xs rounded-xl border border-slate-200 p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                />
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveNote}
                    isLoading={isAddingNote}
                    className="text-xs font-semibold"
                  >
                    Save note
                  </Button>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <span className="text-xs font-bold text-slate-900 block">
                  Notes history ({notesList.length})
                </span>

                {notesList.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    No notes recorded yet for this candidate.
                  </p>
                ) : (
                  notesList.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-slate-500 text-xs">
                        <span className="font-semibold text-slate-800">{n.author}</span>
                        <span className="font-mono">{n.timestamp}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{n.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 4: ACTIVITY TIMELINE */}
          {activeTab === "activity" && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900">Application history</h3>
              <div className="space-y-3 pl-2 border-l-2 border-slate-200 ml-2">
                {activitiesList.length > 0 ? (
                  activitiesList.map((act) => (
                    <div key={act.id} className="relative pl-4 text-xs space-y-0.5">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                      <p className="font-semibold text-slate-900">{act.title}</p>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {act.timestamp}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="relative pl-4 text-xs space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                    <p className="font-semibold text-slate-900">Application initialized</p>
                    <p className="text-xs text-slate-400">Recently</p>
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
