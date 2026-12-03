"use client";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import { ROLES, ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useGetGoogleCalendarStatusQuery } from "@/store/api/interviewsApi";
import { selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { Calendar, Mail, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";

function SettingsContent() {
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || ROLES.INTERVIEWER;
  const roleInfo = ROLE_DISPLAY[currentRole] || { label: currentRole, badgeClass: "" };

  const canCheckCalendar =
    currentRole === ROLES.ADMIN || currentRole === ROLES.HR || currentRole === ROLES.HIRING_MANAGER;

  const { data: calendarStatus, isError: isCalendarError } = useGetGoogleCalendarStatusQuery(
    undefined,
    {
      skip: !canCheckCalendar,
    },
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Account profile, role permissions, and connected integrations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border border-slate-200 bg-white rounded-xl space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Your Profile</h2>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-500">Name:</span>{" "}
              <strong className="text-slate-900">{user?.name || "Staff Member"}</strong>
            </div>
            <div>
              <span className="text-slate-500">Email:</span>{" "}
              <strong className="text-slate-900 font-mono">{user?.email || "—"}</strong>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-slate-500">Assigned Role:</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${roleInfo.badgeClass}`}
              >
                {roleInfo.label}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6 border border-slate-200 bg-white rounded-xl space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Integrations &amp; Controls</h2>
          </div>

          <div className="space-y-3 text-xs">
            {canCheckCalendar && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-medium text-slate-700">Google Calendar &amp; Meet</span>
                <Badge
                  variant={
                    isCalendarError ? "danger" : calendarStatus?.connected ? "success" : "warning"
                  }
                >
                  {isCalendarError
                    ? "Status Unavailable"
                    : calendarStatus?.connected
                      ? "Connected"
                      : "Not Connected"}
                </Badge>
              </div>
            )}

            {(currentRole === ROLES.ADMIN || currentRole === ROLES.HR) && (
              <Link
                href={ROUTES.EMAIL_TEMPLATES}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  Email Templates &amp; Queue Logs
                </span>
                <span className="text-blue-600 font-semibold">Open →</span>
              </Link>
            )}

            {currentRole === ROLES.ADMIN && (
              <Link
                href={ROUTES.USERS}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-300 transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                  Staff &amp; Role Management
                </span>
                <span className="text-blue-600 font-semibold">Open →</span>
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER, ROLES.INTERVIEWER]}>
      <SettingsContent />
    </ProtectedRoute>
  );
}
