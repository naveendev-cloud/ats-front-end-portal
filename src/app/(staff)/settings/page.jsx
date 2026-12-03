"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROLES, ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useGetGoogleCalendarStatusQuery } from "@/store/api/interviewsApi";
import {
  useCreateCandidateSourceMutation,
  useDeleteCandidateSourceMutation,
  useGetAllCandidateSourcesQuery,
  useUpdateCandidateSourceMutation,
} from "@/store/api/jobsApi";
import { selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { Calendar, Check, Mail, Pencil, Plus, ShieldCheck, Trash2, User, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";

function SettingsContent() {
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || ROLES.INTERVIEWER;
  const roleInfo = ROLE_DISPLAY[currentRole] || { label: currentRole, badgeClass: "" };

  const canCheckCalendar =
    currentRole === ROLES.ADMIN || currentRole === ROLES.HR || currentRole === ROLES.HIRING_MANAGER;

  const isAdmin = currentRole === ROLES.ADMIN;

  const { data: calendarStatus, isError: isCalendarError } = useGetGoogleCalendarStatusQuery(
    undefined,
    {
      skip: !canCheckCalendar,
    },
  );

  const { data: allSources = [] } = useGetAllCandidateSourcesQuery(undefined, {
    skip: !isAdmin,
  });
  const [createSource, { isLoading: isCreatingSource }] = useCreateCandidateSourceMutation();
  const [updateSource] = useUpdateCandidateSourceMutation();
  const [deleteSource] = useDeleteCandidateSourceMutation();

  const [newSourceName, setNewSourceName] = useState("");
  const [editingSourceId, setEditingSourceId] = useState(null);
  const [editingSourceName, setEditingSourceName] = useState("");
  const [sourceError, setSourceError] = useState("");

  const handleAddSource = async (e) => {
    e.preventDefault();
    if (!newSourceName.trim()) return;
    setSourceError("");
    try {
      await createSource({ name: newSourceName.trim(), position: allSources.length + 1 }).unwrap();
      setNewSourceName("");
    } catch (err) {
      setSourceError(err?.data?.error?.message || "Failed to add candidate source.");
    }
  };

  const handleSaveEditSource = async (id) => {
    if (!editingSourceName.trim()) return;
    setSourceError("");
    try {
      await updateSource({ id, name: editingSourceName.trim() }).unwrap();
      setEditingSourceId(null);
      setEditingSourceName("");
    } catch (err) {
      setSourceError(err?.data?.error?.message || "Failed to update candidate source.");
    }
  };

  const handleToggleSourceActive = async (src) => {
    setSourceError("");
    try {
      await updateSource({ id: src.id, isActive: !src.isActive }).unwrap();
    } catch (err) {
      setSourceError(err?.data?.error?.message || "Failed to update source status.");
    }
  };

  const handleDeleteSource = async (id) => {
    setSourceError("");
    try {
      await deleteSource(id).unwrap();
    } catch (err) {
      setSourceError(err?.data?.error?.message || "Failed to delete candidate source.");
    }
  };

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

      {isAdmin && (
        <Card className="p-6 border border-slate-200 bg-white rounded-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Candidate Sources</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage source options shown on the public careers form and staff Add Candidate
                modal.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddSource} className="flex items-center gap-2">
            <input
              type="text"
              value={newSourceName}
              onChange={(e) => setNewSourceName(e.target.value)}
              placeholder="Add new source (e.g. Wellfound, Campus Drive)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
            <Button type="submit" variant="primary" size="sm" isLoading={isCreatingSource}>
              <Plus className="w-3.5 h-3.5" />
              Add Source
            </Button>
          </form>

          {sourceError && <p className="text-xs text-rose-600 font-medium">{sourceError}</p>}

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {allSources.map((src) => (
              <div
                key={src.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white text-xs"
              >
                {editingSourceId === src.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editingSourceName}
                      onChange={(e) => setEditingSourceName(e.target.value)}
                      className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEditSource(src.id)}
                      className="p-2 text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                      title="Save"
                      aria-label={`Save ${src.name}`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingSourceId(null)}
                      className="p-2 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                      title="Cancel"
                      aria-label="Cancel editing"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-medium text-slate-900 truncate">{src.name}</span>
                    <Badge variant={src.isActive ? "success" : "neutral"} size="sm">
                      {src.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                )}

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleSourceActive(src)}
                    className="text-xs font-medium text-slate-600 hover:text-blue-600 px-2 py-1 rounded hover:bg-slate-100 cursor-pointer"
                  >
                    {src.isActive ? "Disable" : "Enable"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSourceId(src.id);
                      setEditingSourceName(src.name);
                    }}
                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded cursor-pointer"
                    title="Edit source"
                    aria-label={`Edit source ${src.name}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSource(src.id)}
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                    title="Delete source"
                    aria-label={`Delete source ${src.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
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
