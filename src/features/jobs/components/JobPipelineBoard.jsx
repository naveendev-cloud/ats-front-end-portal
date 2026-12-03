"use client";

import Button from "@/components/ui/Button";
import { DEFAULT_DEPARTMENT, DEFAULT_JOB_TITLE } from "@/constants/pipeline.constant";
import CandidateDetailDrawer from "@/features/jobs/components/CandidateDetailDrawer";
import JobDetailsView from "@/features/jobs/components/JobDetailsView";
import { useScoreJobApplicationsMutation } from "@/store/api/jobsApi";
import {
  Archive,
  ArrowLeft,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function JobPipelineBoard({
  activeJob,
  fullJob,
  initialTab = "pipeline",
  pipeline,
  onBack,
  onOpenAddCandidate,
  onOpenArchiveJob,
  onRefetchJob,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [candidateSearch, setCandidateSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [showFilter, setShowFilter] = useState("all");
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [bulkScoreStatus, setBulkScoreStatus] = useState("");
  const [scoreJobAppsMutation, { isLoading: isBulkScoring }] = useScoreJobApplicationsMutation();

  const handleBulkAiScore = async () => {
    if (!activeJob?.id) return;
    setBulkScoreStatus("");
    try {
      const res = await scoreJobAppsMutation({ jobId: activeJob.id }).unwrap();
      const total = res?.data?.total ?? 0;
      const scored = res?.data?.scoredCount ?? 0;
      setBulkScoreStatus(
        total === 0
          ? "All active applicants already scored."
          : `Scored ${scored}/${total} applicants.`,
      );
      onRefetchJob?.();
    } catch (err) {
      setBulkScoreStatus(err?.data?.error?.message || "Bulk AI scoring failed.");
    }
  };

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Expanded columns state (e.g. { applied: true })
  const [expandedStages, setExpandedStages] = useState({});

  // Active candidate selected for Drawer View
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Toggle show more/fewer for a stage column
  const toggleStageExpand = (stageId) => {
    setExpandedStages((prev) => ({
      ...prev,
      [stageId]: !prev[stageId],
    }));
  };

  // Copy careers link
  const handleCopyJobLink = () => {
    const link = `${window.location.origin}/careers?job=${activeJob?.slug || activeJob?.id}`;
    navigator.clipboard.writeText(link);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  // Stage color indicator dots mapping
  const stageDots = {
    applied: "bg-blue-600",
    screening: "bg-sky-500",
    interview: "bg-indigo-600",
    offered: "bg-amber-500",
    hired: "bg-emerald-600",
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Job Metadata */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all jobs
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Requisition:</span>
          <span className="font-semibold text-slate-900 font-mono">{activeJob?.id}</span>
          {activeJob?.status === "Archived" ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span className="text-amber-700 font-semibold text-[11px] bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                <Archive className="w-3 h-3" />
                Archived
              </span>
            </>
          ) : (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-emerald-700 font-semibold text-[11px] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                Published
              </span>
            </>
          )}
        </div>
      </div>

      {/* Archived Job Notice Banner */}
      {activeJob?.status === "Archived" && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <Archive className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
              <span>This Job Requisition is Archived</span>
            </h4>
            <p className="text-xs text-amber-900/90 mt-1">
              <strong>Archive Reason:</strong>{" "}
              {activeJob.archiveReason || fullJob?.archiveReason || "Position filled / canceled"}
            </p>
            <p className="text-[11px] text-amber-800/80 mt-1">
              This job is unpublished and no longer accepts candidate applications from the public
              careers site. All existing pipeline cards and notes remain accessible for your
              records.
            </p>
          </div>
        </div>
      )}

      {/* Requisition Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {activeJob?.title || DEFAULT_JOB_TITLE}
          </h1>
          <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-2 font-medium">
            <span className="text-blue-700 font-semibold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              {activeJob?.category || DEFAULT_DEPARTMENT}
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>{activeJob?.location || "Remote"}</span>
            <span className="text-slate-300">&bull;</span>
            <span>{activeJob?.openings || 2} Openings</span>
            <span className="text-slate-300">&bull;</span>
            <span className="font-mono text-slate-800 font-semibold">
              {activeJob?.activeCandidates || 21} Active Candidates
            </span>
            {(activeJob?.owner || fullJob?.owner) && (
              <>
                <span className="text-slate-300">&bull;</span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    Created by:{" "}
                    <strong className="text-slate-900 font-semibold">
                      {(activeJob?.owner || fullJob?.owner)?.name ||
                        (activeJob?.owner || fullJob?.owner)?.email}
                    </strong>
                  </span>
                  <span className="text-[10px] font-mono uppercase bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.2 rounded font-semibold ml-0.5">
                    {(activeJob?.owner || fullJob?.owner)?.role}
                  </span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="md"
              onClick={handleBulkAiScore}
              isLoading={isBulkScoring}
              className="text-xs font-medium text-blue-700 border-blue-200 hover:bg-blue-50 cursor-pointer"
              title="Score all unscored active applicants using AI"
            >
              {isBulkScoring ? "Scoring..." : "AI Score All"}
            </Button>

            {activeJob?.status !== "Archived" && (
              <Button
                variant="outline"
                size="md"
                onClick={() => onOpenArchiveJob?.(activeJob)}
                className="text-xs font-semibold text-slate-700 border-slate-200 hover:text-amber-800 hover:border-amber-300 hover:bg-amber-50 cursor-pointer shadow-2xs"
                title="Archive this job requisition with an explicit reason"
              >
                <Archive className="w-3.5 h-3.5 mr-1 text-amber-600" />
                Archive Job
              </Button>
            )}

            <Button
              variant="outline"
              size="md"
              onClick={handleCopyJobLink}
              className="text-xs font-semibold text-slate-700 border-slate-200 shadow-2xs"
            >
              {copyFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1 text-slate-500" />
                  Copy public link
                </>
              )}
            </Button>

            <Button
              variant={activeTab === "details" ? "primary" : "outline"}
              size="md"
              onClick={() => setActiveTab(activeTab === "pipeline" ? "details" : "pipeline")}
              className="text-xs font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
              {activeTab === "pipeline" ? "Job details & questions" : "View pipeline"}
            </Button>

            <Button
              variant="primary"
              size="md"
              onClick={onOpenAddCandidate}
              className="text-xs font-semibold shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5 mr-1" />
              Add candidate
            </Button>
          </div>
          {bulkScoreStatus && (
            <span className="text-xs font-medium text-slate-600">{bulkScoreStatus}</span>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("pipeline")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "pipeline"
              ? "border-blue-600 text-blue-700 bg-white font-bold rounded-t-lg border-t border-x border-slate-200 shadow-2xs"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <Users className="w-3.5 h-3.5 text-blue-600" />
          Pipeline Board
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono tabular-nums border border-slate-200">
            {activeJob?.activeCandidates ?? 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("details")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "details"
              ? "border-blue-600 text-blue-700 bg-white font-bold rounded-t-lg border-t border-x border-slate-200 shadow-2xs"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Requisition Specs &amp; Screening
          {fullJob?.screeningQuestions && fullJob.screeningQuestions.length > 0 && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200 font-mono">
              {fullJob.screeningQuestions.length} questions
            </span>
          )}
        </button>
      </div>

      {activeTab === "details" ? (
        <JobDetailsView
          job={fullJob || activeJob}
          onBack={() => setActiveTab("pipeline")}
          onSaved={onRefetchJob}
        />
      ) : (
        <>
          {/* Filter Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="md:col-span-6">
              <input
                type="text"
                placeholder="Search candidates by name, company, or skills..."
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors font-medium"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 cursor-pointer font-medium transition-colors"
              >
                <option value="all">All Sources</option>
                <option value="linkedin">LinkedIn</option>
                <option value="referral">Referral</option>
                <option value="naukri">Naukri</option>
                <option value="careers">Careers portal</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={showFilter}
                onChange={(e) => setShowFilter(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 cursor-pointer font-medium transition-colors"
              >
                <option value="all">All Candidates</option>
                <option value="action_needed">Action needed</option>
                <option value="interview_scheduled">Interview scheduled</option>
              </select>
            </div>
          </div>

          {/* Kanban Pipeline Columns 5-Column Grid with Distinct Slate-Track Background */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-start">
            {pipeline.map((col) => {
              // Filter candidate cards based on search and source
              const colCards = col.cards || [];
              const filteredCards = colCards.filter((card) => {
                const cardMeta = card.meta || `${card.experience || ""} · ${card.source || ""}`;
                const matchesSearch =
                  card.name.toLowerCase().includes(candidateSearch.toLowerCase()) ||
                  cardMeta.toLowerCase().includes(candidateSearch.toLowerCase());
                const matchesSource =
                  sourceFilter === "all" ||
                  cardMeta.toLowerCase().includes(sourceFilter.toLowerCase());
                return matchesSearch && matchesSource;
              });

              const isExpanded = Boolean(expandedStages[col.id]);
              const visibleCards = isExpanded ? filteredCards : filteredCards.slice(0, 3);
              const hiddenCount = filteredCards.length - 3;
              const dotColor = stageDots[col.id] || "bg-blue-600";

              return (
                <div
                  key={col.id}
                  className="rounded-xl bg-slate-200/70 border border-slate-300/80 p-3 flex flex-col shadow-2xs"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-300/70">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      <span className="text-xs font-bold text-slate-900 tracking-tight">
                        {col.name || col.title}
                      </span>
                    </div>
                    <span className="bg-white text-slate-800 text-xs font-bold px-2 py-0.5 rounded-md border border-slate-200 font-mono tabular-nums shadow-2xs">
                      {col.count || colCards.length}
                    </span>
                  </div>

                  {/* Candidate Cards Stack */}
                  <div className="space-y-2.5 flex-1">
                    {visibleCards.map((card) => {
                      const cardMeta =
                        card.meta ||
                        `${card.experience || "3+ yrs"} · ${card.source || "LinkedIn"}`;
                      return (
                        <div
                          key={card.id}
                          onClick={() => setSelectedCandidate(card)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedCandidate(card);
                            }
                          }}
                          className="bg-white rounded-xl p-3.5 shadow-2xs border border-slate-200 hover:border-blue-500 hover:shadow-xs transition-colors duration-150 cursor-pointer relative group"
                        >
                          <div className="flex items-start justify-between">
                            <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {card.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCandidate(card);
                              }}
                              className="text-slate-400 hover:text-slate-700 transition-colors p-0.5 cursor-pointer"
                              aria-label="Candidate options"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-xs text-slate-600 mt-1 font-medium">{cardMeta}</p>

                          {card.aiMatchScore !== null && card.aiMatchScore !== undefined && (
                            <div className="mt-2">
                              <span
                                className={`inline-block text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border ${
                                  card.aiMatchScore >= 75
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : card.aiMatchScore >= 50
                                      ? "bg-blue-50 text-blue-700 border-blue-200"
                                      : "bg-slate-100 text-slate-600 border-slate-200"
                                }`}
                              >
                                AI Match: {card.aiMatchScore}%
                              </span>
                            </div>
                          )}

                          {/* Status Badge OR Timing */}
                          {card.badge ? (
                            <div className="mt-2.5">
                              <span
                                className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                  card.badge.className ||
                                  "bg-amber-50 text-amber-800 border-amber-200/80"
                                }`}
                              >
                                {card.badge.text}
                              </span>
                            </div>
                          ) : card.stageTime ? (
                            <div className="mt-2.5">
                              {card.stageTimeWarning ? (
                                <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 font-mono tabular-nums inline-block">
                                  {card.stageTime}
                                </span>
                              ) : (
                                <span className="text-[11px] text-slate-500 block font-mono tabular-nums font-medium">
                                  {card.stageTime}
                                </span>
                              )}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}

                    {/* 'X more candidates' expand / collapse button */}
                    {hiddenCount > 0 && !isExpanded && (
                      <div className="pt-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleStageExpand(col.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer py-1"
                        >
                          <ChevronDown className="w-3 h-3" />
                          {hiddenCount} more candidates
                        </button>
                      </div>
                    )}

                    {/* Collapse button when expanded */}
                    {isExpanded && filteredCards.length > 3 && (
                      <div className="pt-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleStageExpand(col.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-1"
                        >
                          <ChevronUp className="w-3 h-3" />
                          Show fewer candidates
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Candidate Quick-View Slide-over Drawer */}
      <CandidateDetailDrawer
        candidate={selectedCandidate}
        stages={pipeline}
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}
