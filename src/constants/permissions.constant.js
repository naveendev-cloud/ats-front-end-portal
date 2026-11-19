export const ROLES = {
  ADMIN: "admin",
  HR: "HR",
  HIRING_MANAGER: "hiring manager",
  INTERVIEWER: "interviewer",
};

export const CTC_ALLOWED_ROLES = [ROLES.ADMIN, ROLES.HR];

/**
 * Checks if the given role is authorized to view Candidate CTC and private notes
 * @param {string} role
 * @returns {boolean}
 */
export function canViewCTC(role) {
  if (!role) return false;
  return CTC_ALLOWED_ROLES.includes(role);
}
