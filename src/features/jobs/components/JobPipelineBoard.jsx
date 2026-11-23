"use client";

import Button from "@/components/ui/Button";
import { DEFAULT_DEPARTMENT, DEFAULT_JOB_TITLE } from "@/constants/pipeline.constant";
import CandidateDetailDrawer from "@/features/jobs/components/CandidateDetailDrawer";
import JobDetailsView from "@/features/jobs/components/JobDetailsView";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  MoreHorizontal,
  SlidersHorizontal,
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
  onRefetchJob,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [candidateSearch, setCandidateSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [showFilter, setShowFilter] = useState("all");
  const [copyFeedback, setCopyFeedback] = useState(false);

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

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation matching reference image */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-surface-600 hover:text-brand transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all jobs
        </button>

        <span className="text-xs text-surface-400">
          Pipeline workspace &middot;{" "}
          <strong className="text-surface-700">{activeJob?.title}</strong>
        </span>
      </div>

      {/* Top Header Bar matching reference image */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">
            {activeJob?.title || DEFAULT_JOB_TITLE}
          </h1>
          <p className="text-xs text-surface-500 mt-1 flex flex-wrap items-center gap-1.5">
            <span>{activeJob?.category || DEFAULT_DEPARTMENT}</span>
            <span className="text-surface-300">/</span>
            <span>{activeJob?.location || "Remote"}</span>
            <span className="text-surface-300">/</span>
            <span>{activeJob?.openings || 2} openings</span>
            <span className="text-surface-300">/</span>
            <span>{activeJob?.activeCandidates || 21} active candidates</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={handleCopyJobLink}
            className="text-xs font-semibold"
          >
            {copyFeedback ? (
              <>
                <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 mr-1 text-surface-500" />
                Copy job link
              </>
            )}
          </Button>

          <Button
            variant={activeTab === "details" ? "primary" : "outline"}
            size="md"
            onClick={() => setActiveTab(activeTab === "pipeline" ? "details" : "pipeline")}
            className="text-xs font-semibold cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
            {activeTab === "pipeline" ? "Job Details & Questions" : "View Pipeline"}
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={onOpenAddCandidate}
            className="text-xs font-semibold cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5 mr-1" />
            Add candidate
          </Button>
        </div>
      </div>

      {/* Tab Switcher: Pipeline Board vs Job Details & Screening */}
      <div className="flex items-center gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("pipeline")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "pipeline"
              ? "border-brand text-brand"
              : "border-transparent text-surface-500 hover:text-surface-800"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Candidates pipeline
          <span className="text-xs px-2 py-0.5 rounded-md bg-surface-100 text-surface-600 font-medium font-mono tabular-nums">
            {activeJob?.activeCandidates ?? 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("details")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "details"
              ? "border-brand text-brand"
              : "border-transparent text-surface-500 hover:text-surface-800"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Job details & screening questions
          {fullJob?.screeningQuestions && fullJob.screeningQuestions.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-md bg-brand-50 text-brand font-medium border border-brand/20">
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
          {/* Filter Row matching reference image */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-surface-900 mb-1">
                Search candidates
              </label>
              <input
                type="text"
                placeholder="Name, skill, or company"
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                className="w-full text-xs rounded-xl border border-border bg-white px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-surface-900 mb-1">Source</label>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full text-xs rounded-xl border border-border bg-white px-3.5 py-2.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors cursor-pointer"
              >
                <option value="all">All sources</option>
                <option value="linkedin">LinkedIn</option>
                <option value="referral">Referral</option>
                <option value="naukri">Naukri</option>
                <option value="careers">Careers page</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-surface-900 mb-1">Show</label>
              <select
                value={showFilter}
                onChange={(e) => setShowFilter(e.target.value)}
                className="w-full text-xs rounded-xl border border-border bg-white px-3.5 py-2.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors cursor-pointer"
              >
                <option value="all">All candidates</option>
                <option value="action_needed">Action needed</option>
                <option value="interview_scheduled">Interview scheduled</option>
              </select>
            </div>
          </div>

          {/* Kanban Pipeline Columns 5-Column Grid with Distinct Track Background */}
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

              return (
                <div key={col.id} className="rounded-xl bg-surface-track p-3 flex flex-col">
                  {/* Column Header matching reference with white pill count */}
                  <div className="flex items-center justify-between pb-2.5 mb-2.5">
                    <span className="text-xs font-semibold text-surface-900">
                      {col.name || col.title}
                    </span>
                    <span className="bg-white text-surface-600 text-xs font-medium px-2 py-0.5 rounded-md border border-border/50 font-mono tabular-nums shadow-2xs">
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
                        // biome-ignore lint/a11y/useKeyWithClickEvents: Clickable candidate card
                        <div
                          key={card.id}
                          onClick={() => setSelectedCandidate(card)}
                          className="bg-white rounded-xl p-3.5 shadow-2xs border border-border/50 hover:border-brand/60 hover:shadow-xs transition-colors cursor-pointer relative group"
                        >
                          <div className="flex items-start justify-between">
                            <span className="text-xs font-semibold text-surface-900 group-hover:text-brand transition-colors">
                              {card.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCandidate(card);
                              }}
                              className="text-surface-400 hover:text-surface-600 transition-colors p-0.5 cursor-pointer"
                              aria-label="Candidate options"
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-xs text-surface-500 mt-0.5">{cardMeta}</p>

                          {/* EITHER Status Badge OR Timing, NEVER mixed together */}
                          {card.badge ? (
                            <div className="mt-2.5">
                              <span
                                className={`inline-block text-xs font-medium px-2 py-0.5 rounded-md ${
                                  card.badge.className || "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {card.badge.text}
                              </span>
                            </div>
                          ) : card.stageTime ? (
                            <div className="mt-2.5">
                              {card.stageTimeWarning ? (
                                <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60 inline-block font-mono tabular-nums">
                                  {card.stageTime}
                                </span>
                              ) : (
                                <span className="text-xs text-surface-400 block font-mono tabular-nums">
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
                          className="inline-flex items-center gap-1 text-xs font-medium text-surface-500 hover:text-brand transition-colors cursor-pointer py-1"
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
                          className="inline-flex items-center gap-1 text-xs font-medium text-surface-400 hover:text-surface-700 transition-colors cursor-pointer py-1"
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
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  );
}
