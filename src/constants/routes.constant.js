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
  REQUISITIONS: "/requisitions",
  JOBS: "/jobs",
  CANDIDATES: "/candidates",
  INTERVIEWS: "/interviews",
  OFFERS: "/offers",
  EMAIL_TEMPLATES: "/email-templates",
  REPORTS: "/reports",
  USERS: "/users",
  SETTINGS: "/settings",
};
