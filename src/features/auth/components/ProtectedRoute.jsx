"use client";

import Button from "@/components/ui/Button";
import { ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import {
  logout,
  selectCurrentRole,
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/store/slices/authSlice";
import { Clock, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

/**
 * Route protection wrapper. Redirects unauthenticated users to /login
 * and restricts unauthorized roles from accessing admin/HR modules.
 * Also enforces company verification (Pending Approval) screens.
 * @param {Object} props
 * @param {string[]} [props.allowedRoles]
 * @param {React.ReactNode} props.children
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [signOutApi] = useSignOutMutation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentRole = useSelector(selectCurrentRole) || "interviewer";
  const currentUser = useSelector(selectCurrentUser);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [mounted, isAuthenticated, router]);

  if (!mounted || !isAuthenticated) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOutApi().unwrap();
    } catch {
      // ignore
    }
    dispatch(logout());
    router.replace(ROUTES.LOGIN);
  };

  // Enforce Pending Approval state for newly registered or unverified corporate SSO accounts
  if (currentUser?.status === "pending") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-7 shadow-xs text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                Awaiting Verification
              </span>
              <h2 className="text-base font-bold text-surface-900 mt-1">
                Account Pending Approval
              </h2>
            </div>
          </div>

          <p className="text-xs text-surface-600 leading-relaxed mb-4">
            Welcome to Suffescom ATS! Your corporate staff account has been registered via Single
            Sign-On, but your workspace access is currently pending administrator verification.
          </p>

          <div className="rounded-xl bg-surface-50 border border-surface-200 p-3.5 space-y-2 text-xs mb-5">
            <div className="flex items-center justify-between">
              <span className="text-surface-500 font-medium">Corporate Email:</span>
              <span className="font-semibold text-surface-900">{currentUser.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-surface-500 font-medium">Default Role:</span>
              <span className="font-semibold text-surface-900 capitalize">
                {currentUser.role || "Interviewer"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-surface-500 font-medium">Account Status:</span>
              <span className="font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                Pending Admin Approval
              </span>
            </div>
          </div>

          <p className="text-[11px] text-surface-500 mb-6">
            An ATS Administrator or HR Lead has been notified to assign your official permissions.
            Once approved, you can access your recruitment pipelines.
          </p>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1 text-xs"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Check Status
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              className="text-xs text-red-600 hover:bg-red-50"
              onClick={handleSignOut}
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Enforce Rejected state
  if (currentUser?.status === "rejected") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-7 shadow-xs text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-200">
                Access Declined
              </span>
              <h2 className="text-base font-bold text-surface-900 mt-1">
                Account Request Rejected
              </h2>
            </div>
          </div>

          <p className="text-xs text-surface-600 leading-relaxed mb-4">
            Your request to access the Suffescom ATS workspace has been reviewed and declined by an
            administrator.
          </p>

          <div className="rounded-xl bg-surface-50 border border-surface-200 p-3.5 space-y-2 text-xs mb-5">
            <div className="flex items-center justify-between">
              <span className="text-surface-500 font-medium">Account Email:</span>
              <span className="font-semibold text-surface-900">{currentUser.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-surface-500 font-medium">Status:</span>
              <span className="font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-[11px]">
                Rejected by Administrator
              </span>
            </div>
          </div>

          <p className="text-[11px] text-surface-500 mb-6">
            If you believe this was an error or you need access for recruitment duties, please
            contact your HR Administrator or Hiring Lead directly.
          </p>

          <Button
            type="button"
            variant="outline"
            size="md"
            className="w-full text-xs text-surface-700"
            onClick={handleSignOut}
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />
            Return to Login Screen
          </Button>
        </div>
      </div>
    );
  }

  // Enforce Suspended state
  if (currentUser?.status === "suspended") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-7 shadow-xs">
          <div className="h-12 w-12 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-surface-900">Account Suspended</h2>
          <p className="text-xs text-surface-500 mt-2 leading-relaxed">
            Your ATS account has been suspended by an administrator. Please reach out to HR or your
            system administrator for assistance.
          </p>
          <div className="mt-5">
            <Button variant="outline" size="md" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Check role authorization if restricted roles are specified
  if (allowedRoles && currentRole && !allowedRoles.includes(currentRole)) {
    const roleInfo = ROLE_DISPLAY[currentRole] || { label: currentRole };
    const defaultAllowedModule =
      currentRole === "interviewer"
        ? ROUTES.INTERVIEWS
        : currentRole === "hiring manager"
          ? ROUTES.JOBS
          : ROUTES.DASHBOARD;

    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center font-sans">
        <div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200 shadow-xs">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-surface-900 tracking-tight">Access Restricted</h2>
        <p className="text-xs text-surface-500 max-w-md mt-2 leading-relaxed">
          Your active role is{" "}
          <span className="font-semibold text-surface-900 underline decoration-amber-400">
            {roleInfo.label}
          </span>
          . You do not have permission to view or manage this module.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link href={defaultAllowedModule}>
            <Button variant="primary" size="md">
              Back to Permitted Workspace
            </Button>
          </Link>
          <Link href={ROUTES.LOGIN}>
            <Button variant="outline" size="md">
              Switch Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
