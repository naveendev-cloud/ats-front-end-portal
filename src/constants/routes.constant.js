export const ROUTES = {
  // Public Candidate Routes
  PUBLIC_HOME: "/",
  CAREERS: "/careers",
  JOB_DETAIL: (slug) => `/jobs/${slug}`,
  JOB_APPLY: (slug) => `/jobs/${slug}/apply`,
  CONFIRMATION: "/confirmation",

  // Staff Backoffice Routes
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  JOBS: "/jobs",
  CANDIDATES: "/candidates",
  INTERVIEWS: "/interviews",
  USERS: "/users",
  SETTINGS: "/settings",
};
