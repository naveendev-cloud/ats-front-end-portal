"use client";

import Button from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes.constant";
import { selectCurrentRole, selectIsAuthenticated } from "@/store/slices/authSlice";
import { ShieldAlert } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSelector } from "react-redux";

/**
 * Route protection wrapper requiring authentication and optional role permission
 * @param {Object} props
 * @param {string[]} [props.allowedRoles]
 * @param {React.ReactNode} props.children
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentRole = useSelector(selectCurrentRole);

  useEffect(() => {
    // If not on login page and not authenticated, redirect to login
    if (!isAuthenticated && pathname !== ROUTES.LOGIN) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, pathname, router]);

  if (!isAuthenticated && pathname !== ROUTES.LOGIN) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-muted">
        <p className="text-xs font-semibold text-surface-500">Checking credentials...</p>
      </div>
    );
  }

  if (allowedRoles && (!currentRole || !allowedRoles.includes(currentRole))) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white border border-border mt-6 max-w-xl mx-auto">
        <div className="h-12 w-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-surface-900">Restricted Workspace Section</h2>
        <p className="mt-1 text-xs text-surface-500 max-w-md">
          Your assigned role (<strong>{currentRole || "none"}</strong>) does not have permission to
          access this resource. Please contact your ATS administrator.
        </p>
        <div className="mt-5">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
