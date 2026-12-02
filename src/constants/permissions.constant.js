export const ROLES = {
  ADMIN: "admin",
  HR: "HR",
  HIRING_MANAGER: "hiring manager",
  INTERVIEWER: "interviewer",
};

export const ALL_ROLES = [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER, ROLES.INTERVIEWER];

export const CTC_ALLOWED_ROLES = [ROLES.ADMIN, ROLES.HR];

/**
 * Navigation module access matrix based on Suffescom ATS RBAC
 */
export const MODULE_PERMISSIONS = {
  dashboard: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER],
  requisitions: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER],
  jobs: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER],
  candidates: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER, ROLES.INTERVIEWER],
  interviews: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER, ROLES.INTERVIEWER],
  offers: [ROLES.ADMIN, ROLES.HR],
  emailTemplates: [ROLES.ADMIN, ROLES.HR],
  users: [ROLES.ADMIN], // Staff & Roles Console (Admin Only)
  reports: [ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER],
};

/**
 * Checks if the given role is authorized to view Candidate CTC and private notes
 * @param {string} role
 * @returns {boolean}
 */
export function canViewCTC(role) {
  if (!role) return false;
  return CTC_ALLOWED_ROLES.includes(role);
}

/**
 * Checks if the given role has access to a specific module
 * @param {string} role
 * @param {string} moduleName
 * @returns {boolean}
 */
export function hasModuleAccess(role, moduleName) {
  if (!role) return false;
  const allowed = MODULE_PERMISSIONS[moduleName];
  if (!allowed) return false;
  return allowed.includes(role);
}

/**
 * User-friendly display configuration for roles
 */
export const ROLE_DISPLAY = {
  [ROLES.ADMIN]: {
    label: "Admin",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  [ROLES.HR]: {
    label: "HR Recruiter",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  [ROLES.HIRING_MANAGER]: {
    label: "Hiring Manager",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  [ROLES.INTERVIEWER]: {
    label: "Interviewer",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
};
