"use client";

import { selectCurrentRole } from "@/store/slices/authSlice";
import { useSelector } from "react-redux";

/**
 * Route protection wrapper. In development / prototype mode, allows viewing all screens.
 * @param {Object} props
 * @param {string[]} [props.allowedRoles]
 * @param {React.ReactNode} props.children
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const currentRole = useSelector(selectCurrentRole) || "HR"; // default to HR for full review

  if (allowedRoles && currentRole && !allowedRoles.includes(currentRole)) {
    return (
      <div className="p-8 text-center text-xs text-surface-500">
        Restricted section for role: {currentRole}
      </div>
    );
  }

  return children;
}
