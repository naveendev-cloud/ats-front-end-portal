/**
 * ATS Pipeline & Candidate Constants
 * Single source of truth for stages, order, labels, transitions, and profile tabs
 */

export const DEFAULT_JOB_ID = "job-1";
export const DEFAULT_JOB_TITLE = "Senior Node.js developer";
export const DEFAULT_DEPARTMENT = "Engineering";

export const PIPELINE_STAGES = [
  { id: "job-1-stage-applied", key: "applied", label: "Applied" },
  { id: "job-1-stage-screening", key: "screening", label: "Screening" },
  { id: "job-1-stage-tech", key: "tech_round", label: "Tech round" },
  { id: "job-1-stage-hr", key: "hr_round", label: "HR round" },
  { id: "job-1-stage-offer", key: "offer", label: "Offer" },
];

export const STAGE_ORDER = PIPELINE_STAGES.map((s) => s.key);

export const STAGE_TRANSITION_MAP = {
  Applied: "job-1-stage-screening",
  Screening: "job-1-stage-tech",
  "Tech round": "job-1-stage-hr",
  "HR round": "job-1-stage-offer",
};

export const CANDIDATE_PROFILE_TABS = ["Overview", "Resume", "Interviews", "Notes", "Activity"];
