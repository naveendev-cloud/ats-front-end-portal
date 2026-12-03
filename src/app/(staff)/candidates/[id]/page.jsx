"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CopyIdBadge from "@/components/ui/CopyIdBadge";
import { ROLES } from "@/constants/permissions.constant";
import {
  CANDIDATE_PROFILE_TABS,
  DEFAULT_JOB_ID,
  DEFAULT_JOB_TITLE,
  PIPELINE_STAGES,
} from "@/constants/pipeline.constant";
import { ROUTES } from "@/constants/routes.constant";
import CTCMaskView from "@/features/candidates/components/CTCMaskView";
import ResumeViewerModal from "@/features/candidates/components/ResumeViewerModal";
import ScheduleInterviewModal from "@/features/interviews/components/ScheduleInterviewModal";
import ScorecardModal from "@/features/interviews/components/ScorecardModal";
import {
  useGetApplicationFeedbackQuery,
  useGetInterviewsByApplicationQuery,
} from "@/store/api/interviewsApi";
import {
  useAddApplicationNoteMutation,
  useGenerateInterviewQuestionsMutation,
  useGetCandidateByIdQuery,
  useMoveApplicationStageMutation,
  useRejectApplicationMutation,
  useScoreApplicationMutation,
} from "@/store/api/jobsApi";
import { selectCurrentRole } from "@/store/slices/authSlice";
import { downloadResumeFile, useResumePreviewUrl } from "@/utils/resumeBlob";
import {
  AlertCircle,
  ArrowLeft,
  BadgeIndianRupee,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  Lock,
  Mail,
  Maximize2,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";

export default function CandidateDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const candidateId = params?.id;
  const applicationIdParam = searchParams.get("applicationId") || undefined;

  const [activeTab, setActiveTab] = useState("Overview");
  const [noteText, setNoteText] = useState("");

  // Live Query from MySQL Database via RTK Query
  const {
    data: candidate,
    isLoading,
    error,
    refetch: refetchCandidate,
  } = useGetCandidateByIdQuery(
    {
      id: candidateId,
      ...(applicationIdParam ? { applicationId: applicationIdParam } : {}),
    },
    {
      skip: !candidateId,
    },
  );

  const [addNoteMutation, { isLoading: isAddingNote }] = useAddApplicationNoteMutation();
  const [moveStageMutation, { isLoading: isMovingStage }] = useMoveApplicationStageMutation();
  const [rejectMutation, { isLoading: isRejecting }] = useRejectApplicationMutation();
  const [scoreApplicationMutation, { isLoading: isScoring }] = useScoreApplicationMutation();
  const [generateQuestionsMutation, { isLoading: isGeneratingQuestions }] =
    useGenerateInterviewQuestionsMutation();
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [questionsError, setQuestionsError] = useState("");
  const [actionFeedback, setActionFeedback] = useState(null);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [pendingStageTarget, setPendingStageTarget] = useState(null);
  const [stageMoveNote, setStageMoveNote] = useState("");
  const currentRole = useSelector(selectCurrentRole) || ROLES.INTERVIEWER;
  const canRunAiScore = currentRole === ROLES.ADMIN || currentRole === ROLES.HR;

  // Interviews State & RTK Queries
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [activeScorecardInterview, setActiveScorecardInterview] = useState(null);

  const { data: interviewsList = [], refetch: refetchInterviews } =
    useGetInterviewsByApplicationQuery(candidate?.applicationId, {
      skip: !candidate?.applicationId,
    });
  const { data: scorecardsList = [], refetch: refetchScorecards } = useGetApplicationFeedbackQuery(
    candidate?.applicationId,
    {
      skip: !candidate?.applicationId,
    },
  );

  // Resume State & Handler
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const token = useSelector(
    (state) =>
      state.auth?.token ||
      (typeof window !== "undefined" ? localStorage.getItem("ats_auth_token") : ""),
  );

  const {
    previewUrl: resumePreviewUrl,
    isLoading: isResumePreviewLoading,
    error: resumePreviewError,
  } = useResumePreviewUrl(candidate?.id, Boolean(activeTab === "resume" && candidate?.id), token);

  const handleDownloadResume = () => {
    if (!candidate?.id) return;
    void downloadResumeFile(candidate.id, candidate.name, token);
  };

  const handleConfirmReject = async () => {
    if (!candidate?.applicationId) return;
    try {
      await rejectMutation({
        applicationId: candidate.applicationId,
        reason: rejectionReason.trim() || "Rejected from Candidate Profile",
      }).unwrap();
      setIsRejectModalOpen(false);
      setRejectionReason("");
      setActionFeedback({ type: "success", message: "Candidate application rejected." });
      refetchCandidate();
    } catch (err) {
      setActionFeedback({
        type: "error",
        message: err?.data?.error?.message || "Failed to reject candidate.",
      });
    }
  };

  const handleSaveNote = async () => {
    if (!noteText.trim() || !candidate?.applicationId) return;
    try {
      await addNoteMutation({
        applicationId: candidate.applicationId,
        noteText: noteText.trim(),
        isPrivate: true,
      }).unwrap();
      setNoteText("");
    } catch (err) {
      setActionFeedback({
        type: "error",
        message: err?.data?.error?.message || "Failed to save note",
      });
    }
  };

  const handleMoveStage = async (targetStageId, customNotes) => {
    if (!candidate?.applicationId) return;
    try {
      await moveStageMutation({
        applicationId: candidate.applicationId,
        toStageId: targetStageId,
        notes: customNotes?.trim() || "Stage advanced from Candidate Profile page",
      }).unwrap();
      setPendingStageTarget(null);
      setStageMoveNote("");
    } catch (err) {
      setActionFeedback({
        type: "error",
        message: err?.data?.error?.message || "Failed to advance stage.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-bold text-slate-900">Candidate Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          The requested candidate record does not exist in the database.
        </p>
        <Link
          href={ROUTES.JOBS}
          className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Jobs
        </Link>
      </div>
    );
  }

  const initials = candidate.name
    ? candidate.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CD";

  const tabs = CANDIDATE_PROFILE_TABS;
  const stages = PIPELINE_STAGES;

  const currentStageIndex = stages.findIndex(
    (s) => s.label.toLowerCase() === (candidate.stage || "").toLowerCase(),
  );

  const notesList = candidate.notes || [];
  const activitiesList = candidate.activities || [];

  return (
    <div className="space-y-6">
      {/* Clean Breadcrumb Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-medium"
        >
          <Link href={ROUTES.JOBS} className="hover:text-blue-600 transition-colors text-slate-500">
            Jobs &amp; Pipelines
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <Link
            href={`/jobs?jobId=${candidate.jobId || DEFAULT_JOB_ID}`}
            className="hover:text-blue-600 transition-colors text-slate-500"
          >
            {candidate.role || DEFAULT_JOB_TITLE}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          <span className="text-slate-900 font-bold">{candidate.name}</span>
        </nav>

        <Link
          href={`/jobs?jobId=${candidate.jobId || DEFAULT_JOB_ID}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Pipeline
        </Link>
      </div>

      {/* Candidate Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center text-sm shrink-0 shadow-xs">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 leading-tight">
              {candidate.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1 font-medium">
              <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-200/60 font-mono">
                {candidate.role || DEFAULT_JOB_TITLE}
              </span>
              <CopyIdBadge id={candidate.id} label="Cand" />
              <span>&bull;</span>
              <span>{candidate.experience || "4 yrs"}</span>
              <span>&bull;</span>
              <span>Applied recently</span>
            </div>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            disabled={!candidate.applicationId || isRejecting}
            onClick={() => setIsRejectModalOpen(true)}
            className="text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
          >
            {isRejecting ? "Rejecting..." : "Reject Candidate"}
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={() => setIsScheduleModalOpen(true)}
            className="text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>Schedule Interview</span>
          </Button>

          {candidate.applicationId && (
            <Link href={`${ROUTES.OFFERS}?applicationId=${candidate.applicationId}`}>
              <Button
                variant="outline"
                size="md"
                className="text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer text-emerald-700 border-emerald-200 hover:bg-emerald-50"
              >
                <BadgeIndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                <span>Offer</span>
              </Button>
            </Link>
          )}

          <Button
            variant="primary"
            size="md"
            disabled={currentStageIndex >= stages.length - 1 || isMovingStage}
            onClick={() => {
              const nextStage = stages[currentStageIndex + 1];
              if (nextStage) handleMoveStage(nextStage.id);
            }}
            className="text-xs font-semibold"
          >
            Advance to Next Stage
          </Button>
        </div>
      </div>

      {/* Pipeline Stage Visual Progression Tracker */}
      <Card className="p-4 border border-slate-200 bg-white rounded-xl shadow-2xs">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {stages.map((st, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;

            return (
              <button
                type="button"
                key={st.id}
                disabled={isCurrent || isMovingStage}
                onClick={() => {
                  setStageMoveNote("");
                  setPendingStageTarget({
                    id: st.id,
                    label: st.label,
                    isBackward: idx < currentStageIndex,
                    isSkip: idx > currentStageIndex + 1,
                  });
                }}
                className={`flex-1 min-w-[120px] p-2.5 rounded-lg border text-center transition-colors ${
                  isCurrent
                    ? "border-blue-600 bg-blue-50 text-blue-700 font-bold shadow-xs cursor-default"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold hover:border-emerald-300 cursor-pointer"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 font-medium cursor-pointer"
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs">
                  {isCompleted && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                  <span>{st.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-6 text-xs font-semibold">
        {tabs.map((tab) => {
          let badgeCount = null;
          if (tab === "Interviews") badgeCount = interviewsList.length;
          if (tab === "Notes") badgeCount = notesList.length;
          if (tab === "Activity") badgeCount = activitiesList.length;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === tab
                  ? "border-blue-600 text-blue-700 font-bold"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>{tab}</span>
              {badgeCount !== null && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-md font-mono tabular-nums ${
                    activeTab === tab
                      ? "bg-blue-50 text-blue-700 font-semibold border border-blue-200"
                      : "bg-slate-100 text-slate-600 font-medium border border-slate-200"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === "Overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (col-span-2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Phase 2 AI Resume Match & Parsed Profile Card */}
            <Card className="p-5 border border-slate-200 bg-white rounded-xl space-y-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    AI Match &amp; Resume Insights
                  </h3>
                  {candidate.aiMatchScore !== null && candidate.aiMatchScore !== undefined && (
                    <Badge
                      variant={
                        candidate.aiMatchScore >= 75
                          ? "success"
                          : candidate.aiMatchScore >= 50
                            ? "brand"
                            : "default"
                      }
                    >
                      {candidate.aiMatchScore}% Match
                    </Badge>
                  )}
                </div>

                {canRunAiScore && candidate.applicationId && (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isScoring}
                    onClick={async () => {
                      try {
                        await scoreApplicationMutation(candidate.applicationId).unwrap();
                        refetchCandidate();
                      } catch (err) {
                        setActionFeedback({
                          type: "error",
                          message: err?.data?.error?.message || "Failed to score application",
                        });
                      }
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" />
                    {isScoring
                      ? "Scoring..."
                      : candidate.aiMatchScore != null
                        ? "Re-score AI"
                        : "Run AI Score"}
                  </Button>
                )}
              </div>

              {candidate.aiMatchReasons ? (
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      Recommendation:{" "}
                      <strong className="text-slate-900">
                        {candidate.aiMatchReasons.recommendation || "Evaluated"}
                      </strong>
                    </span>
                    {candidate.aiMatchReasons.experienceFit && (
                      <span>
                        Experience Fit:{" "}
                        <strong className="text-slate-900">
                          {candidate.aiMatchReasons.experienceFit}
                        </strong>
                      </span>
                    )}
                  </div>
                  {Array.isArray(candidate.aiMatchReasons.matchedSkills) &&
                    candidate.aiMatchReasons.matchedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {candidate.aiMatchReasons.matchedSkills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[11px]"
                          >
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  {Array.isArray(candidate.aiMatchReasons.missingMustHave) &&
                    candidate.aiMatchReasons.missingMustHave.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {candidate.aiMatchReasons.missingMustHave.map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[11px]"
                          >
                            Missing: {sk}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  AI score not generated yet. Click &ldquo;Run AI Score&rdquo; to parse resume text
                  and compute job match.
                </p>
              )}
            </Card>

            {/* Upcoming Assessment Interview Highlight Banner */}
            {candidate.upcomingInterview ? (
              <Card className="p-5 border border-blue-600/30 bg-brand-50/20 rounded-xl space-y-3 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="brand" size="md">
                      Round {candidate.upcomingInterview.round}
                    </Badge>
                    <h3 className="text-sm font-bold text-slate-900">
                      {candidate.upcomingInterview.title}
                    </h3>
                    <Badge variant="accent" size="sm">
                      {candidate.upcomingInterview.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {candidate.upcomingInterview.meetingLink && (
                      <a
                        href={candidate.upcomingInterview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-2xs"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Meeting</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab("Interviews")}
                      className="text-xs text-blue-600 font-semibold hover:underline px-2 py-1 cursor-pointer"
                    >
                      View Details &rarr;
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1 border-t border-blue-600/10">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>
                      {new Date(candidate.upcomingInterview.scheduledAt).toLocaleDateString(
                        "en-IN",
                        {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}{" "}
                      ({candidate.upcomingInterview.durationMinutes} mins)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>
                      Panel:{" "}
                      {candidate.upcomingInterview.panelMembers?.map((p) => p.name).join(", ") ||
                        "Assigned Staff"}
                    </span>
                  </div>
                </div>
              </Card>
            ) : null}

            {/* Card: Basic & Professional Info */}
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                Candidate information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block text-xs">Email address</span>
                  <a
                    href={`mailto:${candidate.email}`}
                    className="font-medium text-slate-900 hover:text-blue-600"
                  >
                    {candidate.email}
                  </a>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs">Phone number</span>
                  <a
                    href={`tel:${candidate.phone}`}
                    className="font-medium text-slate-900 hover:text-blue-600"
                  >
                    {candidate.phone}
                  </a>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs">Current organization</span>
                  <span className="font-semibold text-slate-900">{candidate.currentCompany}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs">Notice period</span>
                  <span className="font-semibold text-slate-900">{candidate.noticePeriod}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs">Total experience</span>
                  <span className="font-semibold text-slate-900">{candidate.experience}</span>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs mb-1">
                    Current &amp; expected CTC
                  </span>
                  <CTCMaskView
                    currentCtc={candidate.currentCtc}
                    expectedCtc={candidate.expectedCtc}
                  />
                </div>
              </div>
            </Card>

            {/* Card: Screening Questions & Knockout Verification */}
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-slate-500" />
                  Screening answers
                </h2>
                {Array.isArray(candidate.screeningAnswers) &&
                  candidate.screeningAnswers.length > 0 && (
                    <span className="text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                      {candidate.screeningAnswers.length} answered
                    </span>
                  )}
              </div>

              {Array.isArray(candidate.screeningAnswers) &&
              candidate.screeningAnswers.length > 0 ? (
                <div className="space-y-3 text-xs">
                  {candidate.screeningAnswers.map((ans, idx) => (
                    <div
                      key={ans.id || idx}
                      className={`p-3 rounded-lg border ${
                        ans.isKnockoutTriggered
                          ? "bg-amber-50 border-amber-200"
                          : "bg-slate-50 border-slate-200/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-slate-600 font-medium">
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
            </Card>
          </div>

          {/* Right Column (col-span-1) */}
          <div className="space-y-6">
            {/* Card: Resume preview shortcut */}
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-3.5">
              <h2 className="text-base font-semibold text-slate-900">Candidate resume</h2>
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(true)}
                className="w-full border border-dashed border-slate-200/80 rounded-xl h-44 bg-slate-50/50 flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:bg-slate-100/60 transition-colors group"
                title="Click to preview resume in modal"
              >
                <FileText className="w-8 h-8 text-slate-400 group-hover:text-blue-600 transition-colors mb-2" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                  {candidate.name.replace(/\s+/g, "_")}_Resume.pdf
                </span>
                <span className="text-xs text-slate-400 mt-0.5">Click to view in modal</span>
              </button>
              <div className="flex items-center gap-2 pt-1 text-xs">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsResumeModalOpen(true)}
                  className="flex-1 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View CV</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownloadResume}
                  className="flex-1 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </Button>
              </div>
            </Card>

            {/* Card: Recent Timeline snapshot */}
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent activity</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("Activity")}
                  className="text-xs text-blue-600 font-medium hover:underline"
                >
                  View all
                </button>
              </div>
              <div className="space-y-3 text-xs pl-2 border-l-2 border-slate-200/80 ml-2">
                {activitiesList.slice(0, 3).map((act) => (
                  <div key={act.id} className="relative pl-4 space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                    <p className="text-slate-900 font-medium">{act.title}</p>
                    <p className="text-xs text-slate-400 font-mono tabular-nums">{act.timestamp}</p>
                  </div>
                ))}
                {activitiesList.length === 0 && (
                  <div className="relative pl-4 space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                    <p className="text-slate-900 font-medium">Application received</p>
                    <p className="text-xs text-slate-400">Recently</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: RESUME */}
      {/* ========================================================================= */}
      {activeTab === "Resume" && (
        <div className="space-y-6">
          {/* Resume Header & Actions Bar */}
          <Card className="p-6 border border-slate-200/80 rounded-xl bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-600-200">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {candidate.name.replace(/\s+/g, "_")}_Resume.pdf
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                  <span>PDF &bull; 1.4 MB</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Private S3 Presigned Document
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsResumeModalOpen(true)}
                className="text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View CV in Modal</span>
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={handleDownloadResume}
                className="text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Resume</span>
              </Button>
            </div>
          </Card>

          {/* Embedded Inline Resume Viewer Card */}
          <Card className="p-5 border border-slate-200/80 rounded-xl bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Document Viewer</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsResumeModalOpen(true)}
                  className="text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Fullscreen Modal</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownloadResume}
                  className="text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </Button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50">
              {isResumePreviewLoading ? (
                <div className="flex items-center justify-center h-[620px] text-xs text-slate-500">
                  Loading resume preview...
                </div>
              ) : resumePreviewError ? (
                <div className="flex items-center justify-center h-[620px] text-xs text-rose-600">
                  {resumePreviewError}
                </div>
              ) : resumePreviewUrl ? (
                <iframe
                  src={resumePreviewUrl}
                  title={`${candidate.name} Resume`}
                  className="w-full h-[620px] bg-white"
                />
              ) : null}
            </div>
          </Card>

          {/* Extracted Skills & Core Competencies */}
          <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-3.5">
            <h3 className="text-sm font-bold text-slate-900">
              Extracted Technical Skills &amp; Tools
            </h3>
            {Array.isArray(candidate.parsedData?.skills) &&
            candidate.parsedData.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {candidate.parsedData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium border border-slate-200/80"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No parsed skills available yet. Run AI Scoring to extract resume skills.
              </p>
            )}
          </Card>

          {/* Extracted Professional Experience & Education */}
          <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Parsed experience summary</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Structured resume content extracted from uploaded candidate document
              </p>
            </div>

            {candidate.parsedData?.summary ||
            (Array.isArray(candidate.parsedData?.roles) && candidate.parsedData.roles.length > 0) ||
            (Array.isArray(candidate.parsedData?.education) &&
              candidate.parsedData.education.length > 0) ? (
              <div className="space-y-4">
                {candidate.parsedData?.summary && (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                    {candidate.parsedData.summary}
                  </p>
                )}
                {Array.isArray(candidate.parsedData?.roles) &&
                  candidate.parsedData.roles.map((role, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
                    >
                      <h4 className="text-xs font-semibold text-slate-900">
                        {role.title || "Role"} {role.company ? `• ${role.company}` : ""}
                      </h4>
                      {role.duration && (
                        <span className="text-xs text-slate-500">{role.duration}</span>
                      )}
                    </div>
                  ))}
                {Array.isArray(candidate.parsedData?.education) &&
                  candidate.parsedData.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <h4 className="text-xs font-semibold text-slate-900">{edu}</h4>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No parsed experience or education available yet.
              </p>
            )}
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: INTERVIEWS */}
      {/* ========================================================================= */}
      {activeTab === "Interviews" && (
        <div className="space-y-6">
          {/* Header Action Card */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Scheduled Assessment Rounds ({interviewsList.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage upcoming interview rounds, video meeting rooms, and evaluator scorecards.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsScheduleModalOpen(true)}
              className="font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Schedule Interview Round
            </Button>
          </div>

          {/* Active / Scheduled Interviews List */}
          {interviewsList.length > 0 ? (
            <div className="space-y-4">
              {interviewsList.map((item) => {
                const formattedTime = new Date(item.scheduledAt).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <Card
                    key={item.id}
                    className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="brand" size="md">
                          Round {item.round}
                        </Badge>
                        <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                        <Badge
                          variant={
                            item.status === "completed"
                              ? "accent"
                              : item.status === "cancelled"
                                ? "neutral"
                                : "brand"
                          }
                          size="sm"
                        >
                          {item.status.toUpperCase()}
                        </Badge>
                      </div>
                      <span className="text-xs text-slate-400">
                        Duration: <strong>{item.durationMinutes} mins</strong>
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-blue-600" />
                          Scheduled date & time
                        </span>
                        <span className="font-semibold text-slate-900 mt-1 block">
                          {formattedTime}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 block text-xs flex items-center gap-1">
                          <User className="w-3 h-3 text-blue-600" />
                          Assigned interview panel
                        </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.panelMembers?.length > 0 ? (
                            item.panelMembers.map((p) => (
                              <Badge key={p.id} variant="neutral" size="sm">
                                {p.name} ({p.role})
                              </Badge>
                            ))
                          ) : (
                            <span className="text-slate-400">No panelist assigned</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-slate-400 block text-xs flex items-center gap-1">
                          <Video className="w-3 h-3 text-blue-600" />
                          Meeting link
                        </span>
                        {item.meetingLink ? (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 mt-1"
                          >
                            <span>Google Meet</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-slate-400 mt-1 block">In-person meeting</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-slate-500">
                        Evaluations:{" "}
                        <strong>{item.feedbackList?.length || 0} Scorecard(s) submitted</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        {item.meetingLink && (
                          <a
                            href={item.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 font-semibold transition-colors"
                          >
                            <Video className="w-3.5 h-3.5 text-blue-600" />
                            Join Call
                          </a>
                        )}
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            setActiveScorecardInterview({
                              id: item.id,
                              candidateName: candidate.name,
                              title: item.title,
                            })
                          }
                          className="text-xs font-semibold"
                        >
                          <Star className="w-3.5 h-3.5 mr-1" />
                          Submit Scorecard
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-8 border border-slate-200/80 rounded-xl bg-white text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-blue-600 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                No Interview Rounds Scheduled Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Schedule a technical, coding, or HR interview round with auto-generated meeting
                rooms and panel members.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsScheduleModalOpen(true)}
                className="mt-2"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Schedule First Round
              </Button>
            </Card>
          )}

          {/* AI Interview Questions Generator */}
          {candidate.applicationId && (
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Suggested Interview Questions
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tailored to {candidate.role || "this role"} and the candidate&apos;s resume
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={isGeneratingQuestions}
                  onClick={async () => {
                    setQuestionsError("");
                    try {
                      const res = await generateQuestionsMutation({
                        applicationId: candidate.applicationId,
                        round: candidate.stage || "Technical",
                      }).unwrap();
                      setGeneratedQuestions(res?.questions || []);
                    } catch (err) {
                      setQuestionsError(
                        err?.data?.error?.message || "Failed to generate interview questions.",
                      );
                    }
                  }}
                >
                  {isGeneratingQuestions ? "Generating..." : "Generate Questions"}
                </Button>
              </div>

              {questionsError && <p className="text-xs text-rose-600">{questionsError}</p>}

              {generatedQuestions.length > 0 && (
                <div className="space-y-2.5 text-xs">
                  {generatedQuestions.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-blue-700">{q.focusArea}</span>
                        <span className="font-mono text-[11px] text-slate-500 uppercase">
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-900">{q.question}</p>
                      <p className="text-slate-600">Look for: {q.expectedSignal}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Submitted Scorecards Section */}
          {scorecardsList.length > 0 && (
            <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>Submitted Scorecard Evaluations ({scorecardsList.length})</span>
              </h3>

              <div className="space-y-3">
                {scorecardsList.map((fb) => (
                  <div
                    key={fb.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {fb.user?.name || "Evaluator"}
                        </span>
                        <Badge variant="neutral" size="sm">
                          {fb.user?.role}
                        </Badge>
                        <Badge
                          variant={
                            fb.recommendation === "strong_hire"
                              ? "accent"
                              : fb.recommendation === "hire"
                                ? "brand"
                                : fb.recommendation === "hold"
                                  ? "warning"
                                  : "neutral"
                          }
                          size="sm"
                        >
                          {fb.recommendation?.replace("_", " ").toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= fb.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{fb.comments}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: NOTES */}
      {/* ========================================================================= */}
      {activeTab === "Notes" && (
        <div className="space-y-6">
          {/* Card: Add New Note */}
          <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-600" />
                  Add Internal Candidate Note
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Private notes visible exclusively to HR and hiring managers
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                Confidential
              </Badge>
            </div>

            <div className="space-y-3">
              <textarea
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write an internal assessment, interview remarks, or background check notes..."
                className="w-full rounded-xl border border-slate-200/80 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
              />
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  className="text-xs font-semibold cursor-pointer"
                  onClick={handleSaveNote}
                  isLoading={isAddingNote}
                >
                  Save Note
                </Button>
              </div>
            </div>
          </Card>

          {/* Card: Notes List */}
          <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Note History ({notesList.length})</h3>

            {notesList.length > 0 ? (
              <div className="space-y-3">
                {notesList.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between text-slate-500 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{n.author}</span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Lock className="w-3 h-3" />
                          Private
                        </span>
                      </div>
                      <span className="font-mono tabular-nums">{n.timestamp}</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">{n.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No internal notes recorded yet. Add the first note above.
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: ACTIVITY TIMELINE */}
      {/* ========================================================================= */}
      {activeTab === "Activity" && (
        <Card className="p-6 border border-slate-200/80 rounded-xl bg-white space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              Application activity timeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Append-only chronological audit log of all events and stage movements
            </p>
          </div>

          <div className="pt-2 pl-3 border-l-2 border-slate-200/80 ml-3 space-y-6 text-xs">
            {activitiesList.map((act) => (
              <div key={act.id} className="relative pl-5 space-y-1">
                <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-brand ring-4 ring-white" />
                <div className="flex items-center justify-between">
                  <p className="text-slate-900 font-semibold">{act.title}</p>
                  <span className="text-xs text-slate-400 font-mono tabular-nums">
                    {act.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Recorded by <strong>{act.author || "Admin Lead"}</strong>
                </p>
              </div>
            ))}

            {/* Default initial event */}
            <div className="relative pl-5 space-y-1">
              <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-white" />
              <div className="flex items-center justify-between">
                <p className="text-slate-900 font-semibold">Candidate application submitted</p>
                <span className="text-xs text-slate-400">Initial event</span>
              </div>
              <p className="text-xs text-slate-500">
                Applied to <strong>{candidate.role || "Senior Node.js developer"}</strong> via
                LinkedIn Jobs
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Schedule Interview Modal */}
      <ScheduleInterviewModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        candidate={candidate}
        onSuccess={() => {
          refetchCandidate();
          refetchInterviews();
          refetchScorecards();
          setActiveTab("Interviews");
        }}
      />

      {/* Submit Scorecard Modal */}
      <ScorecardModal
        isOpen={!!activeScorecardInterview}
        onClose={() => setActiveScorecardInterview(null)}
        interview={activeScorecardInterview}
        onSuccess={() => {
          refetchInterviews();
          refetchScorecards();
        }}
      />

      {/* Resume Viewer Modal */}
      <ResumeViewerModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        candidateId={candidate?.id}
        candidateName={candidate?.name}
        resumeUrl={candidate?.resumeUrl}
      />

      {pendingStageTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Move candidate to {pendingStageTarget.label}?
            </h3>
            <p className="text-xs text-slate-600">
              {pendingStageTarget.isBackward
                ? "This will move the candidate backward to an earlier stage and log an entry in stage history."
                : pendingStageTarget.isSkip
                  ? "This will skip intermediate stages and log an entry in stage history."
                  : "This will update the candidate's current pipeline stage."}
            </p>
            <textarea
              rows={2}
              value={stageMoveNote}
              onChange={(e) => setStageMoveNote(e.target.value)}
              placeholder="Optional note for stage history..."
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPendingStageTarget(null)}
                disabled={isMovingStage}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleMoveStage(pendingStageTarget.id, stageMoveNote)}
                disabled={isMovingStage}
              >
                {isMovingStage ? "Moving..." : "Confirm Move"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Reject Candidate Application</h3>
            <p className="text-xs text-slate-600">
              Provide a rejection reason for {candidate.name}&apos;s application.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Optional rejection reason..."
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-400"
            />
            {actionFeedback?.type === "error" && (
              <p className="text-xs text-rose-600">{actionFeedback.message}</p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRejectModalOpen(false)}
                disabled={isRejecting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmReject}
                disabled={isRejecting}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {isRejecting ? "Rejecting..." : "Confirm Reject"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
